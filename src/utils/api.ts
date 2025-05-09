import { ErrorService } from '@/services/errorService';

export class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
    public code?: string
  ) {
    super(message);
  }
}

export const handleApiError = (error: unknown, context: string = 'API'): never => {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        // Token yenileme veya logout işlemleri burada yapılabilir
        ErrorService.handleError(error, `${context} - Yetkisiz erişim`);
        break;
      case 403:
        ErrorService.handleError(error, `${context} - Erişim reddedildi`);
        break;
      case 404:
        ErrorService.handleError(error, `${context} - Kaynak bulunamadı`);
        break;
      case 500:
        ErrorService.handleError(error, `${context} - Sunucu hatası`);
        break;
      default:
        ErrorService.handleError(error, context);
    }
  }
  throw error;
};

export const retry = async <T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;
    await new Promise(resolve => setTimeout(resolve, delay));
    return retry(fn, retries - 1, delay * 2);
  }
}; 