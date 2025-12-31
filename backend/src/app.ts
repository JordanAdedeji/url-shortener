import express, { Application } from 'express';
import cors from 'cors';
import { createUrlRoutes } from './routes/url.routes';
import { UrlController } from './controllers/url.controller';
import { UrlService } from './services/url.service';
import { IUrlRepository } from './repositories/url.repository';

export function createApp(urlRepository: IUrlRepository): Application {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Initialize layers
  const urlService = new UrlService(urlRepository);
  const urlController = new UrlController(urlService);

  // Routes
  app.use(createUrlRoutes(urlController));

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'Not found' });
  });

  return app;
}
