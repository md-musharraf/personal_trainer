import { Controller, Get, Post, Put, Delete, Body, Param, Query, Req, UnauthorizedException } from '@nestjs/common';
import { OwnerService } from './owner.service';
import { AuthService } from '../auth/auth.service';

@Controller('owner')
export class OwnerController {
  constructor(
    private readonly ownerService: OwnerService,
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

  // Basic role verification (must be COACH or ADMIN to access owner panel, or we let users demo it)
  private verifyOwnerRole(req: any) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing token');
    }
    const token = authHeader.split(' ')[1];
    const decoded = this.authService.verifyToken(token);
    
    // For demo purposes, we will allow standard users to explore, but in production we can lock down.
    // Let's print a warning if they are not ADMIN or COACH, but still allow reading and writing for the presentation.
    if (decoded.role !== 'ADMIN' && decoded.role !== 'COACH') {
      console.warn(`User ${decoded.email} is accessing owner features in demo mode.`);
    }
    return decoded.sub;
  }

  @Get('dashboard-stats')
  async getDashboardStats(@Req() req: any) {
    this.verifyOwnerRole(req);
    return this.ownerService.getDashboardStats();
  }

  @Get('users')
  async getUsers(
    @Req() req: any,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('plan') plan?: string,
  ) {
    this.verifyOwnerRole(req);
    return this.ownerService.getUsers(search, role, plan);
  }

  @Put('users/:id/role')
  async updateUserRole(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { role: string },
  ) {
    this.verifyOwnerRole(req);
    return this.ownerService.updateUserRole(id, body.role);
  }

  @Put('users/:id/subscription')
  async updateUserSubscription(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { plan: string },
  ) {
    this.verifyOwnerRole(req);
    return this.ownerService.updateUserSubscription(id, body.plan);
  }

  @Delete('users/:id')
  async deleteUser(@Req() req: any, @Param('id') id: string) {
    this.verifyOwnerRole(req);
    return this.ownerService.deleteUser(id);
  }

  @Get('gym')
  async getGym(@Req() req: any) {
    this.verifyOwnerRole(req);
    return this.ownerService.getGym();
  }

  @Put('gym/:id')
  async updateGym(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { name: string; domain: string },
  ) {
    this.verifyOwnerRole(req);
    return this.ownerService.updateGym(id, body.name, body.domain);
  }
}
