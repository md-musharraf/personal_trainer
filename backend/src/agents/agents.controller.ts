import { Controller, Get, Post, Body, Param, Req, UnauthorizedException } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiAbstractionService } from '../ai/ai-abstraction.service';
import { AuthService } from '../auth/auth.service';

@Controller('agents')
export class AgentsController {
  constructor(
    private readonly agentsService: AgentsService,
    private readonly prisma: PrismaService,
    private readonly aiService: AiAbstractionService,
    private readonly authService: AuthService,
  ) {}

  private getUserIdFromReq(req: any): string {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing token');
    }
    const token = authHeader.split(' ')[1];
    const decoded = this.authService.verifyToken(token);
    return decoded.sub;
  }

  // --- Onboarding / Calibration ---

  @Get('onboarding')
  async getOnboarding(@Req() req: any) {
    const userId = this.getUserIdFromReq(req);
    const onboarding = await this.prisma.onboarding.findUnique({ where: { userId } });
    const profile = await this.prisma.userProfile.findUnique({ where: { userId } });
    return { onboarding, profile };
  }

  @Post('calibrate')
  async calibrate(@Req() req: any, @Body() body: any) {
    const userId = this.getUserIdFromReq(req);
    
    // Create/update User Profile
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

    // Calibrate Profile onboarding metrics via agent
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

  // --- Workouts ---

  @Get('workout/active')
  async getActiveWorkout(@Req() req: any) {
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

  @Post('workout/generate')
  async generateWorkout(@Req() req: any) {
    const userId = this.getUserIdFromReq(req);
    await this.agentsService.generateWorkoutPlan(userId);
    return this.getActiveWorkout(req);
  }

  @Post('workout/complete')
  async completeWorkout(@Req() req: any) {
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

  // --- Diets & Nutrition ---

  @Get('diet/active')
  async getActiveDiet(@Req() req: any) {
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

  @Post('diet/generate')
  async generateDiet(@Req() req: any) {
    const userId = this.getUserIdFromReq(req);
    await this.agentsService.generateDietPlan(userId);
    return this.getActiveDiet(req);
  }

  @Post('diet/meal')
  async addMealItem(@Req() req: any, @Body() body: any) {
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

  @Get('diet/logs')
  async getDailyNutritionLogs(@Req() req: any) {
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

  @Post('diet/log-meal')
  async logDailyMeal(@Req() req: any, @Body() body: any) {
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

  @Get('diet/water')
  async getWater(@Req() req: any) {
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

  @Post('diet/water')
  async logWater(@Req() req: any, @Body() body: any) {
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

  // --- Habits Tracker ---

  private async getHabitStreak(userId: string, habitName: string): Promise<number> {
    let streak = 0;
    const checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);
    
    // Safety break counter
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
      } else {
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

  @Get('habits')
  async getHabits(@Req() req: any) {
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
    
    const habits: any[] = [];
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

  @Post('habits/toggle')
  async toggleHabit(@Req() req: any, @Body() body: any) {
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

  // --- Progress Tracker ---

  @Get('progress')
  async getProgress(@Req() req: any) {
    const userId = this.getUserIdFromReq(req);
    return this.prisma.progressLog.findMany({
      where: { userId },
      orderBy: { date: 'asc' }
    });
  }

  @Post('progress')
  async logProgress(@Req() req: any, @Body() body: any) {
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

  @Post('progress/check-in')
  async processCheckin(@Req() req: any, @Body() body: any) {
    const userId = this.getUserIdFromReq(req);
    return this.agentsService.processWeeklyCheckin(userId, {
      weight: body.weight ? parseFloat(body.weight) : undefined,
      energy: parseInt(body.energy),
      sleep: parseInt(body.sleep),
      soreness: body.soreness,
    });
  }

  @Post('progress/photo')
  async uploadProgressPhoto(@Req() req: any, @Body() body: any) {
    const userId = this.getUserIdFromReq(req);
    const { imageBase64, imageMimeType } = body;
    
    // Store image base64 in progress log (for demo purposes)
    await this.prisma.progressLog.create({
      data: {
        userId,
        photoR2Key: imageBase64, // Just store base64 inline for now
        date: new Date()
      }
    });

    const analysis = await this.agentsService.analyzeProgressPhoto(userId, imageBase64, imageMimeType || 'image/jpeg');
    return analysis;
  }

  @Post('diet/photo')
  async uploadDietPhoto(@Req() req: any, @Body() body: any) {
    this.getUserIdFromReq(req);
    const { imageBase64, imageMimeType } = body;
    const analysis = await this.agentsService.analyzeFoodPhoto(imageBase64, imageMimeType || 'image/jpeg');
    return analysis;
  }

  @Post('workout/form-check')
  async checkExerciseForm(@Req() req: any, @Body() body: any) {
    this.getUserIdFromReq(req);
    const { imageBase64, imageMimeType, exerciseName } = body;
    return this.agentsService.analyzeExerciseForm(imageBase64, imageMimeType || 'image/jpeg', exerciseName);
  }

  @Post('diet/recipe')
  async generateRecipe(@Req() req: any, @Body() body: any) {
    this.getUserIdFromReq(req);
    const { ingredients, mealType } = body;
    return this.agentsService.generateRecipeFromIngredients(ingredients, mealType);
  }

  // --- Chat Sessions ---

  @Get('chat/sessions')
  async getChatSessions(@Req() req: any) {
    const userId = this.getUserIdFromReq(req);
    return this.prisma.chatSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  @Post('chat/sessions')
  async createChatSession(@Req() req: any, @Body() body: any) {
    const userId = this.getUserIdFromReq(req);
    return this.prisma.chatSession.create({
      data: {
        userId,
        title: body.title || 'New Chat'
      }
    });
  }

  @Get('chat/sessions/:sessionId/messages')
  async getChatMessages(@Req() req: any, @Param('sessionId') sessionId: string) {
    this.getUserIdFromReq(req);
    return this.prisma.chatMessage.findMany({
      where: { chatSessionId: sessionId },
      orderBy: { createdAt: 'asc' }
    });
  }

  @Post('chat/sessions/:sessionId/messages')
  async sendChatMessage(@Req() req: any, @Param('sessionId') sessionId: string, @Body() body: any) {
    const userId = this.getUserIdFromReq(req);
    
    // 1. Detect and execute logging actions first
    const executedActions = await this.agentsService.detectAndExecuteChatActions(userId, body.content);

    // Save user message in DB
    const userMsg = await this.prisma.chatMessage.create({
      data: {
        chatSessionId: sessionId,
        sender: 'USER',
        content: body.content,
      }
    });

    // Extract and save memories in background (non-blocking)
    this.agentsService.extractAndSaveMemory(userId, body.content).catch(e => 
      console.error('Failed to run background memory extraction:', e)
    );
    
    // 2. Fetch all required user details & logs for context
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
    
    // 3. Compile enriched System Prompt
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
    } else {
      systemPrompt += `\nUser has not completed calibration onboarding yet. Advise them to fill out the onboarding wizard.`;
    }

    // Add Today's Logs Context
    systemPrompt += `\n\nToday's Consumed Nutrition & Water Intake (from DB):
- Calories eaten today: ${nutritionLog?.calories || 0} kcal (Target: ${onboarding?.targetCalories || 2000} kcal)
- Protein eaten today: ${nutritionLog?.protein || 0}g (Target: ${onboarding?.targetProtein || 130}g)
- Carbs eaten today: ${nutritionLog?.carbs || 0}g (Target: ${onboarding?.targetCarbs || 220}g)
- Fats eaten today: ${nutritionLog?.fats || 0}g (Target: ${onboarding?.targetFats || 65}g)
- Water drunk today: ${waterLog?.amountMl || 0} ml (Target: ${onboarding?.waterTarget || 3000} ml)`;

    // Add Active Workout Plan overview
    if (activeWorkout) {
      systemPrompt += `\n\nActive Workout Plan: "${activeWorkout.title}" (${activeWorkout.description || 'No description'})
Days:`;
      activeWorkout.days.forEach(d => {
        const exercisesStr = d.exercises.map(e => `${e.name} (${e.sets}x${e.reps})`).join(', ');
        systemPrompt += `\n- ${d.dayName}: ${exercisesStr}`;
      });
    }

    // Add Active Diet Plan overview
    if (activeDiet) {
      systemPrompt += `\n\nActive Diet Plan: "${activeDiet.title}" (${activeDiet.description || 'No description'})
Meals:`;
      activeDiet.meals.forEach(m => {
        const itemsStr = m.items.map(i => `${i.foodName} (${i.quantity}${i.unit}, ${i.calories}kcal, ${i.protein}g P)`).join(', ');
        systemPrompt += `\n- ${m.name} (${m.timeOfDay || 'No set time'}): ${itemsStr}`;
      });
    }

    // Add memories context
    if (memories && memories.length > 0) {
      const memoryFacts = memories.map(m => `- [${m.category}] ${m.fact}`).join('\n');
      systemPrompt += `\n\nLong-term Memories to Recall:\n${memoryFacts}`;
    }

    // Add executed actions feedback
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
}
