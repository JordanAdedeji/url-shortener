import request from 'supertest';
import { createApp } from '../app';
import { InMemoryUrlRepository } from '../repositories/url.repository';

describe('URL Shortener API', () => {
  let app: ReturnType<typeof createApp>;
  let repository: InMemoryUrlRepository;

  beforeEach(() => {
    repository = new InMemoryUrlRepository();
    app = createApp(repository);
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('POST /api/urls', () => {
    it('should create a shortened URL', async () => {
      const response = await request(app)
        .post('/api/urls')
        .send({ url: 'https://example.com' });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.shortCode).toBeDefined();
      expect(response.body.data.originalUrl).toBe('https://example.com');
    });

    it('should create URL with custom code', async () => {
      const response = await request(app)
        .post('/api/urls')
        .send({ url: 'https://example.com', customCode: 'mycode' });

      expect(response.status).toBe(201);
      expect(response.body.data.shortCode).toBe('mycode');
    });

    it('should reject invalid URL', async () => {
      const response = await request(app)
        .post('/api/urls')
        .send({ url: 'not-a-url' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid URL format');
    });

    it('should reject duplicate custom code', async () => {
      await request(app)
        .post('/api/urls')
        .send({ url: 'https://example.com', customCode: 'taken' });

      const response = await request(app)
        .post('/api/urls')
        .send({ url: 'https://another.com', customCode: 'taken' });

      expect(response.status).toBe(409);
      expect(response.body.error).toBe('Short code already in use');
    });

    it('should reject invalid custom code format', async () => {
      const response = await request(app)
        .post('/api/urls')
        .send({ url: 'https://example.com', customCode: 'ab' });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /:shortCode', () => {
    it('should redirect to original URL', async () => {
      await request(app)
        .post('/api/urls')
        .send({ url: 'https://example.com', customCode: 'redirect' });

      const response = await request(app).get('/redirect');

      expect(response.status).toBe(301);
      expect(response.headers.location).toBe('https://example.com');
    });

    it('should return 404 for non-existent code', async () => {
      const response = await request(app).get('/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('URL not found or expired');
    });
  });

  describe('GET /api/urls/:shortCode/stats', () => {
    it('should return URL statistics', async () => {
      await request(app)
        .post('/api/urls')
        .send({ url: 'https://example.com', customCode: 'stats' });

      // Generate some clicks
      await request(app).get('/stats');
      await request(app).get('/stats');

      const response = await request(app).get('/api/urls/stats/stats');

      expect(response.status).toBe(200);
      expect(response.body.data.clicks).toBe(2);
    });

    it('should return 404 for non-existent URL', async () => {
      const response = await request(app).get('/api/urls/nonexistent/stats');

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/urls/:shortCode', () => {
    it('should delete existing URL', async () => {
      await request(app)
        .post('/api/urls')
        .send({ url: 'https://example.com', customCode: 'delete-me' });

      const response = await request(app).delete('/api/urls/delete-me');

      expect(response.status).toBe(204);

      // Verify deletion
      const getResponse = await request(app).get('/delete-me');
      expect(getResponse.status).toBe(404);
    });

    it('should return 404 for non-existent URL', async () => {
      const response = await request(app).delete('/api/urls/nonexistent');

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/urls', () => {
    it('should return all URLs', async () => {
      await request(app)
        .post('/api/urls')
        .send({ url: 'https://one.com' });
      await request(app)
        .post('/api/urls')
        .send({ url: 'https://two.com' });

      const response = await request(app).get('/api/urls');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
    });
  });
});
