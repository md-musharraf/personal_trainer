import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
export declare class AuthService {
    private readonly prisma;
    private readonly configService;
    private readonly jwtSecret;
    private readonly googleClientId;
    private googleClient;
    constructor(prisma: PrismaService, configService: ConfigService);
    register(email: string, pass: string, role?: string): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
    }>;
    login(email: string, pass: string): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
    }>;
    loginWithGoogle(token: string): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
    }>;
    verifyToken(token: string): any;
    private generateToken;
}
