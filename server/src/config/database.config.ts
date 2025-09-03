import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const databaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  const host = configService.get<string>('DB_HOST') || 'localhost';
  const port = parseInt(configService.get<string>('DB_PORT') || '5432'); // ← Fix
  const database = configService.get<string>('DB_NAME') || 'dva_club';

  console.log(`🔗 Database: ${host}:${port}/${database}`);

  return {
    type: 'postgres',
    host,
    port,
    username: configService.get<string>('DB_USERNAME') || 'postgres',
    password: configService.get<string>('DB_PASSWORD') || '123456',
    database,

    entities: [__dirname + '/../**/*.entity{.ts,.js}'],

    synchronize: false,
    migrations: [__dirname + '/../migrations/*{.ts,.js}'],
    migrationsRun: false,
    logging: false,
  };
};
