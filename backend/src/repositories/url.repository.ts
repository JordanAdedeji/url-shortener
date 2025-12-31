import { ShortenedUrl } from '../types';

export interface IUrlRepository {
  create(url: ShortenedUrl): Promise<ShortenedUrl>;
  findByShortCode(shortCode: string): Promise<ShortenedUrl | null>;
  incrementClicks(shortCode: string): Promise<void>;
  delete(shortCode: string): Promise<boolean>;
  findAll(): Promise<ShortenedUrl[]>;
}

// In-memory implementation (swap with PostgreSQL/MongoDB in production)
export class InMemoryUrlRepository implements IUrlRepository {
  private urls: Map<string, ShortenedUrl> = new Map();

  async create(url: ShortenedUrl): Promise<ShortenedUrl> {
    this.urls.set(url.shortCode, { ...url });
    return url;
  }

  async findByShortCode(shortCode: string): Promise<ShortenedUrl | null> {
    const url = this.urls.get(shortCode);
    if (!url) return null;
    
    // Check expiration
    if (url.expiresAt && new Date() > url.expiresAt) {
      this.urls.delete(shortCode);
      return null;
    }
    
    return { ...url };
  }

  async incrementClicks(shortCode: string): Promise<void> {
    const url = this.urls.get(shortCode);
    if (url) {
      url.clicks += 1;
    }
  }

  async delete(shortCode: string): Promise<boolean> {
    return this.urls.delete(shortCode);
  }

  async findAll(): Promise<ShortenedUrl[]> {
    const now = new Date();
    return Array.from(this.urls.values()).filter(
      (url) => !url.expiresAt || url.expiresAt > now
    );
  }

  // For testing
  clear(): void {
    this.urls.clear();
  }
}
