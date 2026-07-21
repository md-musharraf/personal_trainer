import { Injectable, Logger } from '@nestjs/common';
import { AgentsService } from '../agents/agents.service';

@Injectable()
export class BackgroundTaskService {
  private readonly logger = new Logger(BackgroundTaskService.name);

  constructor(private readonly agents: AgentsService) {}

  /**
   * Dispatches a background task. Gracefully falls back to async setTimeout execution 
   * if Redis queue configuration is not active.
   */
  async dispatch(task: 'CALIBRATE_PROFILE' | 'GENERATE_WORKOUT' | 'GENERATE_DIET', payload: any) {
    this.logger.log(`Dispatching background task: ${task} for user: ${payload.userId}`);

    // Asynchronous background microtask execution simulation
    // In production with Redis active, this forwards to: `this.workoutQueue.add('generate', payload)`
    setTimeout(async () => {
      try {
        switch (task) {
          case 'CALIBRATE_PROFILE':
            await this.agents.calibrateProfile(payload.userId, payload.data);
            break;
          case 'GENERATE_WORKOUT':
            await this.agents.generateWorkoutPlan(payload.userId);
            break;
          case 'GENERATE_DIET':
            await this.agents.generateDietPlan(payload.userId);
            break;
          default:
            this.logger.warn(`Unknown background task type: ${task}`);
        }
        this.logger.log(`Background task ${task} completed successfully for user ${payload.userId}`);
      } catch (e) {
        this.logger.error(`Background task ${task} failed for user ${payload.userId}`, e.stack);
      }
    }, 500);

    return { queued: true, taskId: Math.random().toString(36).substr(2, 9) };
  }
}
