# Temecula Accurate Auto Care

Public website and dashboard. Built with Next.js 16, React 19, Three.js and SQLite.

## Run it on your computer

You need Node.js 22.13 or newer. Nothing else: the database is built into Node. (Node 22 prints a harmless "SQLite is an experimental feature" notice.)

```bash
npm install
npm run create-admin -- you@example.com   # asks for a password
npm run build
npm start
```

**Updating from the black and white version?** Stop the site, copy your `data` folder into this folder, then run `npm install`, `npm run build` and `npm start`. Your login, inquiries and edits are kept, and the database updates itself. (From the first, blue version, start with a new `data` folder instead, because its text and prices are out of date.)

Open http://localhost:3000 for the site and http://localhost:3000/admin/ for the dashboard.
Use `npm run dev` instead of build and start while changing code.

## Before you go live

1. **Import the original blog posts.** Dashboard > Blog > "Import from the current site". The project starts with short versions of the ten posts at the same addresses. The import replaces them with the full originals and photos. It reads the current WordPress site, so **do it before the domain points to this site**.
2. **Check prices and offers** in Dashboard > Prices and coupons.
3. **Add the Google Reviews widget** in Dashboard > Google Reviews.
4. **Set `DATA_DIR`** to a folder outside the app folder. It holds the database and uploaded images. If it sits inside the app folder, a new deploy can erase your content.
5. **Set `SITE_URL`** to the public address.
6. Submit `/sitemap.xml` in Google Search Console.

`.env.example` lists every setting.

## Hosting

The site needs a host that runs Node.js 22.13 or newer and keeps files on disk, such as a VPS or a Node.js web hosting plan. Hosts without a permanent disk (Vercel, Netlify) will not work with the built-in SQLite database. Run a single instance behind HTTPS, and have the proxy send `X-Forwarded-Proto` and `X-Forwarded-For`.

**Back up the `DATA_DIR` folder.** It is the only copy of your content, inquiries and logins.

## What is where in the dashboard

| Task | Screen |
|---|---|
| Page titles, search descriptions, tags, hiding pages from search | SEO |
| Contact form messages, status, notes, CSV download | Inquiries |
| Home page (photos, sight points, order of sections, hiding sections), extra sections on any page, new pages | Pages |
| Shared headings, buttons, form labels, footer text | Site text |
| Header and footer menus | Menus |
| Email alerts for contact form messages | Email alerts |
| Code for the header, body or footer | Custom code |
| Logo, favicon, text and phone numbers, email, hours, address | Site settings |
| Blog posts, drafts, scheduled posts, import | Blog |
| Google Reviews scripts | Google Reviews |
| Service pages and their 3D animation | Services |
| Check prices and coupons | Prices and coupons |

## Contact form emails

Dashboard > Email alerts. For Gmail, turn on 2-Step Verification, create an app password in the Google Account, and enter it there. "Send a test email" shows whether it works. Every inquiry is saved before it is emailed, and a failed email shows up on the Overview screen.

The app password is stored in the database in `DATA_DIR`. To keep it out of the database, set `SMTP_PASSWORD` on the server instead.

## Lost password

Run `npm run create-admin -- you@example.com` again on the server, with the same `DATA_DIR`. It resets the password.

## Addresses kept from the current site

`/`, `/auto-services/`, `/coupon/`, `/contacts/`, `/blog/`, `/category/…/` and every blog post keep their addresses. The old theme-demo links under `/service/…/` redirect to the matching service page.

## Photos

The photos in `public/photos` come from Pexels, whose license allows free commercial use and editing with no credit. They are stock photos, not pictures of this shop or its staff. Replace them in the dashboard: Pages and Services each have a Photo field, and Home has a Shop photos list. Source numbers (pexels.com/photo/NUMBER): brakes 34277926, struts 34357291, air-conditioning 13850014, transmission 7568427, battery 5572265, diagnostics 6870313, inspection 4489749, maintenance 8986035, leaks 4116221, engine 8985516, lift 8986132, hero 4489732, headlights 6873190, workshop 4489715.

## Code map

- `app/(site)` public pages, `app/admin` dashboard
- `components/Scope.tsx` the opening photo with the sight, `components/Motion.tsx` starts the scroll animations
- `components/CornerScene.tsx` the 3D wheel, brake and strut, built in code
- `lib/seed.ts`, `lib/seed-posts.ts` starting content, used only when the database is empty
- `public/logo-emblem.svg` the shop's own logo, redrawn as clean vector art from the 150-pixel original
