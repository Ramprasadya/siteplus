# SitePulse — Website & API Monitoring SaaS

SitePulse is a full-stack, multi-tenant website monitoring platform designed to help developers and teams monitor service availability, analyze response times, detect incidents and manage automated notifications.

## Screenshots

### Homepage
![Homepage](docs/screenshots/homepage.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Analytics
![Analytics](docs/screenshots/analytics.png)

### Incident Management
![Incidents](docs/screenshots/incidents.png)

### Public Status Page
![Status Page](docs/screenshots/status-page.png)

## Features

- **Website and API Monitoring:** Automated HTTP health checks with configurable monitoring intervals.
- **Performance Analytics:** Historical response times, check success rates and performance charts.
- **Incident Management:** Automatic downtime detection and recovery tracking.
- **Email Notifications:** Persistent downtime and recovery notifications with retry mechanisms.
- **Multi-tenant Workspaces:** Isolated personal and team workspaces.
- **Role-Based Access Control:** Owner, Admin, Member and Viewer permissions.
- **Team Management:** Add registered users, manage roles and remove members.
- **Public Status Pages:** Share selected service availability with customers.
- **Scheduler Reconciliation:** Automatically restore missing monitoring schedules.
- **Authentication:** Credentials-based authentication and Google/GitHub OAuth.
- **Notification Preferences:** Configure workspace-level email alerts.
- **Docker Support:** Containerized web application, background worker and Redis infrastructure.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Node.js, Next.js Route Handlers |
| Database | MongoDB, Mongoose |
| Queue | Redis, BullMQ |
| Authentication | Auth.js, OAuth |
| Validation | Zod |
| Charts | Recharts |
| Email | Nodemailer, SMTP |
| Architecture | Turborepo, pnpm Workspaces |
| Infrastructure | Docker, Docker Compose |
| Web Hosting | Vercel |

## System Architecture

```mermaid
flowchart TD
    A[Users] --> B[Next.js Web Application]
    B --> C[Authentication and RBAC]
    C --> D[MongoDB]
    B --> E[Redis and BullMQ]
    E --> F[Background Worker]
    F --> G[HTTP Monitoring Engine]
    G --> H[Public Websites and APIs]
    F --> D
    D --> I[Incident Detection]
    I --> J[Notification Outbox]
    J --> E
    E --> K[Notification Worker]
    K --> L[SMTP Provider]
    D --> M[Public Status Pages]
```

## Monorepo Structure

```text
sitepulse/
├── apps/
│   ├── web/
│   └── worker/
├── packages/
│   ├── database/
│   ├── monitoring/
│   ├── queue/
│   ├── redis/
│   ├── validation/
│   ├── ui/
│   ├── eslint-config/
│   └── typescript-config/
├── docs/
├── docker-compose.yml
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

## Monitoring Workflow

1. A user creates a website or API monitor.
2. The application registers a recurring BullMQ job.
3. The background worker executes HTTP health checks.
4. Monitoring results are stored in MongoDB.
5. Three consecutive failed checks trigger an incident.
6. A persistent notification record is created.
7. The notification worker processes email delivery.
8. A successful subsequent check resolves the incident.
9. Scheduler reconciliation restores missing monitoring schedules.

## Getting Started

### Prerequisites

- Node.js 24
- pnpm
- MongoDB or MongoDB Atlas
- Redis
- Docker Desktop (optional)
- SMTP account for email notifications

### Installation

```bash
git https://github.com/Ramprasadya/siteplus
cd siteplus
pnpm install
```

### Environment Variables

Create `apps/web/.env.local` and `apps/worker/.env` using the corresponding `.env.example` files.

Configure MongoDB, Redis, Auth.js, OAuth credentials and SMTP settings.

Both applications must connect to the same MongoDB and Redis instances.

Never commit actual environment credentials.

### Development

```bash
pnpm --parallel --filter web --filter worker run dev
```

Open `http://localhost:3000`.

### Type Checking

```bash
pnpm -r --if-present run check-types
```

### Production Build

```bash
pnpm --filter web build
```

### Docker

Configure the Docker environment files before starting the application.

```bash
docker compose build
docker compose up -d
docker compose ps
```

## Deployment

The Next.js application is hosted on Vercel.

The monitoring worker requires a continuously running Node.js environment with access to the same cloud Redis and MongoDB databases.

Production email notifications require a configured SMTP provider.

## Security

SitePulse incorporates:

- Workspace-level data isolation.
- Role-based authorization.
- Request validation using Zod.
- Authentication rate limiting.
- Server-side URL validation and SSRF mitigation.
- Protected API endpoints.
- Notification deduplication.
- Explicit public monitor visibility controls.

## Engineering Concepts

This project demonstrates multi-tenant SaaS architecture, asynchronous job processing, MongoDB aggregation pipelines, database transactions, transactional outbox patterns, background scheduling, authentication, authorization and containerization.

## Project Status

Portfolio MVP.

Advanced billing, additional monitoring protocols, invitation-based membership and distributed worker scaling are outside the current scope.

## Author

Ramprasad Yadav

Full-stack web developer focused on building scalable applications with modern JavaScript and TypeScript technologies.