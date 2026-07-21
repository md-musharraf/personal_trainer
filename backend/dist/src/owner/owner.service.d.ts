import { PrismaService } from '../prisma/prisma.service';
export declare class OwnerService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getDashboardStats(): Promise<{
        totalUsers: number;
        activeUsers: number;
        mrr: string;
        coaches: number;
        admins: number;
        standardUsers: number;
        subscriptionBreakdown: {
            FREE: number;
            PREMIUM: number;
            ENTERPRISE: number;
        };
        goalsBreakdown: {
            FAT_LOSS: number;
            MUSCLE_GAIN: number;
            ATHLETICISM: number;
            OTHER: number;
        };
        activityBreakdown: {
            SEDENTARY: number;
            LIGHTLY_ACTIVE: number;
            MODERATELY_ACTIVE: number;
            VERY_ACTIVE: number;
            OTHER: number;
        };
        recentSignups: {
            id: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
            plan: import("@prisma/client").$Enums.PlanType;
            name: string;
            createdAt: Date;
            onboardingCompleted: boolean;
        }[];
    }>;
    getUsers(search?: string, role?: string, plan?: string): Promise<{
        id: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        plan: import("@prisma/client").$Enums.PlanType;
        firstName: string;
        lastName: string;
        gender: string;
        createdAt: Date;
        onboardingCompleted: boolean;
    }[]>;
    updateUserRole(userId: string, role: string): Promise<{
        id: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
    }>;
    updateUserSubscription(userId: string, plan: string): Promise<{
        id: string;
        userId: string;
        stripeCustomerId: string | null;
        razorpayCustomerId: string | null;
        subscriptionId: string | null;
        status: string;
        plan: import("@prisma/client").$Enums.PlanType;
        currentPeriodEnd: Date;
    } | {
        userId: string;
        plan: "FREE";
        status: string;
    }>;
    deleteUser(userId: string): Promise<{
        success: boolean;
        userId: string;
    }>;
    getGym(): Promise<{
        id: string;
        domain: string;
        createdAt: Date;
        name: string;
        ownerId: string;
    }>;
    updateGym(gymId: string, name: string, domain: string): Promise<{
        id: string;
        domain: string;
        createdAt: Date;
        name: string;
        ownerId: string;
    }>;
    private seedMockData;
}
