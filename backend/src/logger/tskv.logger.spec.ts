import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('.formatMessage', () => {
    it('should format a message as TSKV', () => {
      expect(logger.formatMessage('log', 'Server started')).toBe(
        'level=log\tmessage=Server started\toptionalParams=[]',
      );
    });

    it('should preserve optional parameters', () => {
      expect(logger.formatMessage('warn', 'Warning', 'Context', 123)).toBe(
        'level=warn\tmessage=Warning\toptionalParams=["Context",123]',
      );
    });

    it('should format an object as a string value', () => {
      expect(logger.formatMessage('debug', { status: 200 })).toBe(
        'level=debug\tmessage={"status":200}\toptionalParams=[]',
      );
    });

    it('should escape special characters', () => {
      expect(
        logger.formatMessage('log', 'First\tSecond\nThird\\Fourth\r'),
      ).toBe(
        'level=log\tmessage=First\\tSecond\\nThird\\\\Fourth\\r\toptionalParams=[]',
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
          `level=${level}\tmessage=Test message\toptionalParams=["Context"]`,
        );
      },
    );
  });
});
