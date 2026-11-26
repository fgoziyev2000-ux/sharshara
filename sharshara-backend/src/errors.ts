export class HttpError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export const badRequest = (code: string, message: string) => new HttpError(400, code, message);
export const unauthorized = (message = 'Tizimga kirish talab qilinadi') => new HttpError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'Bu amal uchun ruxsat yo‘q') => new HttpError(403, 'FORBIDDEN', message);
export const notFound = (message = 'Topilmadi') => new HttpError(404, 'NOT_FOUND', message);
export const conflict = (code: string, message: string) => new HttpError(409, code, message);
