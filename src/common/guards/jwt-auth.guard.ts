import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.config.get<string>('JWT_ALLOW_UNAUTHENTICATED') === 'true') {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = this.extractBearerToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException({
        success: false,
        message: 'Unauthorized',
      });
    }

    try {
      request.user = await this.jwt.verifyAsync(token, {
        secret: this.config.get<string>('JWT_SECRET') || 'migration-local-secret',
      });
      return true;
    } catch {
      throw new UnauthorizedException({
        success: false,
        message: 'Invalid or expired token',
      });
    }
  }

  private extractBearerToken(authorization?: string): string | undefined {
    if (!authorization) {
      return undefined;
    }

    const [type, token] = authorization.split(' ');
    return type?.toLowerCase() === 'bearer' ? token : undefined;
  }
}
