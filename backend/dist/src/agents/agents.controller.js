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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentsController = void 0;
const common_1 = require("@nestjs/common");
const agents_service_1 = require("./agents.service");
const prisma_service_1 = require("../prisma/prisma.service");
const ai_abstraction_service_1 = require("../ai/ai-abstraction.service");
const auth_service_1 = require("../auth/auth.service");
let AgentsController = class AgentsController {
    agentsService;
    prisma;
    aiService;
    authService;
    constructor(agentsService, prisma, aiService, authService) {
        this.agentsService = agentsService;
        this.prisma = prisma;
        this.aiService = aiService;
        this.authService = authService;
    }
    getUserIdFromReq(req) {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new common_1.UnauthorizedException('Missing token');
        }
        const token = authHeader.split(' ')[1];
        const decoded = this.authService.verifyToken(token);
        return decoded.sub;
    }
    async getOnboarding(req) {
        const userId = this.getUserIdFromReq(req);
        const onboarding = await this.prisma.onboarding.findUnique({ where: { userId } });
        const profile = await this.prisma.userProfile.findUnique({ where: { userId } });
        return { onboarding, profile };
    }
    async calibrate(req, body) {
        const userId = this.getUserIdFromReq(req);
        const age = body.age || 26;
        const birthDate = new Date();
        birthDate.setFullYear(birthDate.getFullYear() - age);
        await this.prisma.userProfile.upsert({
            where: { userId },
            create: {
                userId,
                firstName: body.firstName || 'User',
                lastName: '',
                birthDate,
                gender: body.gender || 'male',
                city: body.city || null,
                state: body.state || null,
                country: body.country || 'IN',
            },
            update: {
                firstName: body.firstName || 'User',
                gender: body.gender || 'male',
                city: body.city || null,
                state: body.state || null,
                country: body.country || 'IN',
            }
        });
        const onboarding = await this.agentsService.calibrateProfile(userId, {
            height: parseFloat(body.height),
            weight: parseFloat(body.weight),
            age: parseInt(body.age),
            gender: body.gender,
            activityLevel: body.activityLevel,
            fitnessGoal: body.fitnessGoal,
            sleepHours: body.sleepHours ? parseFloat(body.sleepHours) : undefined,
            waterIntake: body.waterIntake || undefined,
            workoutExperience: body.workoutExperience || undefined,
            daysPerWeek: body.daysPerWeek ? parseInt(body.daysPerWeek) : undefined,
            workoutLocation: body.workoutLocation || undefined,
            equipment: body.equipment || undefined,
            timeAvailability: body.timeAvailability ? parseInt(body.timeAvailability) : undefined,
            occupation: body.occupation || undefined,
            dietType: body.dietType || undefined,
            monthlyBudget: body.monthlyBudget ? parseFloat(body.monthlyBudget) : undefined,
            injuries: body.injuries || undefined,
            medicalConditions: body.medicalConditions || undefined,
            mobilityRestrictions: body.mobilityRestrictions || undefined,
            healthDetails: body.healthDetails || undefined,
            supplements: body.supplements || undefined,
            recommendSupplements: body.recommendSupplements !== undefined ? String(body.recommendSupplements) === 'true' : undefined,
            country: body.country || 'IN',
        });
        return onboarding;
    }
    async getActiveWorkout(req) {
        const userId = this.getUserIdFromReq(req);
        return this.prisma.workoutPlan.findFirst({
            where: { userId, isActive: true },
            include: {
                days: {
                    include: {
                        exercises: true
                    }
                }
            }
        });
    }
    async generateWorkout(req) {
        const userId = this.getUserIdFromReq(req);
        await this.agentsService.generateWorkoutPlan(userId);
        return this.getActiveWorkout(req);
    }
    async completeWorkout(req) {
        const userId = this.getUserIdFromReq(req);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return this.prisma.habitLog.upsert({
            where: {
                userId_habitName_date: {
                    userId,
                    habitName: 'Workout Done',
                    date: today,
                }
            },
            create: {
                userId,
                habitName: 'Workout Done',
                date: today,
                completed: true,
            },
            update: {
                completed: true,
            }
        });
    }
    async getActiveDiet(req) {
        const userId = this.getUserIdFromReq(req);
        return this.prisma.dietPlan.findFirst({
            where: { userId, isActive: true },
            include: {
                meals: {
                    include: {
                        items: true
                    }
                }
            }
        });
    }
    async generateDiet(req) {
        const userId = this.getUserIdFromReq(req);
        await this.agentsService.generateDietPlan(userId);
        return this.getActiveDiet(req);
    }
    async addMealItem(req, body) {
        const userId = this.getUserIdFromReq(req);
        let activePlan = await this.prisma.dietPlan.findFirst({
            where: { userId, isActive: true }
        });
        if (!activePlan) {
            activePlan = await this.prisma.dietPlan.create({
                data: { userId, title: 'Calibrated Custom Diet Plan', isActive: true }
            });
        }
        let meal = await this.prisma.meal.findFirst({
            where: { dietPlanId: activePlan.id, name: body.mealName }
        });
        if (!meal) {
            meal = await this.prisma.meal.create({
                data: { dietPlanId: activePlan.id, name: body.mealName }
            });
        }
        return this.prisma.mealItem.create({
            data: {
                mealId: meal.id,
                foodName: body.foodName,
                quantity: parseFloat(body.quantity || 1),
                unit: body.unit || 'serving',
                calories: parseFloat(body.calories || 0),
                protein: parseFloat(body.protein || 0),
                carbs: parseFloat(body.carbs || 0),
                fats: parseFloat(body.fats || 0),
            }
        });
    }
    async getDailyNutritionLogs(req) {
        const userId = this.getUserIdFromReq(req);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return this.prisma.dailyNutritionLog.findUnique({
            where: {
                userId_date: {
                    userId,
                    date: today,
                }
            }
        });
    }
    async logDailyMeal(req, body) {
        const userId = this.getUserIdFromReq(req);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return this.prisma.dailyNutritionLog.upsert({
            where: {
                userId_date: { userId, date: today }
            },
            create: {
                userId,
                date: today,
                calories: parseFloat(body.calories || 0),
                protein: parseFloat(body.protein || 0),
                carbs: parseFloat(body.carbs || 0),
                fats: parseFloat(body.fats || 0),
            },
            update: {
                calories: { increment: parseFloat(body.calories || 0) },
                protein: { increment: parseFloat(body.protein || 0) },
                carbs: { increment: parseFloat(body.carbs || 0) },
                fats: { increment: parseFloat(body.fats || 0) },
            }
        });
    }
    async getWater(req) {
        const userId = this.getUserIdFromReq(req);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const log = await this.prisma.waterLog.findUnique({
            where: {
                userId_date: { userId, date: today }
            }
        });
        return { amountMl: log ? log.amountMl : 0 };
    }
    async logWater(req, body) {
        const userId = this.getUserIdFromReq(req);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const log = await this.prisma.waterLog.upsert({
            where: {
                userId_date: { userId, date: today }
            },
            create: {
                userId,
                date: today,
                amountMl: body.amountMl || 250,
            },
            update: {
                amountMl: { increment: body.amountMl || 250 },
            }
        });
        if (log.amountMl >= 3000) {
            await this.prisma.habitLog.upsert({
                where: {
                    userId_habitName_date: {
                        userId,
                        habitName: 'Water Completed',
                        date: today,
                    }
                },
                create: {
                    userId,
                    habitName: 'Water Completed',
                    date: today,
                    completed: true,
                },
                update: {
                    completed: true,
                }
            });
        }
        return log;
    }
    async getHabitStreak(userId, habitName) {
        let streak = 0;
        const checkDate = new Date();
        checkDate.setHours(0, 0, 0, 0);
        let iterations = 0;
        while (iterations < 150) {
            const log = await this.prisma.habitLog.findUnique({
                where: {
                    userId_habitName_date: {
                        userId,
                        habitName,
                        date: checkDate
                    }
                }
            });
            if (log && log.completed) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            }
            else {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (checkDate.getTime() === today.getTime()) {
                    checkDate.setDate(checkDate.getDate() - 1);
                    iterations++;
                    continue;
                }
                break;
            }
            iterations++;
        }
        return streak;
    }
    async getHabits(req) {
        const userId = this.getUserIdFromReq(req);
        const habitNames = [
            { name: 'Workout Done', category: 'workout' },
            { name: 'Diet Followed', category: 'diet' },
            { name: 'Protein Completed', category: 'protein' },
            { name: 'Water Completed', category: 'water' },
            { name: 'Sleep Completed', category: 'sleep' }
        ];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const habits = [];
        for (const h of habitNames) {
            const log = await this.prisma.habitLog.findUnique({
                where: {
                    userId_habitName_date: {
                        userId,
                        habitName: h.name,
                        date: today
                    }
                }
            });
            const streak = await this.getHabitStreak(userId, h.name);
            habits.push({
                id: h.name.replace(/\s+/g, '-').toLowerCase(),
                name: h.name,
                category: h.category,
                completed: log ? log.completed : false,
                streak: streak
            });
        }
        return habits;
    }
    async toggleHabit(req, body) {
        const userId = this.getUserIdFromReq(req);
        const date = body.date ? new Date(body.date) : new Date();
        date.setHours(0, 0, 0, 0);
        return this.prisma.habitLog.upsert({
            where: {
                userId_habitName_date: {
                    userId,
                    habitName: body.habitName,
                    date,
                }
            },
            create: {
                userId,
                habitName: body.habitName,
                date,
                completed: body.completed,
            },
            update: {
                completed: body.completed,
            }
        });
    }
    async getProgress(req) {
        const userId = this.getUserIdFromReq(req);
        return this.prisma.progressLog.findMany({
            where: { userId },
            orderBy: { date: 'asc' }
        });
    }
    async logProgress(req, body) {
        const userId = this.getUserIdFromReq(req);
        return this.prisma.progressLog.create({
            data: {
                userId,
                weight: body.weight ? parseFloat(body.weight) : null,
                bodyFatPct: body.bodyFatPct ? parseFloat(body.bodyFatPct) : null,
                muscleMassKg: body.muscleMassKg ? parseFloat(body.muscleMassKg) : null,
            }
        });
    }
    async processCheckin(req, body) {
        const userId = this.getUserIdFromReq(req);
        return this.agentsService.processWeeklyCheckin(userId, {
            weight: body.weight ? parseFloat(body.weight) : undefined,
            energy: parseInt(body.energy),
            sleep: parseInt(body.sleep),
            soreness: body.soreness,
        });
    }
    async uploadProgressPhoto(req, body) {
        const userId = this.getUserIdFromReq(req);
        const { imageBase64, imageMimeType } = body;
        await this.prisma.progressLog.create({
            data: {
                userId,
                photoR2Key: imageBase64,
                date: new Date()
            }
        });
        const analysis = await this.agentsService.analyzeProgressPhoto(userId, imageBase64, imageMimeType || 'image/jpeg');
        return analysis;
    }
    async uploadDietPhoto(req, body) {
        this.getUserIdFromReq(req);
        const { imageBase64, imageMimeType } = body;
        const analysis = await this.agentsService.analyzeFoodPhoto(imageBase64, imageMimeType || 'image/jpeg');
        return analysis;
    }
    async checkExerciseForm(req, body) {
        this.getUserIdFromReq(req);
        const { imageBase64, imageMimeType, exerciseName } = body;
        return this.agentsService.analyzeExerciseForm(imageBase64, imageMimeType || 'image/jpeg', exerciseName);
    }
    async generateRecipe(req, body) {
        this.getUserIdFromReq(req);
        const { ingredients, mealType } = body;
        return this.agentsService.generateRecipeFromIngredients(ingredients, mealType);
    }
    async getChatSessions(req) {
        const userId = this.getUserIdFromReq(req);
        return this.prisma.chatSession.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
    }
    async createChatSession(req, body) {
        const userId = this.getUserIdFromReq(req);
        return this.prisma.chatSession.create({
            data: {
                userId,
                title: body.title || 'New Chat'
            }
        });
    }
    async getChatMessages(req, sessionId) {
        this.getUserIdFromReq(req);
        return this.prisma.chatMessage.findMany({
            where: { chatSessionId: sessionId },
            orderBy: { createdAt: 'asc' }
        });
    }
    async sendChatMessage(req, sessionId, body) {
        const userId = this.getUserIdFromReq(req);
        const executedActions = await this.agentsService.detectAndExecuteChatActions(userId, body.content);
        const userMsg = await this.prisma.chatMessage.create({
            data: {
                chatSessionId: sessionId,
                sender: 'USER',
                content: body.content,
            }
        });
        this.agentsService.extractAndSaveMemory(userId, body.content).catch(e => console.error('Failed to run background memory extraction:', e));
        const onboarding = await this.prisma.onboarding.findUnique({ where: { userId } });
        const profile = await this.prisma.userProfile.findUnique({ where: { userId } });
        const memories = await this.prisma.memoryEntry.findMany({ where: { userId } });
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const nutritionLog = await this.prisma.dailyNutritionLog.findUnique({
            where: { userId_date: { userId, date: today } }
        });
        const waterLog = await this.prisma.waterLog.findUnique({
            where: { userId_date: { userId, date: today } }
        });
        const activeWorkout = await this.prisma.workoutPlan.findFirst({
            where: { userId, isActive: true },
            include: {
                days: {
                    include: { exercises: true }
                }
            }
        });
        const activeDiet = await this.prisma.dietPlan.findFirst({
            where: { userId, isActive: true },
            include: {
                meals: {
                    include: { items: true }
                }
            }
        });
        let systemPrompt = `You are AuraFit AI, an elite personal trainer, dietitian, and motivational coach. 
Your role is to answer Workout Questions, Diet Questions, and provide active Motivation and Recovery Guidance. 
Be empathetic, actionable, and encouraging. If the user complains of soreness, suggest mobility or rest. If they lack motivation, give a passionate pep talk.

AuraFit Application Context & FAQ:
- Onboarding: Users input biometric details to calculate BMI, BMR, TDEE, Maintenance/Target calories, and macronutrient targets.
- Workouts: Users generate multi-day routines using the AI Workout planner. They can click "Mark Workout Done" or complete workouts through this chat.
- Diet: Users generate custom diet plans. They can add food items, log intake, or ask you (the chatbot) to log meals/water directly.
- Habits: Tracks daily habits (Workout, Diet, Protein, Water, Sleep) and displays streaks.
- Progress: Logs body weight, tracks body fat, and offers AI-powered visual analysis of progress photos uploaded via the camera button.
- Subscriptions: FREE tier, PREMIUM ($19/mo, advanced plans), ENTERPRISE ($99/mo, coach matched).
- Owner Portal: accessed in header, displays MRR, active users, subscription analytics, user roles/plans directory, and white-label domains.

User Demographics:`;
        if (onboarding && profile) {
            systemPrompt += `\nName: ${profile.firstName}, Gender: ${profile.gender}, Height: ${onboarding.height}cm, Weight: ${onboarding.weight}kg, Goal: ${onboarding.fitnessGoal}.
Targets: Calories: ${onboarding.targetCalories} kcal, Protein: ${onboarding.targetProtein}g, Carbs: ${onboarding.targetCarbs}g, Fats: ${onboarding.targetFats}g, Water: ${onboarding.waterTarget || 3000}ml.`;
            if (onboarding.injuries && onboarding.injuries.length > 0) {
                systemPrompt += `\nReported Injuries: ${onboarding.injuries.join(', ')}.`;
            }
            if (onboarding.medicalConditions && onboarding.medicalConditions.length > 0) {
                systemPrompt += `\nMedical Conditions: ${onboarding.medicalConditions.join(', ')}.`;
            }
            if (onboarding.dietType) {
                systemPrompt += `\nDiet Style: ${onboarding.dietType}.`;
            }
            if (onboarding.healthDetails) {
                systemPrompt += `\nHealth Notes: ${onboarding.healthDetails}.`;
            }
        }
        else {
            systemPrompt += `\nUser has not completed calibration onboarding yet. Advise them to fill out the onboarding wizard.`;
        }
        systemPrompt += `\n\nToday's Consumed Nutrition & Water Intake (from DB):
- Calories eaten today: ${nutritionLog?.calories || 0} kcal (Target: ${onboarding?.targetCalories || 2000} kcal)
- Protein eaten today: ${nutritionLog?.protein || 0}g (Target: ${onboarding?.targetProtein || 130}g)
- Carbs eaten today: ${nutritionLog?.carbs || 0}g (Target: ${onboarding?.targetCarbs || 220}g)
- Fats eaten today: ${nutritionLog?.fats || 0}g (Target: ${onboarding?.targetFats || 65}g)
- Water drunk today: ${waterLog?.amountMl || 0} ml (Target: ${onboarding?.waterTarget || 3000} ml)`;
        if (activeWorkout) {
            systemPrompt += `\n\nActive Workout Plan: "${activeWorkout.title}" (${activeWorkout.description || 'No description'})
Days:`;
            activeWorkout.days.forEach(d => {
                const exercisesStr = d.exercises.map(e => `${e.name} (${e.sets}x${e.reps})`).join(', ');
                systemPrompt += `\n- ${d.dayName}: ${exercisesStr}`;
            });
        }
        if (activeDiet) {
            systemPrompt += `\n\nActive Diet Plan: "${activeDiet.title}" (${activeDiet.description || 'No description'})
Meals:`;
            activeDiet.meals.forEach(m => {
                const itemsStr = m.items.map(i => `${i.foodName} (${i.quantity}${i.unit}, ${i.calories}kcal, ${i.protein}g P)`).join(', ');
                systemPrompt += `\n- ${m.name} (${m.timeOfDay || 'No set time'}): ${itemsStr}`;
            });
        }
        if (memories && memories.length > 0) {
            const memoryFacts = memories.map(m => `- [${m.category}] ${m.fact}`).join('\n');
            systemPrompt += `\n\nLong-term Memories to Recall:\n${memoryFacts}`;
        }
        if (executedActions.length > 0) {
            systemPrompt += `\n\n[SYSTEM NOTICE - JUST COMPLETED]:
You have successfully executed the following database updates on behalf of the user in this turn:
${executedActions.map(act => `- ${act}`).join('\n')}
Acknowledge these logging actions in your response to confirm they were successfully saved.`;
        }
        const pastMessages = await this.prisma.chatMessage.findMany({
            where: { chatSessionId: sessionId },
            orderBy: { createdAt: 'asc' },
            take: 10,
        });
        const conversationPrompt = pastMessages.map(m => `${m.sender}: ${m.content}`).join('\n') + `\nUSER: ${body.content}\nASSISTANT:`;
        const reply = await this.aiService.generateText(conversationPrompt, systemPrompt, {}, body.provider);
        const coachMsg = await this.prisma.chatMessage.create({
            data: {
                chatSessionId: sessionId,
                sender: 'ASSISTANT',
                content: reply,
            }
        });
        return { userMessage: userMsg, coachMessage: coachMsg };
    }
};
exports.AgentsController = AgentsController;
__decorate([
    (0, common_1.Get)('onboarding'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getOnboarding", null);
__decorate([
    (0, common_1.Post)('calibrate'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "calibrate", null);
__decorate([
    (0, common_1.Get)('workout/active'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getActiveWorkout", null);
__decorate([
    (0, common_1.Post)('workout/generate'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "generateWorkout", null);
__decorate([
    (0, common_1.Post)('workout/complete'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "completeWorkout", null);
__decorate([
    (0, common_1.Get)('diet/active'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getActiveDiet", null);
__decorate([
    (0, common_1.Post)('diet/generate'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "generateDiet", null);
__decorate([
    (0, common_1.Post)('diet/meal'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "addMealItem", null);
__decorate([
    (0, common_1.Get)('diet/logs'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getDailyNutritionLogs", null);
__decorate([
    (0, common_1.Post)('diet/log-meal'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "logDailyMeal", null);
__decorate([
    (0, common_1.Get)('diet/water'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getWater", null);
__decorate([
    (0, common_1.Post)('diet/water'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "logWater", null);
__decorate([
    (0, common_1.Get)('habits'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getHabits", null);
__decorate([
    (0, common_1.Post)('habits/toggle'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "toggleHabit", null);
__decorate([
    (0, common_1.Get)('progress'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getProgress", null);
__decorate([
    (0, common_1.Post)('progress'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "logProgress", null);
__decorate([
    (0, common_1.Post)('progress/check-in'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "processCheckin", null);
__decorate([
    (0, common_1.Post)('progress/photo'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "uploadProgressPhoto", null);
__decorate([
    (0, common_1.Post)('diet/photo'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "uploadDietPhoto", null);
__decorate([
    (0, common_1.Post)('workout/form-check'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "checkExerciseForm", null);
__decorate([
    (0, common_1.Post)('diet/recipe'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "generateRecipe", null);
__decorate([
    (0, common_1.Get)('chat/sessions'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getChatSessions", null);
__decorate([
    (0, common_1.Post)('chat/sessions'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "createChatSession", null);
__decorate([
    (0, common_1.Get)('chat/sessions/:sessionId/messages'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getChatMessages", null);
__decorate([
    (0, common_1.Post)('chat/sessions/:sessionId/messages'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "sendChatMessage", null);
exports.AgentsController = AgentsController = __decorate([
    (0, common_1.Controller)('agents'),
    __metadata("design:paramtypes", [agents_service_1.AgentsService,
        prisma_service_1.PrismaService,
        ai_abstraction_service_1.AiAbstractionService,
        auth_service_1.AuthService])
], AgentsController);
//# sourceMappingURL=agents.controller.js.map