import app from '../hono/hono';
import result from '../model/result';
import forumSsoService from '../service/forum-sso-service';

// 已登录的 mail 用户为论坛生成一次性授权码（HMAC 签名，5 分钟有效）
app.post('/sso/code', async (c) => {
	const userId = c.get('user')?.userId;
	const code = await forumSsoService.createCode(c, userId);
	return c.json(result.ok({ code }));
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
