import { OwnerService } from './owner.service';
import { AuthService } from '../auth/auth.service';
export declare class OwnerController {
    private readonly ownerService;
    private readonly authService;
    constructor(ownerService: OwnerService, authService: AuthService);
    private getUserIdFromReq;
    private verifyOwnerRole;
    getDashboardStats(req: any): Promise<{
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
    getUsers(req: any, search?: string, role?: string, plan?: string): Promise<{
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
    updateUserRole(req: any, id: string, body: {
        role: string;
    }): Promise<{
        id: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
    }>;
    updateUserSubscription(req: any, id: string, body: {
        plan: string;
    }): Promise<{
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
    deleteUser(req: any, id: string): Promise<{
        success: boolean;
        userId: string;
    }>;
    getGym(req: any): Promise<{
        id: string;
        domain: string;
        createdAt: Date;
        name: string;
        ownerId: string;
    }>;
    updateGym(req: any, id: string, body: {
        name: string;
        domain: string;
    }): Promise<{
        id: string;
        domain: string;
        createdAt: Date;
        name: string;
        ownerId: string;
    }>;
}
