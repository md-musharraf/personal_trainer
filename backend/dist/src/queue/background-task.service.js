"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var BackgroundTaskService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackgroundTaskService = void 0;
const common_1 = require("@nestjs/common");
const agents_service_1 = require("../agents/agents.service");
let BackgroundTaskService = BackgroundTaskService_1 = class BackgroundTaskService {
    agents;
    logger = new common_1.Logger(BackgroundTaskService_1.name);
    constructor(agents) {
        this.agents = agents;
    }
    async dispatch(task, payload) {
        this.logger.log(`Dispatching background task: ${task} for user: ${payload.userId}`);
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
            }
            catch (e) {
                this.logger.error(`Background task ${task} failed for user ${payload.userId}`, e.stack);
            }
        }, 500);
        return { queued: true, taskId: Math.random().toString(36).substr(2, 9) };
    }
};
exports.BackgroundTaskService = BackgroundTaskService;
exports.BackgroundTaskService = BackgroundTaskService = BackgroundTaskService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [agents_service_1.AgentsService])
], BackgroundTaskService);
//# sourceMappingURL=background-task.service.js.map