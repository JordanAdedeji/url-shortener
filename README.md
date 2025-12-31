# URL Shortener

A production-ready URL shortening service with analytics, built with TypeScript, Node.js, Express, and React.

## Features

- ✅ Shorten long URLs with auto-generated or custom short codes
- ✅ Click tracking and analytics
- ✅ URL expiration support
- ✅ RESTful API design
- ✅ Input validation with Zod
- ✅ Comprehensive test coverage (unit + integration)
- ✅ Clean architecture (Repository → Service → Controller pattern)

## Tech Stack

**Backend:**
- Node.js + Express
- TypeScript
- Zod (validation)
- Jest + Supertest (testing)

**Frontend:**
- React 18
- TypeScript
- Vite
- Vitest (testing)

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── controllers/    # HTTP request handlers
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Data access layer
│   │   ├── routes/         # API routes
│   │   ├── validators/     # Input validation schemas
│   │   ├── types/          # TypeScript interfaces
│   │   ├── app.ts          # Express app setup
│   │   └── index.ts        # Entry point
│   └── tests/
├── frontend/
│   └── src/
│       ├── hooks/          # Custom React hooks
│       ├── App.tsx         # Main component
│       └── main.tsx        # Entry point
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/urls` | Create shortened URL |
| GET | `/api/urls` | List all URLs |
| GET | `/api/urls/:code/stats` | Get URL statistics |
| DELETE | `/api/urls/:code` | Delete a URL |
| GET | `/:code` | Redirect to original URL |

### Create URL Request

```json
{
  "url": "https://example.com/very/long/path",
  "customCode": "mylink",    // optional
  "expiresIn": 24            // optional, hours
}
```

### Response

```json
{
  "success": true,
  "data": {
    "shortCode": "mylink",
    "shortUrl": "http://localhost:3000/mylink",
    "originalUrl": "https://example.com/very/long/path",
    "expiresAt": "2024-01-02T12:00:00.000Z"
  }
}
```

## Getting Started

### Backend

```bash
cd backend
npm install
npm run dev      # Development server
npm test         # Run tests
npm run build    # Production build
```

### Frontend

```bash
cd frontend
npm install
npm run dev      # Development server
npm test         # Run tests
npm run build    # Production build
```

## Testing

The project demonstrates TDD with comprehensive test coverage:

- **Unit Tests**: Service layer business logic
- **Integration Tests**: Full API endpoint testing
- **Coverage Threshold**: 80% minimum

```bash
# Run tests with coverage
npm test
```

## Architecture Decisions

1. **Repository Pattern**: Abstracts data storage, making it easy to swap in-memory storage for PostgreSQL/Redis
2. **Service Layer**: Contains business logic, keeping controllers thin
3. **Zod Validation**: Type-safe runtime validation with automatic TypeScript inference
4. **Dependency Injection**: Controllers receive services via constructor for testability

## Production Considerations

To make this production-ready, you would add:

- [ ] PostgreSQL/Redis for persistent storage
- [ ] Rate limiting
- [ ] API authentication
- [ ] Docker configuration
- [ ] CI/CD pipeline
- [ ] Monitoring and logging
