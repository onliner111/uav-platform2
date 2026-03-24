import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns ok status', () => {
    const controller = new HealthController();
    const payload = controller.getHealth();

    expect(payload.status).toBe('ok');
    expect(typeof payload.timestamp).toBe('string');
  });
});

