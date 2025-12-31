import { Router } from 'express';
import { UrlController } from '../controllers/url.controller';

export function createUrlRoutes(controller: UrlController): Router {
  const router = Router();

  // API routes
  router.post('/api/urls', controller.createUrl);
  router.get('/api/urls', controller.getAllUrls);
  router.get('/api/urls/:shortCode/stats', controller.getStats);
  router.delete('/api/urls/:shortCode', controller.deleteUrl);

  // Redirect route
  router.get('/:shortCode', controller.redirectToUrl);

  return router;
}
