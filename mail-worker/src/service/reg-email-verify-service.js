import { Resend } from 'resend';
import settingService from './setting-service';
import { settingConst } from '../const/entity-const';
import BizError from '../error/biz-error';
import { t } from '../i18n/i18n';
import verifyUtils from '../utils/verify-utils';
import emailUtils from '../utils/email-utils';
import reqUtils from '../utils/req-utils';

// 验证码有效期（秒）
const CODE_TTL = 600;
// 同一邮箱重发间隔（秒）
const RESEND_COOLDOWN = 60;
// 单个验证码最多可试错次数
const MAX_TRIES = 5;
// 同一邮箱每小时最多发送次数
const EMAIL_HOUR_LIMIT = 5;
// 同一 IP 每日最多申请次数默认值（后台「每 IP 每日验证码上限」可配置）
const IP_DAY_LIMIT_DEFAULT = 20;
// 每日限额按北京时间（UTC+8）0 点重置
const DAY_TZ_OFFSET = 8 * 3600 * 1000;

const KEY_CODE = 'reg-verify:code:';
const KEY_COOLDOWN = 'reg-verify:cooldown:';
const KEY_EMAIL_COUNT = 'reg-verify:email-count:';
const KEY_IP_DAY_COUNT = 'reg-verify:ip-day:';

function normalizeEmail(email) {
	return String(email || '').trim().toLowerCase();
}

function getIpDayWindow() {
	const now = Date.now();
	const local = new Date(now + DAY_TZ_OFFSET);
	const dayKey = local.toISOString().slice(0, 10);
	const nextDayStart = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + 1) - DAY_TZ_OFFSET;
	return { dayKey, ttl: Math.max(60, Math.ceil((nextDayStart - now) / 1000)) };
}

