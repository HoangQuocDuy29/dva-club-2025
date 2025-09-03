import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserRoles } from '../enums/user-roles.enum';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AdminSeederService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async seedAdmin() {
    // Kiểm tra admin đã tồn tại
    const existingAdmin = await this.userRepository.findOne({
      where: { email: 'admin@dvaclub.com' },
    });

    if (existingAdmin) {
      console.log('👑 Admin user already exists');
      return existingAdmin;
    }

    // Tạo admin mới
    const hashedPassword = await bcrypt.hash('admin123456', 12);

    const adminUser = this.userRepository.create({
      username: 'DVA Club Admin',
      email: 'admin@dvaclub.com',
      password_hash: hashedPassword,
      role: UserRoles.ADMIN,
      is_active: true,
    });

    const savedAdmin = await this.userRepository.save(adminUser);

    console.log('✅ Default admin created:', {
      email: savedAdmin.email,
      password: 'admin123456',
      role: savedAdmin.role,
    });

    return savedAdmin;
  }
}
