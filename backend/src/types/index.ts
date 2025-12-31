export interface ShortenedUrl {
  id: string;
  shortCode: string;
  originalUrl: string;
  clicks: number;
  createdAt: Date;
  expiresAt?: Date;
}

export interface CreateUrlDto {
  url: string;
  customCode?: string;
  expiresIn?: number; // hours
}

export interface UrlStats {
  shortCode: string;
  originalUrl: string;
  clicks: number;
  createdAt: Date;
  expiresAt?: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
