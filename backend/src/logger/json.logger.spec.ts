import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('.formatMessage', () => {
    it('should format a message as JSON', () => {
      expect(logger.formatMessage('log', 'Server started')).toBe(
        JSON.stringify({
          level: 'log',
          message: 'Server started',
          optionalParams: [],
        }),
      );
    });

    it('should preserve optional parameters', () => {
      expect(logger.formatMessage('warn', 'Warning', 'Context', 123)).toBe(
        JSON.stringify({
          level: 'warn',
          message: 'Warning',
          optionalParams: ['Context', 123],
        }),
      );
    });

    it('should format an object as a JSON message', () => {
      expect(logger.formatMessage('debug', { status: 200 })).toBe(
        JSON.stringify({
          level: 'debug',
          message: { status: 200 },
          optionalParams: [],
        }),
      );
    });

    it('should preserve error information', () => {
      const error = new Error('Something went wrong');

      expect(logger.formatMessage('error', error)).toBe(
        JSON.stringify({
          level: 'error',
          message: {
            name: 'Error',
            message: error.message,
            stack: error.stack,
          },
          optionalParams: [],
        }),
      );
    });
  });

  describe('console output', () => {
    it.each([
      ['log', 'log'],
      ['error', 'error'],
      ['warn', 'warn'],
      ['debug', 'debug'],
      ['verbose', 'log'],
      ['fatal', 'error'],
    ] as const)(
      'should write a %s message to console.%s',
      (level, consoleMethod) => {
        const spy = jest
          .spyOn(console, consoleMethod)
          .mockImplementation(() => undefined);

        logger[level]('Test message', 'Context');

        expect(spy).toHaveBeenCalledTimes(1);

        expect(spy).toHaveBeenCalledWith(
          JSON.stringify({
            level,
            message: 'Test message',
            optionalParams: ['Context'],
          }),
        );
      },
    );
  });
});
