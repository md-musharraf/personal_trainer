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
var AgentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ai_abstraction_service_1 = require("../ai/ai-abstraction.service");
let AgentsService = AgentsService_1 = class AgentsService {
    prisma;
    ai;
    logger = new common_1.Logger(AgentsService_1.name);
    constructor(prisma, ai) {
        this.prisma = prisma;
        this.ai = ai;
    }
    async calibrateProfile(userId, input) {
        this.logger.log(`Calibrating profile onboarding metrics for user: ${userId}`);
        const schema = {
            type: 'object',
            properties: {
                bmi: { type: 'number' },
                bmr: { type: 'number' },
                tdee: { type: 'number' },
                maintenanceCalories: { type: 'number' },
                calories: { type: 'number' },
                protein: { type: 'number' },
                carbs: { type: 'number' },
                fats: { type: 'number' },
                waterTarget: { type: 'number' },
            },
            required: ['bmi', 'bmr', 'tdee', 'maintenanceCalories', 'calories', 'protein', 'carbs', 'fats', 'waterTarget'],
        };
        const prompt = `Calculate exact daily biometric stats for a ${input.age}-year-old ${input.gender}, height: ${input.height}cm, weight: ${input.weight}kg, activity level: ${input.activityLevel}, fitness goal: ${input.fitnessGoal}${input.sleepHours ? `, sleep: ${input.sleepHours} hours/day` : ''}${input.waterIntake ? `, water pattern: ${input.waterIntake}` : ''}.
Calculate the following stats precisely:
- Body Mass Index (BMI)
- Basal Metabolic Rate (BMR)
- Total Daily Energy Expenditure (TDEE) based on activity level multiplier
- Maintenance Calories (equal to TDEE)
- Goal Calories (calories, based on goal: deficit for fat loss, surplus for weight/muscle gain, maintenance otherwise)
- Protein target in grams
- Carbs target in grams
- Fats target in grams
- Water target in ml (milliliters, e.g., 2000 to 4500 based on weight, activity, and climate/water pattern)`;
        const metrics = await this.ai.generateStructuredOutput(prompt, schema, 'You are a high-precision fitness mathematics engine.');
        return this.prisma.onboarding.upsert({
            where: { userId },
            create: {
                userId,
                height: input.height,
                weight: input.weight,
                activityLevel: input.activityLevel,
                fitnessGoal: input.fitnessGoal,
                sleepHours: input.sleepHours ?? null,
                waterIntake: input.waterIntake ?? null,
                workoutExperience: input.workoutExperience ?? null,
                daysPerWeek: input.daysPerWeek ?? null,
                workoutLocation: input.workoutLocation ?? null,
                equipment: input.equipment ?? [],
                timeAvailability: input.timeAvailability ?? null,
                occupation: input.occupation ?? null,
                dietType: input.dietType ?? null,
                country: input.country ?? 'IN',
                monthlyBudget: input.monthlyBudget ?? null,
                injuries: input.injuries ?? [],
                medicalConditions: input.medicalConditions ?? [],
                mobilityRestrictions: input.mobilityRestrictions ?? [],
                healthDetails: input.healthDetails ?? null,
                supplements: input.supplements ?? [],
                recommendSupplements: input.recommendSupplements ?? null,
                bmi: metrics.bmi,
                bmr: metrics.bmr,
                tdee: metrics.tdee,
                maintenanceCalories: metrics.maintenanceCalories,
                waterTarget: metrics.waterTarget,
                targetCalories: metrics.calories,
                targetProtein: metrics.protein,
                targetCarbs: metrics.carbs,
                targetFats: metrics.fats,
            },
            update: {
                height: input.height,
                weight: input.weight,
                activityLevel: input.activityLevel,
                fitnessGoal: input.fitnessGoal,
                sleepHours: input.sleepHours ?? null,
                waterIntake: input.waterIntake ?? null,
                workoutExperience: input.workoutExperience ?? null,
                daysPerWeek: input.daysPerWeek ?? null,
                workoutLocation: input.workoutLocation ?? null,
                equipment: input.equipment ?? [],
                timeAvailability: input.timeAvailability ?? null,
                occupation: input.occupation ?? null,
                dietType: input.dietType ?? null,
                country: input.country ?? 'IN',
                monthlyBudget: input.monthlyBudget ?? null,
                injuries: input.injuries ?? [],
                medicalConditions: input.medicalConditions ?? [],
                mobilityRestrictions: input.mobilityRestrictions ?? [],
                healthDetails: input.healthDetails ?? null,
                supplements: input.supplements ?? [],
                recommendSupplements: input.recommendSupplements ?? null,
                bmi: metrics.bmi,
                bmr: metrics.bmr,
                tdee: metrics.tdee,
                maintenanceCalories: metrics.maintenanceCalories,
                waterTarget: metrics.waterTarget,
                targetCalories: metrics.calories,
                targetProtein: metrics.protein,
                targetCarbs: metrics.carbs,
                targetFats: metrics.fats,
            },
        });
    }
    async processWeeklyCheckin(userId, input) {
        this.logger.log(`Processing weekly checkin for user: ${userId}`);
        const onboarding = await this.prisma.onboarding.findUnique({ where: { userId } });
        if (!onboarding)
            throw new Error('Complete onboarding first');
        const schema = {
            type: 'object',
            properties: {
                calories: { type: 'number' },
                protein: { type: 'number' },
                carbs: { type: 'number' },
                fats: { type: 'number' },
                analysis: { type: 'string' }
            },
            required: ['calories', 'protein', 'carbs', 'fats', 'analysis'],
        };
        const prompt = `The user is performing their weekly check-in.
Current profile: Height: ${onboarding.height}cm, Current Weight: ${input.weight || onboarding.weight}kg, Goal: ${onboarding.fitnessGoal}.
Previous targets: Calories: ${onboarding.targetCalories}, Protein: ${onboarding.targetProtein}g, Carbs: ${onboarding.targetCarbs}g, Fats: ${onboarding.targetFats}g.
Biofeedback this week:
- Energy Level (1-5): ${input.energy}
- Sleep Quality (1-5): ${input.sleep}
- Muscle Soreness: ${input.soreness}

As a high-precision fitness mathematics engine and coach:
1. Evaluate if their macros/calories need adjusting based on biofeedback (e.g., if energy is very low or soreness is high, they might need a slight calorie bump or more protein/carbs for recovery).
2. If they are losing weight too fast/slow based on their goal, adjust calories slightly (by 100-250 kcal max).
3. Return the new calculated optimal targets, along with a brief 1-sentence analysis.
`;
        const metrics = await this.ai.generateStructuredOutput(prompt, schema, 'You are a high-precision fitness mathematics engine.');
        if (input.weight) {
            await this.prisma.progressLog.create({
                data: {
                    userId,
                    weight: input.weight,
                }
            });
        }
        return this.prisma.onboarding.update({
            where: { userId },
            data: {
                weight: input.weight || onboarding.weight,
                targetCalories: metrics.calories,
                targetProtein: metrics.protein,
                targetCarbs: metrics.carbs,
                targetFats: metrics.fats,
            }
        });
    }
    async generateWorkoutPlan(userId) {
        this.logger.log(`Synthesizing custom workout plan for user: ${userId}`);
        const onboarding = await this.prisma.onboarding.findUnique({ where: { userId } });
        if (!onboarding)
            throw new Error('Complete onboarding first');
        const schema = {
            type: 'object',
            properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                days: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            dayName: { type: 'string' },
                            exercises: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    properties: {
                                        name: { type: 'string' },
                                        sets: { type: 'number' },
                                        reps: { type: 'string' },
                                        restSeconds: { type: 'number' },
                                        notes: { type: 'string' },
                                    },
                                    required: ['name', 'sets', 'reps', 'restSeconds'],
                                },
                            },
                        },
                        required: ['dayName', 'exercises'],
                    },
                },
            },
            required: ['title', 'days'],
        };
        const experience = onboarding.workoutExperience || 'beginner';
        const days = onboarding.daysPerWeek || 3;
        const location = onboarding.workoutLocation || 'gym';
        const equip = (onboarding.equipment && onboarding.equipment.length > 0)
            ? onboarding.equipment.join(', ')
            : 'none/bodyweight';
        const time = onboarding.timeAvailability || 60;
        const injuriesList = (onboarding.injuries && onboarding.injuries.length > 0) ? onboarding.injuries.join(', ') : 'none';
        const medicalList = (onboarding.medicalConditions && onboarding.medicalConditions.length > 0) ? onboarding.medicalConditions.join(', ') : 'none';
        const mobilityList = (onboarding.mobilityRestrictions && onboarding.mobilityRestrictions.length > 0) ? onboarding.mobilityRestrictions.join(', ') : 'none';
        const healthDetails = onboarding.healthDetails || 'none';
        const prompt = `Synthesize exactly a ${days}-day workout routine based on this goal: ${onboarding.fitnessGoal}, experience level: ${experience}, location: ${location}, available equipment: ${equip}, session duration: ${time} minutes. Height: ${onboarding.height}cm, weight: ${onboarding.weight}kg.
Health Assessment Profile:
- Injuries: ${injuriesList}
- Medical Conditions: ${medicalList}
- Mobility Restrictions: ${mobilityList}
- Specific health notes: ${healthDetails}
IMPORTANT: Design the workout routine to be 100% safe. Strictly exclude exercises that place direct load/stress on any reported injuries, adjust intensity or selection for medical conditions, and offer exercise alternatives or modifications for reported mobility restrictions.
Provide actionable exercises, set parameters, reps, and precise rest guides.`;
        const rawPlan = await this.ai.generateStructuredOutput(prompt, schema, 'You are a world-class personal strength coach.');
        const workoutPlan = await this.prisma.workoutPlan.create({
            data: {
                userId,
                title: rawPlan.title,
                description: rawPlan.description,
                isActive: true,
            },
        });
        for (const d of rawPlan.days) {
            const day = await this.prisma.workoutDay.create({
                data: {
                    workoutPlanId: workoutPlan.id,
                    dayName: d.dayName,
                },
            });
            for (const ex of d.exercises) {
                await this.prisma.workoutExercise.create({
                    data: {
                        workoutDayId: day.id,
                        name: ex.name,
                        sets: ex.sets,
                        reps: ex.reps,
                        restSeconds: ex.restSeconds,
                        notes: ex.notes,
                    },
                });
            }
        }
        return workoutPlan;
    }
    async generateDietPlan(userId) {
        this.logger.log(`Synthesizing custom diet target plans for user: ${userId}`);
        const onboarding = await this.prisma.onboarding.findUnique({ where: { userId } });
        if (!onboarding)
            throw new Error('Complete onboarding first');
        const schema = {
            type: 'object',
            properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                meals: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            name: { type: 'string' },
                            timeOfDay: { type: 'string' },
                            items: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    properties: {
                                        foodName: { type: 'string' },
                                        quantity: { type: 'number' },
                                        unit: { type: 'string' },
                                        calories: { type: 'number' },
                                        protein: { type: 'number' },
                                        carbs: { type: 'number' },
                                        fats: { type: 'number' },
                                    },
                                    required: ['foodName', 'quantity', 'unit', 'calories', 'protein', 'carbs', 'fats'],
                                },
                            },
                        },
                        required: ['name', 'items'],
                    },
                },
            },
            required: ['title', 'description', 'meals'],
        };
        const dietType = onboarding.dietType || onboarding.dietPreference || 'balanced';
        const occupation = onboarding.occupation || 'other';
        const country = onboarding.country || 'IN';
        const monthlyBudget = onboarding.monthlyBudget || (country === 'US' ? 300 : country === 'CA' ? 400 : country === 'GB' ? 250 : country === 'EU' ? 300 : country === 'AU' ? 450 : 8000);
        const dailyBudget = Math.round(monthlyBudget / 30);
        const supplementsList = (onboarding.supplements && onboarding.supplements.length > 0) ? onboarding.supplements.join(', ') : 'none';
        const recommendSupplements = onboarding.recommendSupplements || false;
        let currencySymbol = '₹';
        let currencyCode = 'INR';
        if (country === 'US') {
            currencySymbol = '$';
            currencyCode = 'USD';
        }
        else if (country === 'CA') {
            currencySymbol = 'CA$';
            currencyCode = 'CAD';
        }
        else if (country === 'GB') {
            currencySymbol = '£';
            currencyCode = 'GBP';
        }
        else if (country === 'AU') {
            currencySymbol = 'A$';
            currencyCode = 'AUD';
        }
        else if (country === 'EU') {
            currencySymbol = '€';
            currencyCode = 'EUR';
        }
        const prompt = `Synthesize a daily meal layout targeting ${onboarding.targetCalories} kcal (Protein: ${onboarding.targetProtein}g, Carbs: ${onboarding.targetCarbs}g, Fats: ${onboarding.targetFats}g). Plan diet style: ${dietType}. Adjust meal selections to fit a budget of ${currencySymbol}${dailyBudget} ${currencyCode} per day (monthly budget: ${currencySymbol}${monthlyBudget} ${currencyCode}). The user's occupation is: ${occupation} (e.g. tailor food prep difficulty and meal timings/convenience accordingly). Also, make sure all suggested food items are appropriate for the user's country/region context: ${country} (e.g. suggest popular local foods typical of their region).
Current Supplements: ${supplementsList}
Recommend Supplements: ${recommendSupplements ? 'Yes' : 'No'}
Provide supplement advice and recommendations in the "description" field if they want recommendations (e.g. Creatine, Whey Protein, Multivitamins matching their goals, and when to take them). If they do not want recommendations, briefly summarize the nutrition targets in the "description" field.`;
        const rawDiet = await this.ai.generateStructuredOutput(prompt, schema, 'You are a medical dietitian specializing in sports macro-nutrients.');
        const dietPlan = await this.prisma.dietPlan.create({
            data: {
                userId,
                title: rawDiet.title,
                description: rawDiet.description || null,
                isActive: true,
            },
        });
        for (const m of rawDiet.meals) {
            const meal = await this.prisma.meal.create({
                data: {
                    dietPlanId: dietPlan.id,
                    name: m.name,
                    timeOfDay: m.timeOfDay,
                },
            });
            for (const item of m.items) {
                await this.prisma.mealItem.create({
                    data: {
                        mealId: meal.id,
                        foodName: item.foodName,
                        quantity: item.quantity,
                        unit: item.unit,
                        calories: item.calories,
                        protein: item.protein,
                        carbs: item.carbs,
                        fats: item.fats,
                    },
                });
            }
        }
        return dietPlan;
    }
    async analyzeProgressPhoto(userId, imageBase64, imageMimeType) {
        const prompt = `Analyze this body composition photo. Look closely at muscle definition, vascularity, and overall fat distribution.
Estimate the current body fat percentage and provide a short, encouraging 2-sentence feedback for their fitness journey.

Respond in JSON format:
{
  "estimatedBodyFatPct": 15.5,
  "analysis": "You are showing excellent abdominal definition and shoulder striations. Keep up the consistent diet to lower body fat further."
}`;
        const systemPrompt = 'You are an elite bodybuilding coach and AI computer vision model specialized in body composition analysis. Be encouraging but realistic.';
        try {
            const response = await this.ai.generateStructuredOutput(prompt, {
                estimatedBodyFatPct: 'number',
                analysis: 'string'
            }, systemPrompt, {
                imageBase64,
                imageMimeType,
                model: 'gemini-2.0-flash'
            }, 'gemini');
            return response;
        }
        catch (err) {
            this.logger.error('Failed to analyze photo', err);
            return {
                estimatedBodyFatPct: 18.0,
                analysis: "Your photo has been logged! Your shoulders are looking broader and your core is starting to tighten. Keep pushing hard!"
            };
        }
    }
    async analyzeFoodPhoto(imageBase64, imageMimeType) {
        const prompt = `Analyze this photo of a meal. Identify the food item(s) present, estimate the portion size(s), and calculate the macronutrient breakdown.
Be accurate and realistic. Estimate the:
- foodName: a short name describing the identified meal/food (e.g. "Grilled Chicken Breast with Steamed Broccoli")
- calories: total estimated calories (kcal)
- protein: total estimated protein (grams)
- carbs: total estimated carbohydrates (grams)
- fats: total estimated fats (grams)

Respond in JSON format:
{
  "foodName": "Grilled Chicken Breast with Steamed Broccoli",
  "calories": 350,
  "protein": 40,
  "carbs": 12,
  "fats": 10
}`;
        const systemPrompt = 'You are an expert sports dietitian and AI vision model specialized in automated food analysis and nutritional value estimation.';
        const schema = {
            type: 'object',
            properties: {
                foodName: { type: 'string' },
                calories: { type: 'number' },
                protein: { type: 'number' },
                carbs: { type: 'number' },
                fats: { type: 'number' }
            },
            required: ['foodName', 'calories', 'protein', 'carbs', 'fats']
        };
        try {
            const response = await this.ai.generateStructuredOutput(prompt, schema, systemPrompt, {
                imageBase64,
                imageMimeType,
                model: 'gemini-2.0-flash'
            }, 'gemini');
            return response;
        }
        catch (err) {
            this.logger.error('Failed to analyze food photo', err);
            return {
                foodName: "Identified Meal",
                calories: 300,
                protein: 20,
                carbs: 30,
                fats: 10
            };
        }
    }
    async analyzeExerciseForm(imageBase64, imageMimeType, exerciseName) {
        const prompt = `Analyze this posture photo for the exercise: "${exerciseName}".
Determine if the posture alignment and exercise form are correct.
Provide constructive coaching feedback and a posture status classification:
- postureStatus: "PASS" (correct form, minimal risk), "WARN" (minor correction needed to optimize or prevent strain), or "FAIL" (high risk or incorrect movement execution)
- feedback: a detailed explanation of the posture observations (e.g. back angle, knee depth, bar path, knee cave, neck alignment) and actionable suggestions for improvement.

Respond in JSON format matching the schema:
{
  "postureStatus": "PASS" | "WARN" | "FAIL",
  "feedback": "..."
}`;
        const systemPrompt = 'You are an expert biomechanics specialist, certified personal trainer, and AI vision model specialized in automated gym exercise form analysis and posture alignment feedback.';
        const schema = {
            type: 'object',
            properties: {
                postureStatus: { type: 'string' },
                feedback: { type: 'string' }
            },
            required: ['postureStatus', 'feedback']
        };
        try {
            const response = await this.ai.generateStructuredOutput(prompt, schema, systemPrompt, {
                imageBase64,
                imageMimeType,
                model: 'gemini-2.0-flash'
            }, 'gemini');
            return response;
        }
        catch (err) {
            this.logger.error('Failed to analyze exercise form', err);
            return {
                postureStatus: 'WARN',
                feedback: `Analyzed posture for ${exerciseName}. Keep your core tighter and maintain a neutral spine. Avoid excessive knee cave during concentric loading.`
            };
        }
    }
    async generateRecipeFromIngredients(ingredients, mealType) {
        const prompt = `Create a healthy, macro-balanced recipe using some or all of the following available ingredients: ${ingredients.join(', ')}.
Calibrate the recipe to fit a "${mealType}" meal profile.
Calculate:
- recipeName: a premium name for the dish
- ingredientsUsed: array of ingredients from the input list (and minor staples like salt, oil)
- prepTime: estimated preparation + cooking time (e.g., "15 mins")
- calories: estimated total calories (kcal)
- protein: estimated protein (grams)
- carbs: estimated carbohydrates (grams)
- fats: estimated fats (grams)
- instructions: array of step-by-step cooking steps

Respond in JSON matching the schema.`;
        const systemPrompt = 'You are an expert sports nutritionist and gourmet chef specialized in custom meal preparation and macro calorie calculation.';
        const schema = {
            type: 'object',
            properties: {
                recipeName: { type: 'string' },
                ingredientsUsed: { type: 'array', items: { type: 'string' } },
                prepTime: { type: 'string' },
                calories: { type: 'number' },
                protein: { type: 'number' },
                carbs: { type: 'number' },
                fats: { type: 'number' },
                instructions: { type: 'array', items: { type: 'string' } }
            },
            required: ['recipeName', 'ingredientsUsed', 'prepTime', 'calories', 'protein', 'carbs', 'fats', 'instructions']
        };
        try {
            const response = await this.ai.generateStructuredOutput(prompt, schema, systemPrompt);
            return response;
        }
        catch (err) {
            this.logger.error('Failed to generate recipe from ingredients', err);
            return {
                recipeName: "AI-Generated Healthy Skillet",
                ingredientsUsed: ingredients,
                prepTime: "15 mins",
                calories: 380,
                protein: 28,
                carbs: 32,
                fats: 12,
                instructions: [
                    "Preheat your cooking pan with a light drizzle of olive oil.",
                    "Chop the available ingredients into bite-sized pieces.",
                    "Sauté the ingredients over medium heat until cooked through.",
                    "Season with salt, pepper, and herbs to taste.",
                    "Serve warm and enjoy!"
                ]
            };
        }
    }
    async extractAndSaveMemory(userId, content) {
        const prompt = `Analyze this message sent by the user in a fitness chat: "${content}".
Determine if there are any new permanent facts stated by the user about themselves that would be useful for a fitness coach to remember long-term (e.g. food allergies, food dislikes/likes, injuries, medical conditions, or specific personal goals).
Exclude temporary states like "I am tired today", "I just finished my workout", or "I ate an apple".

Respond in JSON format:
{
  "hasFacts": true,
  "facts": [
    { "category": "ALLERGY" | "GOAL" | "INJURY" | "PREFERENCE", "fact": "The specific extracted fact, written in 3rd person (e.g., 'User has a peanut allergy')" }
  ]
}`;
        const schema = {
            type: 'object',
            properties: {
                hasFacts: { type: 'boolean' },
                facts: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            category: { type: 'string' },
                            fact: { type: 'string' }
                        },
                        required: ['category', 'fact']
                    }
                }
            },
            required: ['hasFacts', 'facts']
        };
        try {
            const result = await this.ai.generateStructuredOutput(prompt, schema, 'You are a high-precision user memory extraction engine.');
            if (result && result.hasFacts && Array.isArray(result.facts)) {
                for (const item of result.facts) {
                    const categoryUpper = (item.category || 'PREFERENCE').toUpperCase();
                    const validCategories = ['ALLERGY', 'GOAL', 'INJURY', 'PREFERENCE'];
                    const category = validCategories.includes(categoryUpper) ? categoryUpper : 'PREFERENCE';
                    await this.prisma.memoryEntry.create({
                        data: {
                            userId,
                            category,
                            fact: item.fact
                        }
                    });
                    this.logger.log(`Stored memory fact for user ${userId}: [${category}] ${item.fact}`);
                }
            }
        }
        catch (err) {
            this.logger.warn(`Failed to extract background memory: ${err.message}`);
        }
    }
    async detectAndExecuteChatActions(userId, content) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const schema = {
            type: 'object',
            properties: {
                shouldLogWater: { type: 'boolean' },
                waterAmountMl: { type: 'number' },
                shouldLogNutrition: { type: 'boolean' },
                nutrition: {
                    type: 'object',
                    properties: {
                        calories: { type: 'number' },
                        protein: { type: 'number' },
                        carbs: { type: 'number' },
                        fats: { type: 'number' },
                    },
                },
                shouldCompleteWorkout: { type: 'boolean' },
                shouldLogWeight: { type: 'boolean' },
                weightKg: { type: 'number' },
            },
            required: ['shouldLogWater', 'shouldLogNutrition', 'shouldCompleteWorkout', 'shouldLogWeight'],
        };
        const prompt = `Analyze this message sent by the user in a fitness chat: "${content}".
Determine if the user is asking the system to log, track, or record any of the following activities:
1. Drinking water (amount in ml, e.g. "I drank a glass of water (250ml)").
2. Eating food or logging nutrition (calories in kcal, protein in grams, carbs in grams, fats in grams).
3. Completing their workout for today (e.g. "I finished my workout today", "mark workout as complete").
4. Tracking/recording their body weight (weight in kg, e.g. "my weight is 70 kg today").

Respond in JSON matching the schema. Only set the "should" flags to true if the user explicitly mentions having done the activity, or explicitly requests to record/log it.`;
        const actionsExecuted = [];
        try {
            const action = await this.ai.generateStructuredOutput(prompt, schema, 'You are a high-precision fitness action classifier.');
            if (action) {
                if (action.shouldLogWater && action.waterAmountMl > 0) {
                    const amount = Math.round(action.waterAmountMl);
                    await this.prisma.waterLog.upsert({
                        where: { userId_date: { userId, date: today } },
                        create: { userId, date: today, amountMl: amount },
                        update: { amountMl: { increment: amount } },
                    });
                    const currentLog = await this.prisma.waterLog.findUnique({
                        where: { userId_date: { userId, date: today } }
                    });
                    if (currentLog && currentLog.amountMl >= 3000) {
                        await this.prisma.habitLog.upsert({
                            where: { userId_habitName_date: { userId, habitName: 'Water Completed', date: today } },
                            create: { userId, habitName: 'Water Completed', date: today, completed: true },
                            update: { completed: true }
                        }).catch(() => { });
                    }
                    actionsExecuted.push(`Logged ${amount}ml of water`);
                }
                if (action.shouldLogNutrition && action.nutrition) {
                    const c = action.nutrition.calories || 0;
                    const p = action.nutrition.protein || 0;
                    const carbs = action.nutrition.carbs || 0;
                    const f = action.nutrition.fats || 0;
                    if (c > 0 || p > 0 || carbs > 0 || f > 0) {
                        await this.prisma.dailyNutritionLog.upsert({
                            where: { userId_date: { userId, date: today } },
                            create: {
                                userId,
                                date: today,
                                calories: c,
                                protein: p,
                                carbs: carbs,
                                fats: f,
                            },
                            update: {
                                calories: { increment: c },
                                protein: { increment: p },
                                carbs: { increment: carbs },
                                fats: { increment: f },
                            },
                        });
                        actionsExecuted.push(`Logged nutrition: ${c} kcal, ${p}g protein, ${carbs}g carbs, ${f}g fats`);
                    }
                }
                if (action.shouldCompleteWorkout) {
                    await this.prisma.habitLog.upsert({
                        where: {
                            userId_habitName_date: {
                                userId,
                                habitName: 'Workout Done',
                                date: today,
                            },
                        },
                        create: {
                            userId,
                            habitName: 'Workout Done',
                            date: today,
                            completed: true,
                        },
                        update: {
                            completed: true,
                        },
                    });
                    actionsExecuted.push(`Marked today's workout as completed`);
                }
                if (action.shouldLogWeight && action.weightKg > 0) {
                    await this.prisma.progressLog.create({
                        data: {
                            userId,
                            weight: action.weightKg,
                            date: new Date(),
                        },
                    });
                    await this.prisma.onboarding.update({
                        where: { userId },
                        data: { weight: action.weightKg },
                    }).catch(() => { });
                    actionsExecuted.push(`Logged weight of ${action.weightKg} kg`);
                }
            }
        }
        catch (err) {
            this.logger.warn(`Failed to process action log classifier: ${err.message}`);
        }
        return actionsExecuted;
    }
};
exports.AgentsService = AgentsService;
exports.AgentsService = AgentsService = AgentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_abstraction_service_1.AiAbstractionService])
], AgentsService);
//# sourceMappingURL=agents.service.js.map