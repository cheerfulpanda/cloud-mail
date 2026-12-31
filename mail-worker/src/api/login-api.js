import app from '../hono/hono';
import loginService from '../service/login-service';
import regEmailVerifyService from '../service/reg-email-verify-service';
import result from '../model/result';
import userContext from '../security/user-context';

app.post('/login', async (c) => {
	const token = await loginService.login(c, await c.req.json());
	return c.json(result.ok({ token: token }));
});

app.post('/register', async (c) => {
	const jwt = await loginService.register(c, await c.req.json());
	return c.json(result.ok(jwt));
});

// 注册邮箱验证码：向用户填写的联系邮箱发送验证码
app.post('/register/sendCode', async (c) => {
	const data = await regEmailVerifyService.sendCode(c, await c.req.json());
	return c.json(result.ok(data));
});

app.delete('/logout', async (c) => {
	await loginService.logout(c, userContext.getUserId(c));
	return c.json(result.ok());
});

