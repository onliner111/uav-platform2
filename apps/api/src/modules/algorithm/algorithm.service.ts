import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AlgorithmRunSummary, AlgorithmSummary } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { AlgorithmMediaRepository } from '../../database/repositories/algorithm-media.repository';
import type {
  CreateAlgorithmDto,
  CreateAlgorithmRunDto,
  UpdateAlgorithmDto,
  UpdateAlgorithmRunDto,
  UpdateAlgorithmRunStatusDto,
} from './dto/algorithm.dto';

@Injectable()
export class AlgorithmService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly algorithmMediaRepository: AlgorithmMediaRepository,
  ) {}

  async getOverview() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.algorithmMediaRepository.getOverview();
    }

    const state = await this.appStoreService.read();
    return {
      repositoryItems: state.algorithms.length,
      runningJobs: state.algorithmRuns.filter((item) => item.status === '运行中').length,
      bindings: state.algorithmRuns.length,
    };
  }

  async getAlgorithms() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.algorithmMediaRepository.listAlgorithms();
    }

    return (await this.appStoreService.read()).algorithms;
  }

  async createAlgorithm(dto: CreateAlgorithmDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.algorithmMediaRepository.findAlgorithmByName(dto.name);
      if (existing) {
        throw new ConflictException(`Algorithm ${dto.name} already exists`);
      }

      const algorithm = await this.algorithmMediaRepository.createAlgorithm(dto);
      await this.appStoreService.appendOperationLog('调度管理员', `创建算法 ${algorithm?.name ?? dto.name}`);
      return algorithm;
    }

    const state = await this.appStoreService.read();
    if (state.algorithms.some((item) => item.name.trim().toLowerCase() === dto.name.trim().toLowerCase())) {
      throw new ConflictException(`Algorithm ${dto.name} already exists`);
    }
    const algorithm: AlgorithmSummary = { id: `algo-${Date.now()}`, ...dto };
    state.algorithms.unshift(algorithm);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建算法 ${algorithm.name}`);
    return algorithm;
  }

  async updateAlgorithm(id: string, dto: UpdateAlgorithmDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const algorithm = await this.algorithmMediaRepository.findAlgorithmById(id);
      if (!algorithm) {
        throw new NotFoundException(`Algorithm ${id} not found`);
      }

      if (dto.name && dto.name !== algorithm.name) {
        const existing = await this.algorithmMediaRepository.findAlgorithmByName(dto.name);
        if (existing && existing.id !== id) {
          throw new ConflictException(`Algorithm ${dto.name} already exists`);
        }
      }

      const updated = await this.algorithmMediaRepository.updateAlgorithm(id, dto);
      await this.appStoreService.appendOperationLog('调度管理员', `更新算法 ${updated?.name ?? algorithm.name}`);
      return updated;
    }

    const state = await this.appStoreService.read();
    const algorithm = state.algorithms.find((item) => item.id === id);
    if (!algorithm) {
      throw new NotFoundException(`Algorithm ${id} not found`);
    }

    if (
      dto.name &&
      dto.name !== algorithm.name &&
      state.algorithms.some((item) => item.id !== id && item.name.trim().toLowerCase() === dto.name!.trim().toLowerCase())
    ) {
      throw new ConflictException(`Algorithm ${dto.name} already exists`);
    }

    const previousName = algorithm.name;
    Object.assign(algorithm, dto);
    if (dto.name && dto.name !== previousName) {
      state.algorithmRuns
        .filter((item) => item.algorithm === previousName)
        .forEach((item) => {
          item.algorithm = dto.name!;
        });
    }
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新算法 ${algorithm.name}`);
    return algorithm;
  }

  async removeAlgorithm(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const algorithm = await this.algorithmMediaRepository.findAlgorithmById(id);
      if (!algorithm) {
        throw new NotFoundException(`Algorithm ${id} not found`);
      }

      const removed = await this.algorithmMediaRepository.removeAlgorithm(id);
      await this.appStoreService.appendOperationLog('调度管理员', `删除算法 ${removed?.name ?? algorithm.name}`);
      return removed;
    }

    const state = await this.appStoreService.read();
    const index = state.algorithms.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Algorithm ${id} not found`);
    }

    const [removed] = state.algorithms.splice(index, 1);
    state.algorithmRuns = state.algorithmRuns.filter((item) => item.algorithm !== removed.name);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除算法 ${removed.name}`);
    return removed;
  }

  async getRuns() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.algorithmMediaRepository.listRuns();
    }

    return (await this.appStoreService.read()).algorithmRuns;
  }

  async createRun(dto: CreateAlgorithmRunDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const algorithm = await this.algorithmMediaRepository.findAlgorithmByName(dto.algorithm);
      if (!algorithm) {
        throw new ConflictException(`Algorithm ${dto.algorithm} does not exist`);
      }
      if (algorithm.status === '停用') {
        throw new ConflictException(`Algorithm ${dto.algorithm} is disabled`);
      }

      const run = await this.algorithmMediaRepository.createRun({
        scenario: dto.scenario,
        algorithmId: algorithm.id,
        status: dto.status,
      });
      await this.appStoreService.appendOperationLog('调度管理员', `创建算法运行 ${run?.scenario ?? dto.scenario}`);
      return run;
    }

    const state = await this.appStoreService.read();
    const algorithm = state.algorithms.find((item) => item.name === dto.algorithm);
    if (!algorithm) {
      throw new ConflictException(`Algorithm ${dto.algorithm} does not exist`);
    }
    if (algorithm.status === '停用') {
      throw new ConflictException(`Algorithm ${dto.algorithm} is disabled`);
    }
    const run: AlgorithmRunSummary = { id: `run-${Date.now()}`, ...dto };
    state.algorithmRuns.unshift(run);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建算法运行 ${run.scenario}`);
    return run;
  }

  async updateRun(id: string, dto: UpdateAlgorithmRunDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const run = await this.algorithmMediaRepository.findRunById(id);
      if (!run) {
        throw new NotFoundException(`Algorithm run ${id} not found`);
      }

      let algorithmId: string | undefined;
      if (dto.algorithm) {
        const algorithm = await this.algorithmMediaRepository.findAlgorithmByName(dto.algorithm);
        if (!algorithm) {
          throw new ConflictException(`Algorithm ${dto.algorithm} does not exist`);
        }
        if (algorithm.status === '停用') {
          throw new ConflictException(`Algorithm ${dto.algorithm} is disabled`);
        }
        algorithmId = algorithm.id;
      }

      const updated = await this.algorithmMediaRepository.updateRun(id, {
        scenario: dto.scenario,
        algorithmId,
        status: dto.status,
      });
      await this.appStoreService.appendOperationLog('调度管理员', `更新算法运行 ${updated?.scenario ?? run.scenario}`);
      return updated;
    }

    const state = await this.appStoreService.read();
    const run = state.algorithmRuns.find((item) => item.id === id);
    if (!run) {
      throw new NotFoundException(`Algorithm run ${id} not found`);
    }

    if (dto.algorithm) {
      const algorithm = state.algorithms.find((item) => item.name === dto.algorithm);
      if (!algorithm) {
        throw new ConflictException(`Algorithm ${dto.algorithm} does not exist`);
      }
      if (algorithm.status === '停用') {
        throw new ConflictException(`Algorithm ${dto.algorithm} is disabled`);
      }
    }

    Object.assign(run, dto);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新算法运行 ${run.scenario}`);
    return run;
  }

  async updateRunStatus(id: string, dto: UpdateAlgorithmRunStatusDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const run = await this.algorithmMediaRepository.findRunById(id);
      if (!run) {
        throw new NotFoundException(`Algorithm run ${id} not found`);
      }

      const allowedTransitions: Record<AlgorithmRunSummary['status'], AlgorithmRunSummary['status'][]> = {
        待执行: ['运行中'],
        运行中: ['已完成'],
        已完成: [],
      };

      if (!allowedTransitions[run.status].includes(dto.status)) {
        throw new ConflictException(`Algorithm run ${id} cannot transition from ${run.status} to ${dto.status}`);
      }

      const updated = await this.algorithmMediaRepository.updateRun(id, { status: dto.status });
      await this.appStoreService.appendOperationLog('调度管理员', `推进算法运行 ${updated?.scenario ?? run.scenario} 到 ${updated?.status ?? dto.status}`);
      return updated;
    }

    const state = await this.appStoreService.read();
    const run = state.algorithmRuns.find((item) => item.id === id);
    if (!run) {
      throw new NotFoundException(`Algorithm run ${id} not found`);
    }

    const allowedTransitions: Record<AlgorithmRunSummary['status'], AlgorithmRunSummary['status'][]> = {
      待执行: ['运行中'],
      运行中: ['已完成'],
      已完成: [],
    };

    if (!allowedTransitions[run.status].includes(dto.status)) {
      throw new ConflictException(`Algorithm run ${id} cannot transition from ${run.status} to ${dto.status}`);
    }

    run.status = dto.status;
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `推进算法运行 ${run.scenario} 到 ${run.status}`);
    return run;
  }

  async removeRun(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const run = await this.algorithmMediaRepository.findRunSummaryById(id);
      if (!run) {
        throw new NotFoundException(`Algorithm run ${id} not found`);
      }

      const removed = await this.algorithmMediaRepository.removeRun(id);
      await this.appStoreService.appendOperationLog('调度管理员', `删除算法运行 ${removed?.scenario ?? run.scenario}`);
      return removed;
    }

    const state = await this.appStoreService.read();
    const index = state.algorithmRuns.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Algorithm run ${id} not found`);
    }

    const [removed] = state.algorithmRuns.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除算法运行 ${removed.scenario}`);
    return removed;
  }
}
