import jwt from 'jsonwebtoken';
import type { UserId } from '../domain/user.js';
import type { TokenService } from '../application/ports/token-service.js';

const EXPIRY = '30d';

export class JwtTokenService implements TokenService {
  constructor(private readonly secret: string) {}

  issue(userId: UserId): string {
    return jwt.sign({ sub: userId }, this.secret, { expiresIn: EXPIRY });
  }

  verify(token: string): UserId | null {
    try {
      const payload = jwt.verify(token, this.secret);
      if (typeof payload === 'object' && typeof payload.sub === 'string') {
        return payload.sub as UserId;
      }
      return null;
    } catch {
      return null;
    }
  }
}
