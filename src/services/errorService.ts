import { toast } from 'sonner';
import { FirebaseError } from 'firebase/app';

export class ErrorService {
  static handleError(error: unknown, context: string): string {
    const errorMessage = this.getErrorMessage(error);
    this.logError(error, context);
    this.notifyUser(errorMessage);
    return errorMessage;
  }

  private static getErrorMessage(error: unknown): string {
    if (error instanceof FirebaseError) {
      return this.getFirebaseErrorMessage(error);
    }
    if (error instanceof Error) {
      return error.message;
    }
    return 'Beklenmeyen bir hata oluştu';
  }

  private static getFirebaseErrorMessage(error: FirebaseError): string {
    switch (error.code) {
      case 'auth/network-request-failed':
        return 'İnternet bağlantınızı kontrol edin';
      case 'auth/user-not-found':
        return 'Kullanıcı bulunamadı';
      case 'auth/wrong-password':
        return 'Hatalı şifre';
      case 'auth/email-already-in-use':
        return 'Bu e-posta adresi zaten kullanımda';
      case 'auth/weak-password':
        return 'Şifre çok zayıf';
      case 'auth/invalid-email':
        return 'Geçersiz e-posta adresi';
      case 'auth/too-many-requests':
        return 'Çok fazla deneme yaptınız. Lütfen daha sonra tekrar deneyin';
      default:
        return 'Bir hata oluştu';
    }
  }

  private static logError(error: unknown, context: string) {
    console.error(`[${context}]`, error);
    // TODO: Sentry veya başka bir loglama servisine gönder
  }

  private static notifyUser(message: string) {
    toast.error(message);
  }
} 