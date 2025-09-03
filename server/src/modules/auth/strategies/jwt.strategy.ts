import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private userService: UserService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'dva-club-secret-key',
    });
  }

  async validate(payload: any) {
    const user = await this.userService.findOne(payload.sub);

    // 🔒 CRITICAL: Check if user is active
    if (!user || !user.is_active) {
      throw new UnauthorizedException('Account is deactivated or not found');
    }

    return {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
