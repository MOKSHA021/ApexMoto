# 🏍️ ApexMoto

> Premium market-intelligence platform for Indian motorcycle enthusiasts.

**ApexMoto** automatically scrapes, aggregates, and graphs real-time pricing, tracks deep historical specification upgrades (70+ data points), and allows users to curate a personal garage.

---

## Tech Stack

| Layer        | Technology                                             |
|-------------|-------------------------------------------------------|
| **Backend**  | Java 21, Spring Boot 3.x, Spring Security (JWT)       |
| **Database** | PostgreSQL 16 + Hibernate 6 JSONB                     |
| **Cache**    | Redis 7                                                |
| **Broker**   | RabbitMQ 3.13                                          |
| **Scraping** | Jsoup + Selenium Grid                                  |
| **Frontend** | Next.js 14+, TypeScript, Tailwind, shadcn/ui           |
| **Charts**   | Recharts + Framer Motion                               |

## Quick Start

```bash
# Start infrastructure
docker compose up -d postgres redis rabbitmq selenium-hub chrome-node

# Start backend (dev)
cd backend && ./gradlew bootRun

# Start frontend (dev)
cd frontend && npm run dev
```

## Architecture

```
ApexMoto/
├── backend/          # Spring Boot 3.x API server
│   └── src/main/java/com/apexmoto/
│       ├── config/       # Redis, RabbitMQ, CORS config
│       ├── controller/   # REST API endpoints
│       ├── dto/          # Request/Response DTOs
│       ├── entity/       # JPA Entities (JSONB specs)
│       ├── exception/    # Global error handling
│       ├── repository/   # Spring Data JPA repos
│       ├── scraper/      # Jsoup + Selenium workers
│       ├── security/     # JWT auth filter chain
│       ├── seeder/       # Initial data loader
│       └── service/      # Business logic layer
├── frontend/         # Next.js 14+ App Router
│   └── src/
│       ├── app/          # App Router pages
│       ├── components/   # React components
│       ├── lib/          # Utilities & API client
│       └── types/        # TypeScript interfaces
└── docker-compose.yml
```

## License

Private — All rights reserved.
