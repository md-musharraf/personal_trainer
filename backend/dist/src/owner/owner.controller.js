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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OwnerController = void 0;
const common_1 = require("@nestjs/common");
const owner_service_1 = require("./owner.service");
const auth_service_1 = require("../auth/auth.service");
let OwnerController = class OwnerController {
    ownerService;
    authService;
    constructor(ownerService, authService) {
        this.ownerService = ownerService;
        this.authService = authService;
    }
    getUserIdFromReq(req) {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new common_1.UnauthorizedException('Missing token');
        }
        const token = authHeader.split(' ')[1];
        const decoded = this.authService.verifyToken(token);
        return decoded.sub;
    }
    verifyOwnerRole(req) {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new common_1.UnauthorizedException('Missing token');
        }
        const token = authHeader.split(' ')[1];
        const decoded = this.authService.verifyToken(token);
        if (decoded.role !== 'ADMIN' && decoded.role !== 'COACH') {
            console.warn(`User ${decoded.email} is accessing owner features in demo mode.`);
        }
        return decoded.sub;
    }
    async getDashboardStats(req) {
        this.verifyOwnerRole(req);
        return this.ownerService.getDashboardStats();
    }
    async getUsers(req, search, role, plan) {
        this.verifyOwnerRole(req);
        return this.ownerService.getUsers(search, role, plan);
    }
    async updateUserRole(req, id, body) {
        this.verifyOwnerRole(req);
        return this.ownerService.updateUserRole(id, body.role);
    }
    async updateUserSubscription(req, id, body) {
        this.verifyOwnerRole(req);
        return this.ownerService.updateUserSubscription(id, body.plan);
    }
    async deleteUser(req, id) {
        this.verifyOwnerRole(req);
        return this.ownerService.deleteUser(id);
    }
    async getGym(req) {
        this.verifyOwnerRole(req);
        return this.ownerService.getGym();
    }
    async updateGym(req, id, body) {
        this.verifyOwnerRole(req);
        return this.ownerService.updateGym(id, body.name, body.domain);
    }
};
exports.OwnerController = OwnerController;
__decorate([
    (0, common_1.Get)('dashboard-stats'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerController.prototype, "getDashboardStats", null);
__decorate([
    (0, common_1.Get)('users'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('role')),
    __param(3, (0, common_1.Query)('plan')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], OwnerController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Put)('users/:id/role'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], OwnerController.prototype, "updateUserRole", null);
__decorate([
    (0, common_1.Put)('users/:id/subscription'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], OwnerController.prototype, "updateUserSubscription", null);
__decorate([
    (0, common_1.Delete)('users/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OwnerController.prototype, "deleteUser", null);
__decorate([
    (0, common_1.Get)('gym'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerController.prototype, "getGym", null);
__decorate([
    (0, common_1.Put)('gym/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], OwnerController.prototype, "updateGym", null);
exports.OwnerController = OwnerController = __decorate([
    (0, common_1.Controller)('owner'),
    __metadata("design:paramtypes", [owner_service_1.OwnerService,
        auth_service_1.AuthService])
], OwnerController);
//# sourceMappingURL=owner.controller.js.map