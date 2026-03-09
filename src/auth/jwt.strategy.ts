import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'MI_SECRETO_SUPER_SECRETO', // <--- DEBE SER EL MISMO QUE PUSISTE EN AUTH.MODULE
    });
  }

  async validate(payload: any) {
    // Esto inyecta los datos del usuario en "request.user" automáticamente
    return { userId: payload.sub, email: payload.email, role: payload.role, orgId: payload.orgId };
  }
}