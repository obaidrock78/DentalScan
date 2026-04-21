# DentalScan AI — Engineering Challenge Submission

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`.
3. Generate Prisma client and sync local SQLite DB:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Features Implemented

### Phase 1 — Scan Enhancement
- `GuidanceOverlay` component with responsive mouth-guide circle.
- Real-time stability detection via `DeviceMotionEvent`.
- Color transitions red -> amber -> green based on device motion.
- Dedicated scan flow at `/scan` with five-angle capture progress.

### Phase 2 — Notification System
- `POST /api/scan/upload` creates patient, scan, thread, and notification atomically.
- Notification dispatch is non-blocking via stubbed async sender.
- `GET/PATCH /api/notifications` supports list and mark-as-read flows.

### Phase 3 — Messaging Sidebar
- Sidebar chat UI on `/results/[scanId]`.
- Persistent messages via `Thread` and `Message` models.
- Optimistic UI in `useMessages` with rollback on failure.
- Legacy `api/messaging` route preserved for compatibility.

## Architecture Decisions

- Prisma transaction ensures related scan records are consistent.
- Async notification dispatch avoids blocking patient upload flow.
- Optimistic messaging keeps UI responsive under slow network conditions.
- `React.memo` on guidance overlay prevents unnecessary re-renders.
