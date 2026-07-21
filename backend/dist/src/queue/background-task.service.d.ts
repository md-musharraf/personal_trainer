import { AgentsService } from '../agents/agents.service';
export declare class BackgroundTaskService {
    private readonly agents;
    private readonly logger;
    constructor(agents: AgentsService);
    dispatch(task: 'CALIBRATE_PROFILE' | 'GENERATE_WORKOUT' | 'GENERATE_DIET', payload: any): Promise<{
        queued: boolean;
        taskId: string;
    }>;
}
