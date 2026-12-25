import { Injectable } from '@nestjs/common';
import { LogLevel, stringify, StructuredLogger } from './structured.logger';

@Injectable()
export class TskvLogger extends StructuredLogger {
  private escapeValue(value: unknown): string {
    const text = typeof value === 'string' ? value : stringify(value);

    return text
      .replace(/\\/g, '\\\\')
      .replace(/\t/g, '\\t')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .split('\0')
      .join('\\0');
  }

  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return [
      `level=${this.escapeValue(level)}`,
      `message=${this.escapeValue(message)}`,
      `optionalParams=${this.escapeValue(optionalParams)}`,
    ].join('\t');
  }
}
