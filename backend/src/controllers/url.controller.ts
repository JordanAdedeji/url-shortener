import { Request, Response } from 'express';
import { UrlService } from '../services/url.service';
import { createUrlSchema, shortCodeSchema } from '../validators/url.validator';
import { ApiResponse } from '../types';

export class UrlController {
  constructor(private readonly urlService: UrlService) {}

  createUrl = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = createUrlSchema.safeParse(req.body);
      
      if (!validation.success) {
        const response: ApiResponse<null> = {
          success: false,
          error: validation.error.errors[0].message,
        };
        res.status(400).json(response);
        return;
      }

      const shortenedUrl = await this.urlService.createShortUrl(validation.data);
      
      res.status(201).json({
        success: true,
        data: {
          shortCode: shortenedUrl.shortCode,
          shortUrl: `${req.protocol}://${req.get('host')}/${shortenedUrl.shortCode}`,
          originalUrl: shortenedUrl.originalUrl,
          expiresAt: shortenedUrl.expiresAt,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal server error';
      res.status(error instanceof Error && error.message === 'Short code already in use' ? 409 : 500).json({
        success: false,
        error: message,
      });
    }
  };

  redirectToUrl = async (req: Request, res: Response): Promise<void> => {
    try {
      const { shortCode } = req.params;
      
      const validation = shortCodeSchema.safeParse(shortCode);
      if (!validation.success) {
        res.status(400).json({ success: false, error: 'Invalid short code format' });
        return;
      }

      const originalUrl = await this.urlService.resolveUrl(shortCode);
      
      if (!originalUrl) {
        res.status(404).json({ success: false, error: 'URL not found or expired' });
        return;
      }

      res.redirect(301, originalUrl);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  };

  getStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const { shortCode } = req.params;
      
      const stats = await this.urlService.getStats(shortCode);
      
      if (!stats) {
        res.status(404).json({ success: false, error: 'URL not found' });
        return;
      }

      res.json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  };

  deleteUrl = async (req: Request, res: Response): Promise<void> => {
    try {
      const { shortCode } = req.params;
      
      const deleted = await this.urlService.deleteUrl(shortCode);
      
      if (!deleted) {
        res.status(404).json({ success: false, error: 'URL not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  };

  getAllUrls = async (_req: Request, res: Response): Promise<void> => {
    try {
      const urls = await this.urlService.getAllUrls();
      res.json({ success: true, data: urls });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  };
}
