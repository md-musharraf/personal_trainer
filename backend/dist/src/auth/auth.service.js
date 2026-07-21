"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
const jwt = __importStar(require("jsonwebtoken"));
const config_1 = require("@nestjs/config");
const google_auth_library_1 = require("google-auth-library");
let AuthService = class AuthService {
    prisma;
    configService;
    jwtSecret;
    googleClientId;
    googleClient;
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
        this.jwtSecret = this.configService.get('JWT_SECRET') || 'aura-secret-key-2026';
        this.googleClientId = this.configService.get('GOOGLE_CLIENT_ID');
        if (this.googleClientId) {
            this.googleClient = new google_auth_library_1.OAuth2Client(this.googleClientId);
        }
    }
    async register(email, pass, role = 'USER') {
        const existing = await this.prisma.user.findUnique({ where: { email } });
        if (existing) {
            throw new common_1.ConflictException('Email already registered');
        }
        const passwordHash = await bcrypt.hash(pass, 10);
        const user = await this.prisma.user.create({
            data: {
                email,
                passwordHash,
                role: role,
            },
        });
        const token = this.generateToken(user.id, user.email, user.role);
        return { token, user: { id: user.id, email: user.email, role: user.role } };
    }
    async login(email, pass) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.passwordHash) {
            throw new common_1.UnauthorizedException('This email is associated with a Google login. Please log in with Google.');
        }
        const match = await bcrypt.compare(pass, user.passwordHash);
        if (!match) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const token = this.generateToken(user.id, user.email, user.role);
        return { token, user: { id: user.id, email: user.email, role: user.role } };
    }
    async loginWithGoogle(token) {
        let email;
        let name = '';
        if (this.googleClientId && this.googleClient) {
            try {
                const ticket = await this.googleClient.verifyIdToken({
                    idToken: token,
                    audience: this.googleClientId,
                });
                const payload = ticket.getPayload();
                if (!payload || !payload.email) {
                    throw new common_1.UnauthorizedException('Invalid Google token payload');
                }
                email = payload.email;
                name = payload.name || '';
            }
            catch (error) {
                throw new common_1.UnauthorizedException('Invalid Google OAuth token');
            }
        }
        else {
            console.warn('GOOGLE_CLIENT_ID is not configured. Running in simulated Google login mode.');
            try {
                const decoded = jwt.decode(token);
                if (decoded && decoded.email) {
                    email = decoded.email;
                    name = decoded.name || '';
                }
                else {
                    email = token.includes('@') ? token : `simulated-google-user@gmail.com`;
                    name = 'Simulated User';
                }
            }
            catch {
                email = 'simulated-google-user@gmail.com';
                name = 'Simulated User';
            }
        }
        let user = await this.prisma.user.findUnique({ where: { email } });
        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    email,
                    role: 'USER',
                },
            });
            try {
                const spaceIndex = name.indexOf(' ');
                const firstName = spaceIndex !== -1 ? name.substring(0, spaceIndex) : (name || 'Google');
                const lastName = spaceIndex !== -1 ? name.substring(spaceIndex + 1) : 'User';
                await this.prisma.userProfile.create({
                    data: {
                        userId: user.id,
                        firstName,
                        lastName,
                        birthDate: new Date('1990-01-01'),
                        gender: 'male',
                    }
                });
            }
            catch (e) {
                console.error('Failed to create UserProfile for Google user', e);
            }
        }
        const authToken = this.generateToken(user.id, user.email, user.role);
        return { token: authToken, user: { id: user.id, email: user.email, role: user.role } };
    }
    verifyToken(token) {
        try {
            return jwt.verify(token, this.jwtSecret);
        }
        catch (e) {
            throw new common_1.UnauthorizedException('Invalid or expired token');
        }
    }
    generateToken(userId, email, role) {
        return jwt.sign({ sub: userId, email, role }, this.jwtSecret, { expiresIn: '7d' });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map