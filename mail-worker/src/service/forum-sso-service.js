import orm from '../entity/orm';
import userTable from '../entity/user';
import account from '../entity/account';
import email from '../entity/email';
import { emailListColumns } from '../lib/email-list-columns';
import { and, count, desc, eq } from 'drizzle-orm';
import { isDel, emailConst, userConst } from '../const/entity-const';
import settingService from './setting-service';
import emailService from './email-service';
import accountService from './account-service';
import BizError from '../error/biz-error';
import verifyUtils from '../utils/verify-utils';

const enc = new TextEncoder();
const CODE_TTL = 300;

function b64url(bytes) {
	let bin = '';
	for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
	return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlFromString(str) {
	return b64url(enc.encode(str));
}

function b64urlToString(str) {
	const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
	const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
	const bin = atob(normalized + pad);
	const bytes = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	return new TextDecoder().decode(bytes);
}

function escapeHtml(value) {
	return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
		'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
	}[ch]));
}

async function getSecret(c) {
	const setting = await settingService.query(c);
	const secret = String(setting.forumSsoSecret || c.env.forum_sso_secret || '');
	if (!secret) throw new BizError('论坛互联尚未配置', 503);
	return secret;
}

async function hmacKey(secret) {
	return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

const forumSsoService = {

	async assertSecret(c) {
		const expected = await getSecret(c);
		const provided = String(c.req.header('x-forum-secret') || '');
		if (!provided || provided !== expected) {
			throw new BizError('unauthorized', 401);
		}
	},

	async createCode(c, userId, accountId) {
		const accounts = await this.listAccounts(c, userId);
		let chosen = null;
		if (accountId) {
			chosen = accounts.find(a => Number(a.accountId) === Number(accountId)) || null;
			if (!chosen) throw new BizError('该邮箱不属于当前账号', 403);
		} else {
			const owner = await orm(c)
				.select({ email: userTable.email })
				.from(userTable)
				.where(eq(userTable.userId, Number(userId)))
				.get();
			const mainEmail = String(owner?.email || '').toLowerCase();
			chosen = accounts.find(a => String(a.email || '').toLowerCase() === mainEmail) || accounts[0] || null;
		}
		const secret = await getSecret(c);
		const payload = { u: Number(userId), a: chosen ? Number(chosen.accountId) : 0, e: Math.floor(Date.now() / 1000) + CODE_TTL };
		const body = b64urlFromString(JSON.stringify(payload));
		const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(body));
		return `${body}.${b64url(new Uint8Array(sig))}`;
	},

	async verifyCode(c, code) {
		const secret = await getSecret(c);
		const parts = String(code || '').split('.');
		if (parts.length !== 2) throw new BizError('invalid_code', 400);
		const [body, sig] = parts;
		const sigBytes = Uint8Array.from(atob(sig.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));
		const valid = await crypto.subtle.verify('HMAC', await hmacKey(secret), sigBytes, enc.encode(body));
		if (!valid) throw new BizError('invalid_code', 400);
		let payload;
		try {
			payload = JSON.parse(b64urlToString(body));
		} catch {
			throw new BizError('invalid_code', 400);
		}
		if (!payload?.u || !payload?.e || payload.e < Math.floor(Date.now() / 1000)) {
			throw new BizError('验证码已过期，请返回论坛重试', 400);
		}
		return { userId: Number(payload.u), accountId: Number(payload.a || 0) };
	},

	async listAccounts(c, userId) {
		const uid = Number(userId);
		if (!Number.isSafeInteger(uid) || uid <= 0) throw new BizError('user not found', 404);
		const rows = await orm(c)
			.select({ accountId: account.accountId, email: account.email, name: account.name })
			.from(account)
			.where(and(eq(account.userId, uid), eq(account.isDel, isDel.NORMAL)))
			.orderBy(account.accountId)
			.all();
		return rows;
	},

	async exchange(c, params) {
		const { userId, accountId } = await this.verifyCode(c, params?.code);
		const userRow = await orm(c)
			.select({ userId: userTable.userId, email: userTable.email, status: userTable.status })
			.from(userTable)
			.where(and(eq(userTable.userId, userId), eq(userTable.isDel, isDel.NORMAL)))
			.get();
		if (!userRow || userRow.status !== userConst.status.NORMAL) {
			throw new BizError('账号不存在或已被禁用', 403);
		}
		const accounts = await this.listAccounts(c, userId);
		const mainEmail = String(userRow.email || '').toLowerCase();
		// 用户在 /sso 页选择了邮箱账户时，以所选邮箱作为本次登录论坛的身份；未选择则回退主邮箱
		let chosen = accountId ? accounts.find(a => Number(a.accountId) === accountId) : null;
		if (!chosen) chosen = accounts.find(a => String(a.email || '').toLowerCase() === mainEmail) || null;
		const email = String(chosen?.email || userRow.email || '').toLowerCase();
		const localPart = email.split('@')[0] || email;
		return {
			user: {
				id: userRow.userId,
				email,
				username: localPart,
				name: localPart,
				accountId: chosen ? Number(chosen.accountId) : 0,
				accounts
			}
		};
	},

	async requireOwnedAccount(c, userId, accountId) {
		const rows = await this.listAccounts(c, userId);
		const target = rows.find((a) => Number(a.accountId) === Number(accountId));
		if (!target) throw new BizError('该邮箱不属于当前账号', 403);
		return target;
	},

	async listEmails(c, params) {
		const userId = Number(params?.userId);
		const accountId = Number(params?.accountId);
		const size = Math.min(50, Math.max(1, Number(params?.size) || 20));
		const page = Math.max(1, Number(params?.page) || 1);
		await this.requireOwnedAccount(c, userId, accountId);
		const where = and(
			eq(email.userId, userId),
			eq(email.accountId, accountId),
			eq(email.type, emailConst.type.RECEIVE),
			eq(email.isDel, isDel.NORMAL)
		);
		const db = orm(c);
		const [rows, totalRow] = await Promise.all([
			db.select(emailListColumns).from(email).where(where)
				.orderBy(desc(email.emailId)).limit(size).offset((page - 1) * size).all(),
			db.select({ total: count() }).from(email).where(where).get()
		]);
		return { list: rows, total: totalRow?.total ?? 0, page, size };
	},

	async emailDetail(c, params) {
		const userId = Number(params?.userId);
		const emailId = Number(params?.emailId);
		const item = await emailService.message(c, emailId, { userId });
		return item;
	},

	async forward(c, params) {
		const userId = Number(params?.userId);
		const emailId = Number(params?.emailId);
		const to = String(params?.to || '').trim().toLowerCase();
		const note = String(params?.note || '').trim().slice(0, 500);
		if (!verifyUtils.isEmail(to)) throw new BizError('收件人邮箱格式有误', 400);

		const original = await emailService.message(c, emailId, { userId });
		const accountRow = await accountService.selectById(c, original.accountId);
		if (!accountRow || accountRow.userId !== userId) throw new BizError('该邮箱不属于当前账号', 403);

		const subject = `Fwd: ${String(original.subject || '').slice(0, 180)}`;
		const headerLines = [
			'---------- 转发的邮件 ----------',
			`发件人：${original.name || ''} <${original.sendEmail || original.senderEmail || ''}>`,
			`时间：${original.createTime || ''}`,
			`主题：${original.subject || ''}`,
			`收件人：${original.toEmail || ''}`
		];
		const originalText = String(original.text || '').slice(0, 100000);
		const text = `${note ? note + '\n\n' : ''}${headerLines.join('\n')}\n\n${originalText}`;

		const originalHtml = String(original.content || '').slice(0, 300000);
		const html = `${note ? `<p>${escapeHtml(note).replace(/\n/g, '<br>')}</p>` : ''}
<p style="color:#666;font-size:13px">${headerLines.map(escapeHtml).join('<br>')}</p>
<hr>
${originalHtml || `<pre style="white-space:pre-wrap">${escapeHtml(originalText)}</pre>`}`;

		await emailService.send(c, {
			accountId: accountRow.accountId,
			name: accountRow.name || accountRow.email.split('@')[0],
			sendType: 'forward',
			receiveEmail: [to],
			ccEmail: [],
			bccEmail: [],
			subject,
			text,
			content: html,
			attachments: []
		}, userId);
		return { ok: true };
	}
};

export default forumSsoService;
