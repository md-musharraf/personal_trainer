import { AgentsService } from './agents.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiAbstractionService } from '../ai/ai-abstraction.service';
import { AuthService } from '../auth/auth.service';
export declare class AgentsController {
    private readonly agentsService;
    private readonly prisma;
    private readonly aiService;
    private readonly authService;
    constructor(agentsService: AgentsService, prisma: PrismaService, aiService: AiAbstractionService, authService: AuthService);
    private getUserIdFromReq;
    getOnboarding(req: any): Promise<{
        onboarding: {
            id: string;
            country: string | null;
            userId: string;
            bmi: number;
            bmr: number;
            tdee: number | null;
            maintenanceCalories: number | null;
            waterTarget: number | null;
            height: number;
            weight: number;
            targetWeight: number | null;
            activityLevel: string;
            fitnessGoal: string;
            sleepHours: number | null;
            waterIntake: string | null;
            workoutExperience: string | null;
            daysPerWeek: number | null;
            workoutLocation: string | null;
            equipment: string[];
            timeAvailability: number | null;
            occupation: string | null;
            dietType: string | null;
            monthlyBudget: number | null;
            injuries: string[];
            medicalConditions: string[];
            mobilityRestrictions: string[];
            healthDetails: string | null;
            supplements: string[];
            recommendSupplements: boolean | null;
            dietPreference: string | null;
            dailyBudget: number | null;
            targetCalories: number;
            targetProtein: number;
            targetCarbs: number;
            targetFats: number;
        } | null;
        profile: {
            id: string;
            firstName: string;
            lastName: string;
            avatarUrl: string | null;
            birthDate: Date;
            gender: string;
            city: string | null;
            state: string | null;
            country: string | null;
            userId: string;
        } | null;
    }>;
    calibrate(req: any, body: any): Promise<{
        id: string;
        country: string | null;
        userId: string;
        bmi: number;
        bmr: number;
        tdee: number | null;
        maintenanceCalories: number | null;
        waterTarget: number | null;
        height: number;
        weight: number;
        targetWeight: number | null;
        activityLevel: string;
        fitnessGoal: string;
        sleepHours: number | null;
        waterIntake: string | null;
        workoutExperience: string | null;
        daysPerWeek: number | null;
        workoutLocation: string | null;
        equipment: string[];
        timeAvailability: number | null;
        occupation: string | null;
        dietType: string | null;
        monthlyBudget: number | null;
        injuries: string[];
        medicalConditions: string[];
        mobilityRestrictions: string[];
        healthDetails: string | null;
        supplements: string[];
        recommendSupplements: boolean | null;
        dietPreference: string | null;
        dailyBudget: number | null;
        targetCalories: number;
        targetProtein: number;
        targetCarbs: number;
        targetFats: number;
    }>;
    getActiveWorkout(req: any): Promise<({
        days: ({
            exercises: {
                id: string;
                name: string;
                sets: number;
                reps: string;
                restSeconds: number;
                notes: string | null;
                workoutDayId: string;
            }[];
        } & {
            id: string;
            dayName: string;
            workoutPlanId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        description: string | null;
        isActive: boolean;
    }) | null>;
    generateWorkout(req: any): Promise<({
        days: ({
            exercises: {
                id: string;
                name: string;
                sets: number;
                reps: string;
                restSeconds: number;
                notes: string | null;
                workoutDayId: string;
            }[];
        } & {
            id: string;
            dayName: string;
            workoutPlanId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        description: string | null;
        isActive: boolean;
    }) | null>;
    completeWorkout(req: any): Promise<{
        id: string;
        userId: string;
        date: Date;
        habitName: string;
        completed: boolean;
    }>;
    getActiveDiet(req: any): Promise<({
        meals: ({
            items: {
                id: string;
                calories: number;
                protein: number;
                carbs: number;
                fats: number;
                foodName: string;
                quantity: number;
                unit: string;
                mealId: string;
            }[];
        } & {
            id: string;
            name: string;
            timeOfDay: string | null;
            dietPlanId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        description: string | null;
        isActive: boolean;
    }) | null>;
    generateDiet(req: any): Promise<({
        meals: ({
            items: {
                id: string;
                calories: number;
                protein: number;
                carbs: number;
                fats: number;
                foodName: string;
                quantity: number;
                unit: string;
                mealId: string;
            }[];
        } & {
            id: string;
            name: string;
            timeOfDay: string | null;
            dietPlanId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        description: string | null;
        isActive: boolean;
    }) | null>;
    addMealItem(req: any, body: any): Promise<{
        id: string;
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
        foodName: string;
        quantity: number;
        unit: string;
        mealId: string;
    }>;
    getDailyNutritionLogs(req: any): Promise<{
        id: string;
        userId: string;
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
        date: Date;
    } | null>;
    logDailyMeal(req: any, body: any): Promise<{
        id: string;
        userId: string;
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
        date: Date;
    }>;
    getWater(req: any): Promise<{
        amountMl: number;
    }>;
    logWater(req: any, body: any): Promise<{
        id: string;
        userId: string;
        date: Date;
        amountMl: number;
    }>;
    private getHabitStreak;
    getHabits(req: any): Promise<any[]>;
    toggleHabit(req: any, body: any): Promise<{
        id: string;
        userId: string;
        date: Date;
        habitName: string;
        completed: boolean;
    }>;
    getProgress(req: any): Promise<{
        id: string;
        userId: string;
        weight: number | null;
        date: Date;
        bodyFatPct: number | null;
        photoR2Key: string | null;
        muscleMassKg: number | null;
    }[]>;
    logProgress(req: any, body: any): Promise<{
        id: string;
        userId: string;
        weight: number | null;
        date: Date;
        bodyFatPct: number | null;
        photoR2Key: string | null;
        muscleMassKg: number | null;
    }>;
    processCheckin(req: any, body: any): Promise<{
        id: string;
        country: string | null;
        userId: string;
        bmi: number;
        bmr: number;
        tdee: number | null;
        maintenanceCalories: number | null;
        waterTarget: number | null;
        height: number;
        weight: number;
        targetWeight: number | null;
        activityLevel: string;
        fitnessGoal: string;
        sleepHours: number | null;
        waterIntake: string | null;
        workoutExperience: string | null;
        daysPerWeek: number | null;
        workoutLocation: string | null;
        equipment: string[];
        timeAvailability: number | null;
        occupation: string | null;
        dietType: string | null;
        monthlyBudget: number | null;
        injuries: string[];
        medicalConditions: string[];
        mobilityRestrictions: string[];
        healthDetails: string | null;
        supplements: string[];
        recommendSupplements: boolean | null;
        dietPreference: string | null;
        dailyBudget: number | null;
        targetCalories: number;
        targetProtein: number;
        targetCarbs: number;
        targetFats: number;
    }>;
    uploadProgressPhoto(req: any, body: any): Promise<any>;
    uploadDietPhoto(req: any, body: any): Promise<any>;
    checkExerciseForm(req: any, body: any): Promise<any>;
    generateRecipe(req: any, body: any): Promise<any>;
    getChatSessions(req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
    }[]>;
    createChatSession(req: any, body: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
    }>;
    getChatMessages(req: any, sessionId: string): Promise<{
        id: string;
        createdAt: Date;
        chatSessionId: string;
        sender: string;
        content: string;
    }[]>;
    sendChatMessage(req: any, sessionId: string, body: any): Promise<{
        userMessage: {
            id: string;
            createdAt: Date;
            chatSessionId: string;
            sender: string;
            content: string;
        };
        coachMessage: {
            id: string;
            createdAt: Date;
            chatSessionId: string;
            sender: string;
            content: string;
        };
    }>;
}
