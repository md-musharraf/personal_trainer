import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';

function getDirectDatabaseUrl(connectionString?: string): string {
  if (connectionString && connectionString.startsWith('prisma+postgres://')) {
    try {
      const urlObj = new URL(connectionString);
      const apiKey = urlObj.searchParams.get('api_key');
      if (apiKey) {
        const decoded = Buffer.from(apiKey, 'base64').toString('utf-8');
        const config = JSON.parse(decoded);
        if (config.databaseUrl) {
          return config.databaseUrl;
        }
      }
    } catch (e) {
      console.error('Failed to parse prisma+postgres DATABASE_URL', e);
    }
  }
  return connectionString || '';
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly configService: ConfigService) {
    const rawConnectionString = configService.get<string>('DATABASE_URL') || process.env.DATABASE_URL;
    const connectionString = getDirectDatabaseUrl(rawConnectionString);
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
