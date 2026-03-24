import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const appStoreService = {
    appendLoginLog: jest.fn().mockResolvedValue(undefined),
  };
  const service = new AuthService(appStoreService as never);

  it('returns a session for valid credentials', async () => {
    const session = await service.login({
      username: 'admin',
      password: '123456',
      captcha: 'A7K9',
    });

    expect(session.profile.name).toBe('调度管理员');
  });

  it('rejects invalid credentials', async () => {
    await expect(() =>
      service.login({
        username: 'admin',
        password: 'wrong',
        captcha: 'A7K9',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('logs logout activity', async () => {
    await expect(service.logout()).resolves.toEqual({ success: true });
    expect(appStoreService.appendLoginLog).toHaveBeenCalledWith('调度管理员', '退出登录');
  });
});
