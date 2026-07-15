# ShopMFE — Production-Style Micro Frontend E-Commerce Demo

A working reference implementation of micro frontend architecture: independent
frontend teams, independent deployments, one shared runtime.

## Architecture

```
                     ┌────────────────────┐
                     │     shell-app       │  (host, port 3000)
                     │  main routing, layout│
                     └─────────┬───────────┘
              ┌─────────────────┼─────────────────┐
              │                 │                 │
      ┌───────▼──────┐  ┌───────▼───────┐  ┌───────▼──────┐
      │  header-app   │  │  catalog-app  │  │   cart-app   │
      │  (port 3001)  │  │  (port 3002)  │  │  (port 3003) │
      └───────────────┘  └───────┬───────┘  └───────┬──────┘
                                  │                  │
                          ┌───────▼───────┐  ┌───────▼───────┐
                          │product-service│  │pricing-service│
                          │ Spring Boot   │  │   FastAPI     │
                          │ (port 8080)   │  │  (port 8000)  │
                          └───────────────┘  └───────────────┘
```

- **shell-app** — the host. Owns top-level routing (`/`, `/products/*`, `/cart/*`)
  and lazy-loads each remote via Webpack Module Federation. An error boundary
  around each remote means one crashing micro app never takes down the rest.
- **header-app** — navigation + cart badge. Reacts to `mfe:cart:updated`
  events; has zero knowledge of how the cart is implemented.
- **catalog-app** — product list + detail, owns its own nested routing
  (`/products/:id`), fetches from **product-service**. Emits `mfe:cart:add`.
- **cart-app** — cart + checkout, owns its own nested routing (`/cart/checkout`),
  calls **pricing-service** for subtotal/discount/tax/total. Emits
  `mfe:cart:updated` and `mfe:order:created`.
- **packages/event-bus** — the only channel micro apps use to talk to each
  other (a thin wrapper over `window.CustomEvent`). No micro app imports
  another micro app's code directly.
- **packages/design-system** — shared CSS variables + presentational-only
  components (e.g. `Button`), versioned as an npm package so visual
  consistency doesn't depend on each team remembering to match styles.
- **product-service** (Spring Boot) — product catalog CRUD, H2 in dev /
  Postgres in prod (`prod` Spring profile).
- **pricing-service** (FastAPI) — cart pricing rules (tax, promo codes),
  deliberately separate so pricing logic can change without touching the
  frontend or the product catalog.

## Running locally

```bash
docker compose up --build
```

Then visit `http://localhost:3000`. Each micro app is also independently
viewable in standalone mode for isolated development:

```bash
cd catalog-app && npm install && npm start   # http://localhost:3002
```

## Deploying

- **Docker images**: each app/service has its own `Dockerfile`
  (multi-stage: build → nginx for frontends, build → jre/python-slim for
  backends).
- **Kubernetes** (`k8s/`): one Deployment + Service per app, a shared
  Ingress that routes `/remotes/*` to each micro app's bundle and `/api/*`
  to each backend, and a Secret template for DB credentials (replace with
  Sealed Secrets / Vault in a real cluster).
- **GitLab CI/CD** (`.gitlab-ci.yml`): path-based `rules: changes:` so a
  change to `cart-app/` only tests/builds/deploys `cart-app` — the other
  five services are untouched. `deploy:*` jobs are manual gates on `main`,
  one per service, so a bad rollout only affects the service being promoted.

## Key production-readiness gaps to close before going live

This scaffold demonstrates the architecture correctly, but treat it as a
starting point, not a finished product:

- Add real authentication/authorization (currently none)
- Replace the CORS `*` wildcards with explicit allowed origins
- Add an order-service (or endpoint) — checkout currently simulates order
  creation client-side
- Add automated tests beyond the placeholder CI test stages
- Add observability: distributed tracing across the six services, and
  per-micro-app Core Web Vitals reporting
- Runtime environment config for the frontends (the `window.__ENV__` reads
  in `api.ts` files need an actual `env.js` injected per-environment)


  ## Here's how to run everything natively, no Docker required. You'll need Node 20+, Java 17+ & Maven, and Python 3.12+ installed. Run each piece in its own terminal tab, in this order (backends → micro apps → shell last, since the shell fetches the others' remoteEntry.js at runtime).
1. product-service (Spring Boot) — uses in-memory H2 by default, no DB setup needed
bash
cd backend/product-service
mvn spring-boot:run
# → http://localhost:8080/api/products
2. pricing-service (FastAPI)
bash
cd backend/pricing-service
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# → http://localhost:8000/health
3. header-app
bash
cd header-app
npm install
npm start
# → http://localhost:3001
4. catalog-app
bash
cd catalog-app
npm install
npm start
# → http://localhost:3002
5. cart-app
bash
cd cart-app
npm install
npm start
# → http://localhost:3003
6. shell-app (start this last)
bash
cd shell-app
npm install
npm start
# → http://localhost:3000

Then open http://localhost:3000 — the shell pulls in the header, catalog, and cart remotes over Module Federation, using the default localhost URLs already baked into each webpack.config.js.
A couple of things to watch for:

