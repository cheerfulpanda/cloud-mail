import app from '../hono/hono';
import result from '../model/result';
import forumSsoService from '../service/forum-sso-service';

// 已登录的 mail 用户为论坛生成一次性授权码（HMAC 签名，5 分钟有效）
// 可选 accountId：多邮箱账户时指定本次用于登录论坛的邮箱
app.post('/sso/code', async (c) => {
	const userId = c.get('user')?.userId;
	const body = await c.req.json().catch(() => ({}));
	const code = await forumSsoService.createCode(c, userId, body?.accountId);
	return c.json(result.ok({ code }));
});

// 当前登录 mail 用户名下的邮箱账户列表（供 /sso 页多账户选择）
app.get('/sso/accounts', async (c) => {
	const userId = c.get('user')?.userId;
	const accounts = await forumSsoService.listAccounts(c, userId);
	return c.json(result.ok({ accounts }));
});

// 以下接口供论坛后端服务器间调用，使用共享密钥 x-forum-secret 鉴权
app.post('/forum-sso/exchange', async (c) => {
	await forumSsoService.assertSecret(c);
	const data = await forumSsoService.exchange(c, await c.req.json());
	return c.json(result.ok(data));
});

app.post('/forum-sso/accounts', async (c) => {
	await forumSsoService.assertSecret(c);
	const body = await c.req.json();
	const accounts = await forumSsoService.listAccounts(c, body?.userId);
	return c.json(result.ok({ accounts }));
});

app.post('/forum-sso/emails', async (c) => {
	await forumSsoService.assertSecret(c);
	const data = await forumSsoService.listEmails(c, await c.req.json());
	return c.json(result.ok(data));
});

app.post('/forum-sso/email', async (c) => {
	await forumSsoService.assertSecret(c);
	const body = await c.req.json();
	const data = await forumSsoService.emailDetail(c, body);
	return c.json(result.ok(data));
});

app.post('/forum-sso/forward', async (c) => {
	await forumSsoService.assertSecret(c);
	const data = await forumSsoService.forward(c, await c.req.json());
	return c.json(result.ok(data));
});
