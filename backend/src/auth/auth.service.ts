import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class AuthService {
  private readonly jwtSecret: string;
  private readonly googleClientId: string | undefined;
  private googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.jwtSecret = this.configService.get<string>('JWT_SECRET') || 'aura-secret-key-2026';
    this.googleClientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    if (this.googleClientId) {
      this.googleClient = new OAuth2Client(this.googleClientId);
    }
  }

  async register(email: string, pass: string, role = 'USER') {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(pass, 10);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        role: role as any,
      },
    });

    const token = this.generateToken(user.id, user.email, user.role);
    return { token, user: { id: user.id, email: user.email, role: user.role } };
  }

  async login(email: string, pass: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.passwordHash) {
      throw new UnauthorizedException('This email is associated with a Google login. Please log in with Google.');
    }

    const match = await bcrypt.compare(pass, user.passwordHash);
    if (!match) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateToken(user.id, user.email, user.role);
    return { token, user: { id: user.id, email: user.email, role: user.role } };
  }

  async loginWithGoogle(token: string) {
    let email: string;
    let name: string = '';

    if (this.googleClientId && this.googleClient) {
      try {
        const ticket = await this.googleClient.verifyIdToken({
          idToken: token,
          audience: this.googleClientId,
        });
        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
          throw new UnauthorizedException('Invalid Google token payload');
        }
        email = payload.email;
        name = payload.name || '';
      } catch (error) {
        throw new UnauthorizedException('Invalid Google OAuth token');
      }
    } else {
      console.warn('GOOGLE_CLIENT_ID is not configured. Running in simulated Google login mode.');
      // Extract details if it looks like a JWT, otherwise simulate
      try {
        const decoded: any = jwt.decode(token);
        if (decoded && decoded.email) {
          email = decoded.email;
          name = decoded.name || '';
        } else {
          email = token.includes('@') ? token : `simulated-google-user@gmail.com`;
          name = 'Simulated User';
        }
      } catch {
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

      // Try creating user profile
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
      } catch (e) {
        console.error('Failed to create UserProfile for Google user', e);
      }
    }

    const authToken = this.generateToken(user.id, user.email, user.role);
    return { token: authToken, user: { id: user.id, email: user.email, role: user.role } };
  }

  verifyToken(token: string): any {
    try {
      return jwt.verify(token, this.jwtSecret);
    } catch (e) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private generateToken(userId: string, email: string, role: string): string {
    return jwt.sign({ sub: userId, email, role }, this.jwtSecret, { expiresIn: '7d' });
  }
}