The packages/event-bus and packages/design-system folders are referenced as @shop/event-bus and @shop/design-system in package.json, but they aren't published anywhere — locally you'll want to either npm link them or point npm install at their folder paths directly (e.g. "@shop/event-bus": "file:../packages/event-bus"), otherwise npm install will fail trying to fetch them from the registry.
If you restart product-service, the H2 data resets and reseeds automatically (that's the CommandLineRunner in ProductServiceApplication.java).


# Below is the high-level enterprise architecture I recommend for your Micro Frontend platform. This is suitable for an enterprise application using React + TypeScript + Vite + Module Federation + FastAPI + PostgreSQL + Kubernetes + GitLab CI/CD.
                                      ┌─────────────────────────────┐
                                      │         End Users           │
                                      │  Desktop • Tablet • Mobile  │
                                      └──────────────┬──────────────┘
                                                     │
                                            HTTPS / TLS
                                                     │
                                                     ▼
                                 ┌─────────────────────────────┐
                                 │      NGINX / Ingress        │
                                 │   Load Balancer / Gateway   │
                                 └──────────────┬──────────────┘
                                                │
                           ┌────────────────────┴────────────────────┐
                           │                                         │
                           ▼                                         ▼
                 ┌──────────────────────┐                 ┌─────────────────────┐
                 │   Host Shell (MFE)   │                 │ Authentication      │
                 │ React + Vite + TS    │◄───────────────►│ JWT / OAuth2        │
                 │ Module Federation    │                 │ Azure AD / Keycloak │
                 └───────────┬──────────┘                 └─────────────────────┘
                             │
        ┌────────────────────┼────────────────────┬────────────────────┐
        │                    │                    │                    │
        ▼                    ▼                    ▼                    ▼
┌────────────────┐  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐
│ Product MFE    │  │ Cart MFE       │  │ Profile MFE    │  │ Admin MFE      │
│ React + TS     │  │ React + TS     │  │ React + TS     │  │ React + TS     │
└───────┬────────┘  └───────┬────────┘  └───────┬────────┘  └───────┬────────┘
        │                   │                   │                   │
        └───────────────────┴──────────┬────────┴───────────────────┘
                                       │
                              Shared UI Library
                           Shared Utils • Event Bus
                        Shared Types • API Client SDK
                                       │
                                       ▼
                            ┌────────────────────┐
                            │ API Gateway / BFF  │
                            └─────────┬──────────┘
                                      │
        ┌───────────────┬─────────────┼──────────────┬───────────────┐
        ▼               ▼             ▼              ▼               ▼
 ┌──────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌──────────────┐
 │ Auth Service │ │ Product API │ │ Cart API    │ │ Profile API │ │ Notification │
 │ FastAPI      │ │ FastAPI     │ │ FastAPI     │ │ FastAPI     │ │ Service      │
 └──────┬───────┘ └──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └──────┬───────┘
        └───────────────┬───────────────┴───────────────┬───────────────┘
                        │
                        ▼
               ┌───────────────────────┐
               │     PostgreSQL DB     │
               │ Users • Products      │
               │ Cart • Orders • Audit │
               └───────────┬───────────┘
                           │
                           ▼
             ┌────────────────────────────────┐
             │ Monitoring & Observability     │
             │ Prometheus • Grafana • Loki    │
             │ OpenTelemetry                  │
             └────────────────────────────────┘

────────────────────────────────────────────────────────────────────────────

Infrastructure

GitHub / GitLab
        │
        ▼
GitLab CI/CD Pipeline
        │
        ▼
Build → Test → Lint → Docker Build → Push Registry
        │
        ▼
Helm Charts
        │
        ▼
Kubernetes Cluster (AKS / Minikube)
        │
        ▼
Namespaces
├── dev
├── uat
└── prod


Architecture Layers
Presentation Layer
Host Shell (orchestrates the application)
Product, Cart, Profile, and Admin Micro Frontends
Shared UI components and utilities
Integration Layer
Module Federation
Event Bus (CustomEvent or a lightweight messaging layer)
API Client SDK
Service Layer
API Gateway / Backend-for-Frontend (BFF)
Authentication Service
Product Service
Cart Service
Profile Service
Notification Service
Data Layer
PostgreSQL
Redis (optional, for caching and sessions)
Object Storage (optional, for file uploads)
Infrastructure Layer
Docker
Kubernetes
Helm
NGINX Ingress
GitLab CI/CD
Observability Layer
Prometheus
Grafana
Loki
OpenTelemetry
Enterprise Documentation Plan

To match enterprise standards, I recommend creating architecture diagrams at multiple levels:

Level 1: System Context Diagram
Level 2: Container Diagram
Level 3: Component Diagram
Level 4: Deployment Architecture
Level 5: Kubernetes Architecture
Level 6: Module Federation Architecture
Level 7: Authentication Flow
Level 8: API Communication Flow
Level 9: Event Bus Flow
Level 10: CI/CD Pipeline Architecture
Level 11: Database ER Diagram
Level 12: Sequence Diagrams
Level 13: Production Deployment Diagram

These diagrams together provide a comprehensive architectural blueprint suitable for enterprise documentation and technical design reviews.

![Enterprise Micro Frontend Platform Architecture](./ChatGPT_Image_Jul_15_2026,%2001_45_00PM.png)
