import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { AdminSeederService } from './admin-seeder.service';

async function runSeed() {
  console.log('🌱 Starting database seeding...');

  const app = await NestFactory.create(AppModule);
  const adminSeeder = app.get(AdminSeederService);

  try {
    await adminSeeder.seedAdmin();
    console.log('✅ Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await app.close();
  }
}

runSeed();
