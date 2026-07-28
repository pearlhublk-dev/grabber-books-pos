export interface AppConfig {
  appName: string;
  environment: 'development' | 'staging' | 'production' | 'test';
  apiUrl: string;
  webUrl: string;
  posUrl: string;
  adminUrl: string;
}

export const DEFAULT_CONFIG: AppConfig = {
  appName: 'Grabber Business OS',
  environment: (process.env.NODE_ENV as AppConfig['environment']) || 'development',
  apiUrl: process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:3001',
  webUrl: process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3000',
  posUrl: process.env.NEXT_PUBLIC_POS_URL || 'http://localhost:3002',
  adminUrl: process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3003',
};

export function validateRequiredEnvVars(requiredVars: string[]): { valid: boolean; missing: string[] } {
  const missing = requiredVars.filter((varName) => !process.env[varName]);
  return {
    valid: missing.length === 0,
    missing,
  };
}
