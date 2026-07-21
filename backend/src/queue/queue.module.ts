import { Module } from '@nestjs/common';
import { AgentsModule } from '../agents/agents.module';
import { BackgroundTaskService } from './background-task.service';

@Module({
  imports: [AgentsModule],
  providers: [BackgroundTaskService],
  exports: [BackgroundTaskService],
})
export class QueueModule {}
