import { UrlService } from '../services/url.service';
import { InMemoryUrlRepository } from '../repositories/url.repository';

describe('UrlService', () => {
  let urlService: UrlService;
  let repository: InMemoryUrlRepository;

  beforeEach(() => {
    repository = new InMemoryUrlRepository();
    urlService = new UrlService(repository);
  });

  describe('createShortUrl', () => {
    it('should create a shortened URL with auto-generated code', async () => {
      const result = await urlService.createShortUrl({
        url: 'https://example.com',
      });

      expect(result.originalUrl).toBe('https://example.com');
      expect(result.shortCode).toHaveLength(8);
      expect(result.clicks).toBe(0);
      expect(result.createdAt).toBeInstanceOf(Date);
    });

    it('should create a shortened URL with custom code', async () => {
      const result = await urlService.createShortUrl({
        url: 'https://example.com',
        customCode: 'mylink',
      });

      expect(result.shortCode).toBe('mylink');
    });

    it('should throw error when custom code already exists', async () => {
      await urlService.createShortUrl({
        url: 'https://example.com',
        customCode: 'taken',
      });

      await expect(
        urlService.createShortUrl({
          url: 'https://another.com',
          customCode: 'taken',
        })
      ).rejects.toThrow('Short code already in use');
    });

    it('should set expiration time when expiresIn is provided', async () => {
      const result = await urlService.createShortUrl({
        url: 'https://example.com',
        expiresIn: 24,
      });

      expect(result.expiresAt).toBeInstanceOf(Date);
      const expectedExpiry = new Date(result.createdAt.getTime() + 24 * 60 * 60 * 1000);
      expect(result.expiresAt!.getTime()).toBeCloseTo(expectedExpiry.getTime(), -3);
    });
  });

  describe('resolveUrl', () => {
    it('should return original URL and increment clicks', async () => {
      const created = await urlService.createShortUrl({
        url: 'https://example.com',
        customCode: 'test123',
      });

      const result = await urlService.resolveUrl('test123');

      expect(result).toBe('https://example.com');

      const stats = await urlService.getStats('test123');
      expect(stats?.clicks).toBe(1);
    });

    it('should return null for non-existent short code', async () => {
      const result = await urlService.resolveUrl('nonexistent');
      expect(result).toBeNull();
    });

    it('should return null for expired URL', async () => {
      // Create URL that expires in 1ms
      await urlService.createShortUrl({
        url: 'https://example.com',
        customCode: 'expiring',
        expiresIn: 0.0000001,
      });

      // Wait a bit for expiration
      await new Promise((resolve) => setTimeout(resolve, 10));

      const result = await urlService.resolveUrl('expiring');
      expect(result).toBeNull();
    });
  });

  describe('getStats', () => {
    it('should return stats for existing URL', async () => {
      await urlService.createShortUrl({
        url: 'https://example.com',
        customCode: 'stats-test',
      });

      const stats = await urlService.getStats('stats-test');

      expect(stats).toMatchObject({
        shortCode: 'stats-test',
        originalUrl: 'https://example.com',
        clicks: 0,
      });
    });

    it('should return null for non-existent URL', async () => {
      const stats = await urlService.getStats('nonexistent');
      expect(stats).toBeNull();
    });
  });

  describe('deleteUrl', () => {
    it('should delete existing URL', async () => {
      await urlService.createShortUrl({
        url: 'https://example.com',
        customCode: 'to-delete',
      });

      const result = await urlService.deleteUrl('to-delete');

      expect(result).toBe(true);
      expect(await urlService.getStats('to-delete')).toBeNull();
    });

    it('should return false for non-existent URL', async () => {
      const result = await urlService.deleteUrl('nonexistent');
      expect(result).toBe(false);
    });
  });

  describe('getAllUrls', () => {
    it('should return all non-expired URLs', async () => {
      await urlService.createShortUrl({ url: 'https://one.com' });
      await urlService.createShortUrl({ url: 'https://two.com' });

      const urls = await urlService.getAllUrls();

      expect(urls).toHaveLength(2);
    });
  });
});
