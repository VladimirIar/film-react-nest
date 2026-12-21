import { Injectable } from '@nestjs/common';
import { LogLevel, stringify, StructuredLogger } from './structured.logger';

@Injectable()
export class JsonLogger extends StructuredLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return stringify({
      level,
      message: message ?? null,
      optionalParams,
    });
  }
}
