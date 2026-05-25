import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class ConnectorGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    if (await this.hasValidJwt(request.headers.authorization)) {
      return true;
    }

    const configuredToken = this.config.get<string>('CONNECTOR_TOKEN');
    const requestToken = request.headers['x-custom-token'];
    if (
      requestToken &&
      (!configuredToken || requestToken === configuredToken)
    ) {
      return true;
    }

    if (
      this.config.get<string>('CONNECTOR_ALLOW_UNAUTHENTICATED', 'true') ===
      'true'
    ) {
      return true;
    }

    throw new UnauthorizedException({
      success: false,
      message: 'Unauthorized connector request',
    });
  }

  private async hasValidJwt(authorization?: string): Promise<boolean> {
    const [type, token] = authorization?.split(' ') ?? [];
    if (type?.toLowerCase() !== 'bearer' || !token) {
      return false;
    }

    try {
      await this.jwt.verifyAsync(token, {
        secret: this.config.get<string>('JWT_SECRET') || 'migration-local-secret',
      });
      return true;
    } catch {
      return false;
    }
  }
}
