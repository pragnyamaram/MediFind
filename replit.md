# MediFind - Pharmacy Medication Finder

## Overview

MediFind is a full-stack web application that helps users find medications at nearby pharmacies with real-time inventory tracking. Users can search for medications by name and see which local pharmacies have them in stock, with pricing and distance information. The app also includes a pharmacist dashboard for managing inventory.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom medical/teal theme
- **Mapping**: Leaflet with react-leaflet for pharmacy location visualization
- **Build Tool**: Vite with HMR support

The frontend follows a pages-based architecture with:
- `Home` - Landing page with search hero and featured medications
- `SearchResults` - Split-view with pharmacy list and interactive map
- `PharmacyDetail` - Individual pharmacy information and inventory
- `Dashboard` - Pharmacist inventory management interface

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts`
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Validation**: Zod schemas for request/response validation

The server uses a storage abstraction pattern (`server/storage.ts`) that implements an `IStorage` interface, making database operations swappable.

### Data Model
Three main entities defined in `shared/schema.ts`:
- **Pharmacies**: Store locations with coordinates, contact info, hours
- **Medications**: Drug catalog with name, description, category, manufacturer
- **Inventory**: Join table linking pharmacies to medications with quantity, price, stock status

### API Structure
Endpoints are defined declaratively in `shared/routes.ts` with Zod schemas:
- `GET /api/medications` - List/search medications
- `GET /api/medications/:id` - Get single medication
- `GET /api/search` - Search medications with location-based sorting
- `GET /api/pharmacies` - List pharmacies
- `GET /api/pharmacies/:id` - Get pharmacy with inventory
- `PATCH /api/inventory/:id` - Update inventory item

### Build System
Custom build script (`script/build.ts`) uses:
- Vite for client bundling to `dist/public`
- esbuild for server bundling to `dist/index.cjs`
- Selective dependency bundling for faster cold starts

## External Dependencies

### Database
- **PostgreSQL** via `DATABASE_URL` environment variable
- **Drizzle Kit** for schema migrations (`npm run db:push`)
- **connect-pg-simple** for session storage (if sessions needed)

### Third-Party Services
- **OpenStreetMap** tiles for map rendering (no API key required)
- **Google Fonts** for Inter and Outfit typefaces

### Data Seeding
CSV data files in `attached_assets/` can be imported via `server/seed-csv.ts`:
- `medical_stores_*.csv` - Pharmacy locations
- `store_medicines_*.csv` - Medication inventory data

### Key NPM Packages
- `leaflet` / `react-leaflet` - Interactive maps
- `csv-parse` - CSV data import
- `drizzle-orm` / `drizzle-zod` - Database ORM with Zod integration
- `@tanstack/react-query` - Async state management
- `wouter` - Client-side routing
- Full shadcn/ui component suite via Radix UI primitives