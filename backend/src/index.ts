import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app';
import { InMemoryUrlRepository } from './repositories/url.repository';

const PORT = process.env.PORT || 3000;

const urlRepository = new InMemoryUrlRepository();
const app = createApp(urlRepository);

app.listen(PORT, () => {
  console.log(`🚀 URL Shortener API running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