const regEmailVerifyService = {

	isOpen(settingRow) {
		return settingRow.regEmailVerify === settingConst.regEmailVerify.OPEN;
	},

	buildFrom(settingRow) {
		const fromEmail = String(settingRow.regEmailFrom || '').trim();
		if (!fromEmail || !verifyUtils.isEmail(fromEmail)) {
			throw new BizError(t('regEmailFromNotSet'));
		}
		const domain = emailUtils.getDomain(fromEmail);
		const token = settingRow.resendTokens?.[domain];
		if (!token) {
			throw new BizError(t('regResendTokenNotSet'));
		}
		const name = String(settingRow.title || 'Cloud Mail').replace(/[<>&"'\r\n]/g, '').trim().slice(0, 50) || 'Cloud Mail';
		return { name, fromEmail, token };
	},

	generateCode() {
		const arr = new Uint32Array(1);
		crypto.getRandomValues(arr);
		return String(arr[0] % 1000000).padStart(6, '0');
	},

	async sendCode(c, params = {}) {
		const email = normalizeEmail(params.email);
		if (!email || email.length > 254 || !verifyUtils.isEmail(email)) {
			throw new BizError(t('notEmail'));
		}

		const settingRow = await settingService.query(c);
		if (!this.isOpen(settingRow)) {
			throw new BizError(t('regEmailVerifyClosed'));
		}

		const { name, fromEmail, token } = this.buildFrom(settingRow);
		const kv = c.env.kv;

		if (await kv.get(KEY_COOLDOWN + email)) {
			throw new BizError(t('regCodeTooFrequent'));
		}

		const emailCount = Number(await kv.get(KEY_EMAIL_COUNT + email) || 0);
		if (emailCount >= EMAIL_HOUR_LIMIT) {
			throw new BizError(t('regCodeEmailLimit'));
		}

		const ipLimit = Number(settingRow.regEmailIpLimit) > 0
			? Math.floor(Number(settingRow.regEmailIpLimit))
			: IP_DAY_LIMIT_DEFAULT;
		const ip = reqUtils.getIp(c);
		const { dayKey, ttl: ipDayTtl } = getIpDayWindow();
		const ipDayKey = KEY_IP_DAY_COUNT + ip + ':' + dayKey;
		const ipCount = Number(await kv.get(ipDayKey) || 0);
		if (ipCount >= ipLimit) {
			throw new BizError(t('regCodeIpLimit'));
		}

		const code = this.generateCode();
		const minutes = Math.floor(CODE_TTL / 60);

		// 先写入冷却与验证码，避免并发请求重复发信
		await kv.put(KEY_COOLDOWN + email, '1', { expirationTtl: RESEND_COOLDOWN });
		await kv.put(KEY_CODE + email, JSON.stringify({
			code,
			expireAt: Date.now() + CODE_TTL * 1000,
			tries: 0
		}), { expirationTtl: CODE_TTL });

		try {
			const resend = new Resend(token);
			const result = await resend.emails.send({
				from: `${name} <${fromEmail}>`,
				to: [email],
				subject: `【${name}】注册验证码`,
				text: `您的注册验证码是：${code}，${minutes} 分钟内有效。请勿泄露给他人；如非本人操作请忽略本邮件。`,
				html: `<div style="max-width:480px;margin:0 auto;padding:24px;border:1px solid #eeeeee;border-radius:8px;font-family:Arial,'Microsoft YaHei',sans-serif;color:#333333;">
<p style="margin:0 0 16px;font-size:16px;">您好，您正在注册 <strong>${name}</strong> 账号，请在注册页面输入以下邮箱验证码：</p>
<p style="margin:16px 0;font-size:32px;font-weight:bold;letter-spacing:8px;color:#1677ff;">${code}</p>
<p style="margin:0 0 8px;font-size:14px;">验证码 ${minutes} 分钟内有效，请勿泄露给他人。</p>
<p style="margin:0;font-size:12px;color:#999999;">如果这不是您本人的操作，请忽略这封邮件。</p>
</div>`
			});
			if (result?.error) {
				throw new Error(result.error.message || 'resend send failed');
			}
		} catch (error) {
			await Promise.all([
				kv.delete(KEY_COOLDOWN + email),
				kv.delete(KEY_CODE + email)
			]);
			console.error({ operation: 'regEmailVerify.sendCode', email, fromEmail, message: error?.message });
			throw new BizError(t('regCodeSendFail'));
		}

		await kv.put(KEY_EMAIL_COUNT + email, String(emailCount + 1), { expirationTtl: 3600 });
		await kv.put(ipDayKey, String(ipCount + 1), { expirationTtl: ipDayTtl });

		return { cooldown: RESEND_COOLDOWN, expireIn: CODE_TTL };
	},

	async checkCode(c, email, code) {
		const target = normalizeEmail(email);
		if (!target || !verifyUtils.isEmail(target)) {
			throw new BizError(t('verifyEmailEmpty'));
		}

		const input = String(code || '').trim();
		if (!input) {
			throw new BizError(t('verifyCodeEmpty'));
		}

		const kv = c.env.kv;
		const record = await kv.get(KEY_CODE + target, { type: 'json' });
		if (!record) {
			throw new BizError(t('verifyCodeExpired'));
		}

		const now = Date.now();
		if (!record.expireAt || record.expireAt <= now) {
			await kv.delete(KEY_CODE + target);
			throw new BizError(t('verifyCodeExpired'));
		}

		if ((record.tries || 0) >= MAX_TRIES) {
			await kv.delete(KEY_CODE + target);
			throw new BizError(t('verifyCodeTooMany'));
		}

		if (String(record.code) !== input) {
			record.tries = (record.tries || 0) + 1;
			const ttl = Math.max(60, Math.ceil((record.expireAt - now) / 1000));
			await kv.put(KEY_CODE + target, JSON.stringify(record), { expirationTtl: ttl });
			throw new BizError(t('verifyCodeWrong'));
		}

		return target;
	},

	async consumeCode(c, email) {
		const target = normalizeEmail(email);
		if (!target) return;
		await c.env.kv.delete(KEY_CODE + target);
	}
};

export default regEmailVerifyService;
