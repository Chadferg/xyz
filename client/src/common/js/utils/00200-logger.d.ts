declare class Logger {
  constructor();
  
  startProcess(processId: string, description: string): {
    id: string;
    description: string;
    startTime: number;
    logs: Array<{
      timestamp: string;
      level: string;
      message: string;
      data?: any;
      stack: string;
    }>;
  };
  
  endProcess(processId: string): void;
  
  info(message: string, data?: any): void;
  debug(message: string, data?: any): void;
  error(message: string, data?: any): void;
  warn(message: string, data?: any): void;
}

declare const logger: Logger;
export default logger;
