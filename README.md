# Guri Pannu Store – Dairy & Veterinary Equipment Catalogue + Admin Dashboard

Next.js 15 (App Router) · Tailwind CSS v4 · PostgreSQL + Prisma · secure cookie sessions · sharp image processing.

## Quick start (local)

```bash
cp .env.example .env            # then set SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:up                   # PostgreSQL in Docker on port 5434
npm run db:migrate              # create tables
npm run db:seed                 # 3 categories, 27 products, settings, first admin
npm run build && npm start      # http://localhost:3000   (or: npm run dev)
```

Admin panel: http://localhost:3000/admin/login – log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then change the password in **Settings**.
Set the WhatsApp number in **Settings** to enable "Enquire on WhatsApp" buttons.

## Hindi website
The whole customer site is also available in Hindi under `/hi` (e.g. `/hi/products/ai-sheath`), with an English/हिंदी switch in the header.
Products, categories and settings have optional Hindi fields (Admin → Edit product / Categories / Settings → "Hindi website").
Blank Hindi fields fall back to English. WhatsApp and bulk-order messages are sent in the visitor's language and include the English product name.
The admin dashboard is English only.

## Product photos
The 27 initial products start without photos (shown as "Image coming soon") and with no price ("Contact for Price").
Either upload photos from **Admin → Products → Edit**, or put the supplied reference photos in `seed-images/`
named after the product slug (`node scripts/list-image-names.mjs` prints every expected file name) and run `npm run db:seed` again.

## Deploy with Docker
```bash
docker compose --profile app up -d --build    # app + database; runs migrations & seed on start
```
Put it behind HTTPS (set `SITE_URL=https://…` so the session cookie is marked Secure). Uploaded images are stored in the database (`stored_images` table), so backing up the database backs up every photo.

## Forgot password
Configure `SMTP_*` in `.env` to email reset links. Without SMTP, the reset link is written to the server log.

## Tests
With the server running: `SERVER_LOG=<path to server log> npm run test:e2e` – 99 end-to-end checks covering login, access control,
categories, product create/edit/delete with images, stock toggles, quantities, visibility, settings, password reset, logout and the Hindi site.
The test creates and removes its own data and restores settings.

## Security summary
- Passwords hashed with bcrypt (cost 12); login rate-limited; generic error messages.
- Signed HttpOnly SameSite cookie; 30-minute sliding inactivity timeout (`SESSION_IDLE_MINUTES`) plus 12-hour hard cap; on-screen warning before auto-logout.
- `/admin` pages and `/api/admin/*` protected in middleware **and** re-checked against the database in each handler; cross-origin writes rejected.
- Password change/reset signs out all other sessions. Reset tokens are single-use, hashed, valid 1 hour.
- Public pages only ever query `ACTIVE` products; there are no public write endpoints.
