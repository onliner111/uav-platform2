import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const appStoreService = {
    appendLoginLog: jest.fn().mockResolvedValue(undefined),
  };
  const databaseService = {
    isPostgresEnabled: jest.fn().mockReturnValue(false),
  };
  const identityRepository = {
    findSessionUserByUsername: jest.fn(),
    buildSessionByUsername: jest.fn(),
  };
  const service = new AuthService(appStoreService as never, databaseService as never, identityRepository as never);

  beforeEach(() => {
    jest.clearAllMocks();
    databaseService.isPostgresEnabled.mockReturnValue(false);
  });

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

  it('builds session from PostgreSQL when enabled', async () => {
    databaseService.isPostgresEnabled.mockReturnValue(true);
    identityRepository.findSessionUserByUsername.mockResolvedValue({
      id: 'user-admin',
      username: 'admin',
      password_hash: '123456',
      role_id: 'role-admin',
      role_name: '系统管理员',
      department_name: '运控中心',
      display_name: '调度管理员',
      status: 'active',
    });
    identityRepository.buildSessionByUsername.mockResolvedValue({
      token: 'mock-jwt-token',
      profile: {
        id: 'user-admin',
        name: '调度管理员',
        role: '系统管理员',
        department: '运控中心',
      },
      permissions: ['dashboard:view', 'admin:view', 'admin:edit'],
    });

    const session = await service.login({
      username: 'admin',
      password: '123456',
      captcha: 'A7K9',
    });

    expect(session.profile.name).toBe('调度管理员');
    expect(identityRepository.buildSessionByUsername).toHaveBeenCalledWith('admin');
  });
});
