import { nanoid } from 'nanoid';
import { ShortenedUrl, UrlStats } from '../types';
import { IUrlRepository } from '../repositories/url.repository';
import { CreateUrlInput } from '../validators/url.validator';

export class UrlService {
  constructor(private readonly urlRepository: IUrlRepository) {}

  async createShortUrl(input: CreateUrlInput): Promise<ShortenedUrl> {
    const shortCode = input.customCode || nanoid(8);

    // Check if custom code already exists
    if (input.customCode) {
      const existing = await this.urlRepository.findByShortCode(shortCode);
      if (existing) {
        throw new Error('Short code already in use');
      }
    }

    const now = new Date();
    const shortenedUrl: ShortenedUrl = {
      id: nanoid(),
      shortCode,
      originalUrl: input.url,
      clicks: 0,
      createdAt: now,
      expiresAt: input.expiresIn
        ? new Date(now.getTime() + input.expiresIn * 60 * 60 * 1000)
        : undefined,
    };

    return this.urlRepository.create(shortenedUrl);
  }

  async resolveUrl(shortCode: string): Promise<string | null> {
    const url = await this.urlRepository.findByShortCode(shortCode);
    if (!url) return null;

    await this.urlRepository.incrementClicks(shortCode);
    return url.originalUrl;
  }

  async getStats(shortCode: string): Promise<UrlStats | null> {
    const url = await this.urlRepository.findByShortCode(shortCode);
    if (!url) return null;

    return {
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      clicks: url.clicks,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt,
    };
  }

  async deleteUrl(shortCode: string): Promise<boolean> {
    return this.urlRepository.delete(shortCode);
  }

  async getAllUrls(): Promise<ShortenedUrl[]> {
    return this.urlRepository.findAll();
  }
}
