import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { SessionPayload } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { IdentityRepository } from '../../database/repositories/identity.repository';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly identityRepository: IdentityRepository,
  ) {}

  private readonly session: SessionPayload = {
    token: 'mock-jwt-token',
    profile: {
      id: 'uav-admin',
      name: '调度管理员',
      role: '系统管理员',
      department: '运控中心',
    },
    permissions: [
      'dashboard:view',
      'resource:view',
      'flight:view',
      'alarm:view',
      'workflow:view',
      'algorithm:view',
      'admin:view',
      'admin:edit',
    ],
  };

  async getSession(): Promise<SessionPayload> {
    if (!this.databaseService.isPostgresEnabled()) {
      return this.session;
    }

    const session = await this.identityRepository.buildSessionByUsername('admin');
    if (!session) {
      throw new UnauthorizedException('PostgreSQL session bootstrap user not found');
    }

    return session;
  }

  async login(dto: LoginDto): Promise<SessionPayload> {
    if (dto.captcha.trim().length !== 4) {
      throw new UnauthorizedException('账号、密码或验证码不正确');
    }

    if (this.databaseService.isPostgresEnabled()) {
      const user = await this.identityRepository.findSessionUserByUsername(dto.username);
      if (!user || user.password_hash !== dto.password || user.status !== 'active') {
        throw new UnauthorizedException('账号、密码或验证码不正确');
      }

      const session = await this.identityRepository.buildSessionByUsername(dto.username);
      if (!session) {
        throw new UnauthorizedException('账号、密码或验证码不正确');
      }

      await this.appStoreService.appendLoginLog(session.profile.name, '登录成功');
      return session;
    }

    if (dto.username !== 'admin' || dto.password !== '123456') {
      throw new UnauthorizedException('账号、密码或验证码不正确');
    }

    await this.appStoreService.appendLoginLog(this.session.profile.name, '登录成功');
    return this.session;
  }

  async logout() {
    const session = await this.getSession();
    await this.appStoreService.appendLoginLog(session.profile.name, '退出登录');
    return { success: true };
  }
}
