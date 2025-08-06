export function detectEnvironment(): string;
export function getEnvironmentConfig(): {
  apiUrl: string;
  debug: boolean;
  version: string;
};
