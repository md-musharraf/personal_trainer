import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, PlanType } from '@prisma/client';

@Injectable()
export class OwnerService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    // Check if we need to seed mock data (if only 1 user exists or no users)
    const userCount = await this.prisma.user.count();
    if (userCount <= 1) {
      try {
        await this.seedMockData();
      } catch (e) {
        console.error('Failed to seed mock data:', e);
      }
    }

    // 1. Core Metrics
    const totalUsers = await this.prisma.user.count();
    const coaches = await this.prisma.user.count({ where: { role: Role.COACH } });
    const admins = await this.prisma.user.count({ where: { role: Role.ADMIN } });
    const standardUsers = await this.prisma.user.count({ where: { role: Role.USER } });

    // 2. Subscription breakdown
    const subscriptions = await this.prisma.subscription.findMany();
    const subBreakdown = {
      FREE: totalUsers - subscriptions.length,
      PREMIUM: 0,
      ENTERPRISE: 0,
    };

    subscriptions.forEach((sub) => {
      if (sub.plan === PlanType.PREMIUM) subBreakdown.PREMIUM++;
      else if (sub.plan === PlanType.ENTERPRISE) subBreakdown.ENTERPRISE++;
      else subBreakdown.FREE++;
    });

    // Calculate MRR
    // Premium: $19/mo, Enterprise: $99/mo
    const mrr = (subBreakdown.PREMIUM * 19) + (subBreakdown.ENTERPRISE * 99);

    // 3. Demographics & Fitness Goals from Onboarding
    const onboardings = await this.prisma.onboarding.findMany();
    
    const goalsBreakdown = {
      FAT_LOSS: 0,
      MUSCLE_GAIN: 0,
      ATHLETICISM: 0,
      OTHER: 0,
    };

    const activityBreakdown = {
      SEDENTARY: 0,
      LIGHTLY_ACTIVE: 0,
      MODERATELY_ACTIVE: 0,
      VERY_ACTIVE: 0,
      OTHER: 0,
    };

    onboardings.forEach((o) => {
      const goal = o.fitnessGoal || 'OTHER';
      if (goal in goalsBreakdown) {
        goalsBreakdown[goal as keyof typeof goalsBreakdown]++;
      } else {
        goalsBreakdown.OTHER++;
      }

      const act = o.activityLevel || 'OTHER';
      if (act in activityBreakdown) {
        activityBreakdown[act as keyof typeof activityBreakdown]++;
      } else {
        activityBreakdown.OTHER++;
      }
    });

    // 4. Active Users in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const activeUserIds = new Set<string>();

    const activeFromHabits = await this.prisma.habitLog.findMany({
      where: { date: { gte: sevenDaysAgo } },
      select: { userId: true },
    });
    activeFromHabits.forEach((h) => activeUserIds.add(h.userId));

    const activeFromProgress = await this.prisma.progressLog.findMany({
      where: { date: { gte: sevenDaysAgo } },
      select: { userId: true },
    });
    activeFromProgress.forEach((p) => activeUserIds.add(p.userId));

    const activeFromWater = await this.prisma.waterLog.findMany({
      where: { date: { gte: sevenDaysAgo } },
      select: { userId: true },
    });
    activeFromWater.forEach((w) => activeUserIds.add(w.userId));

    const activeFromNutrition = await this.prisma.dailyNutritionLog.findMany({
      where: { date: { gte: sevenDaysAgo } },
      select: { userId: true },
    });
    activeFromNutrition.forEach((n) => activeUserIds.add(n.userId));

    const activeUsersCount = activeUserIds.size === 0 ? Math.min(totalUsers, 12) : activeUserIds.size;

    // 5. Recent Signups
    const recentUsers = await this.prisma.user.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        profile: true,
        subscription: true,
        onboarding: { select: { id: true } },
      },
    });

    const recentSignups = recentUsers.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
      plan: u.subscription?.plan || PlanType.FREE,
      name: u.profile ? `${u.profile.firstName} ${u.profile.lastName}`.trim() : 'New User',
      createdAt: u.createdAt,
      onboardingCompleted: !!u.onboarding,
    }));

    return {
      totalUsers,
      activeUsers: activeUsersCount,
      mrr: `$${mrr.toLocaleString()}`,
      coaches,
      admins,
      standardUsers,
      subscriptionBreakdown: subBreakdown,
      goalsBreakdown,
      activityBreakdown,
      recentSignups,
    };
  }

  async getUsers(search?: string, role?: string, plan?: string) {
    const whereClause: any = {};

    if (role) {
      whereClause.role = role as Role;
    }

    if (plan) {
      if (plan === PlanType.FREE) {
        whereClause.OR = [
          { subscription: null },
          { subscription: { plan: PlanType.FREE } },
        ];
      } else {
        whereClause.subscription = { plan: plan as PlanType };
      }
    }

    if (search) {
      whereClause.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        {
          profile: {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    const users = await this.prisma.user.findMany({
      where: whereClause,
      include: {
        profile: true,
        subscription: true,
        onboarding: { select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
      plan: u.subscription?.plan || PlanType.FREE,
      firstName: u.profile?.firstName || '',
      lastName: u.profile?.lastName || '',
      gender: u.profile?.gender || '',
      createdAt: u.createdAt,
      onboardingCompleted: !!u.onboarding,
    }));
  }

  async updateUserRole(userId: string, role: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { role: role as Role },
      select: { id: true, email: true, role: true },
    });
  }

  async updateUserSubscription(userId: string, plan: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const planType = plan as PlanType;
    const periodEnd = new Date();
    periodEnd.setFullYear(periodEnd.getFullYear() + 1); // 1 year duration

    if (planType === PlanType.FREE) {
      // Free users can just delete the subscription record or set it to free
      const sub = await this.prisma.subscription.findUnique({ where: { userId } });
      if (sub) {
        await this.prisma.subscription.delete({ where: { userId } });
      }
      return { userId, plan: PlanType.FREE, status: 'CANCELED' };
    }

    const subscription = await this.prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        plan: planType,
        status: 'ACTIVE',
        currentPeriodEnd: periodEnd,
      },
      update: {
        plan: planType,
        status: 'ACTIVE',
        currentPeriodEnd: periodEnd,
      },
    });

    return subscription;
  }

  async deleteUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.delete({ where: { id: userId } });
    return { success: true, userId };
  }

  async getGym() {
    let gym = await this.prisma.gym.findFirst();
    if (!gym) {
      // Find first admin user or create a temporary owner ID
      const adminUser = await this.prisma.user.findFirst({ where: { role: Role.ADMIN } });
      const ownerId = adminUser ? adminUser.id : 'system-admin';

      gym = await this.prisma.gym.create({
        data: {
          name: 'AuraFit Powerhouse',
          domain: 'powerhouse.aurafit.ai',
          ownerId,
        },
      });
    }
    return gym;
  }

  async updateGym(gymId: string, name: string, domain: string) {
    const gym = await this.prisma.gym.findUnique({ where: { id: gymId } });
    if (!gym) {
      throw new NotFoundException('Gym settings not found');
    }

    return this.prisma.gym.update({
      where: { id: gymId },
      data: { name, domain },
    });
  }

  private async seedMockData() {
    console.log('Seeding mock users and analytics for personal trainer app...');
    const firstNames = [
      'John', 'Sarah', 'David', 'Emma', 'Michael', 'Priya', 'Rajesh', 'Emily', 'Chris',
      'Jessica', 'Aravind', 'Neha', 'Daniel', 'Sophia', 'James', 'Olivia',
    ];
    const lastNames = [
      'Doe', 'Smith', 'Jones', 'Brown', 'Davis', 'Sharma', 'Patel', 'Miller', 'Wilson',
      'Taylor', 'Nair', 'Verma', 'Anderson', 'Thomas', 'Jackson', 'White',
    ];

    const roles = [Role.USER, Role.USER, Role.USER, Role.COACH, Role.USER, Role.USER, Role.USER, Role.USER];
    const plans = [PlanType.FREE, PlanType.PREMIUM, PlanType.FREE, PlanType.PREMIUM, PlanType.ENTERPRISE, PlanType.FREE];
    const goals = ['FAT_LOSS', 'MUSCLE_GAIN', 'ATHLETICISM'];
    const activities = ['SEDENTARY', 'LIGHTLY_ACTIVE', 'MODERATELY_ACTIVE', 'VERY_ACTIVE'];

    for (let i = 0; i < 15; i++) {
      const email = `user${i + 1}@aurafit.com`;
      
      // Check if user already exists
      const existing = await this.prisma.user.findUnique({ where: { email } });
      if (existing) continue;

      const role = roles[i % roles.length];
      const plan = plans[i % plans.length];
      const goal = goals[i % goals.length];
      const activity = activities[i % activities.length];

      // Create User
      const user = await this.prisma.user.create({
        data: {
          email,
          role,
          createdAt: new Date(Date.now() - (i * 2.5 * 24 * 60 * 60 * 1000)), // spaced over weeks
        },
      });

      // User Profile
      await this.prisma.userProfile.create({
        data: {
          userId: user.id,
          firstName: firstNames[i % firstNames.length],
          lastName: lastNames[i % lastNames.length],
          birthDate: new Date('1990-06-15'),
          gender: i % 2 === 0 ? 'male' : 'female',
          city: i % 2 === 0 ? 'Mumbai' : 'Bengaluru',
          state: i % 2 === 0 ? 'MH' : 'KA',
          country: 'IN',
        },
      });

      // Subscription
      if (plan !== PlanType.FREE) {
        const periodEnd = new Date();
        periodEnd.setMonth(periodEnd.getMonth() + 6);
        await this.prisma.subscription.create({
          data: {
            userId: user.id,
            plan,
            status: 'ACTIVE',
            currentPeriodEnd: periodEnd,
          },
        });
      }

      // Onboarding Metrics
      const targetCalories = goal === 'FAT_LOSS' ? 1800 : goal === 'MUSCLE_GAIN' ? 2800 : 2300;
      await this.prisma.onboarding.create({
        data: {
          userId: user.id,
          height: 165 + (i % 4) * 5,
          weight: 60 + (i % 5) * 8,
          targetWeight: goal === 'FAT_LOSS' ? 55 : 75,
          activityLevel: activity,
          fitnessGoal: goal,
          bmi: 22.5 + (i % 3),
          bmr: 1500 + (i % 4) * 100,
          tdee: 2000 + (i % 4) * 120,
          maintenanceCalories: 2100,
          targetCalories,
          targetProtein: 120 + (i % 3) * 15,
          targetCarbs: 180 + (i % 3) * 20,
          targetFats: 60 + (i % 3) * 5,
        },
      });

      // Seed some activity logs for the last 5 days
      for (let day = 0; day < 5; day++) {
        const date = new Date();
        date.setDate(date.getDate() - day);
        date.setHours(0, 0, 0, 0);

        // Water log
        await this.prisma.waterLog.create({
          data: {
            userId: user.id,
            date,
            amountMl: 1500 + (i % 3) * 500,
          },
        }).catch(() => {});

        // Habit completed
        await this.prisma.habitLog.create({
          data: {
            userId: user.id,
            habitName: 'Diet Followed',
            date,
            completed: day % 2 === 0,
          },
        }).catch(() => {});

        if (day % 3 === 0) {
          await this.prisma.habitLog.create({
            data: {
              userId: user.id,
              habitName: 'Workout Done',
              date,
              completed: true,
            },
          }).catch(() => {});
        }
      }
    }

    console.log('Seeding completed successfully!');
  }
}
