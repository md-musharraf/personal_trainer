import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiAbstractionService } from './ai-abstraction.service';

@Module({
  imports: [ConfigModule],
  providers: [AiAbstractionService],
  exports: [AiAbstractionService],
})
export class AiModule {}
