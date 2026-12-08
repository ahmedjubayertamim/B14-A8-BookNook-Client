# BookNook

BookNook is a small online library for discovering books, managing a personal collection, and borrowing available titles.

**Live website:** https://booknook-client-steel.vercel.app/

## Features

- Browse, search, and filter books by category.
- View book details, availability, and publication information.
- Add books with authenticated cover-image upload.
- Manage books you have added, including editing and deletion.
- Borrow available books, view borrowing history, and return books.
- Set a return date for each borrowing, up to 30 days from the borrow date.
- Use Better Auth email/password and Google sign-in.
- Request a password reset by email.
- Admin dashboard and borrowing-record management.
- Responsive interface built with Next.js, TypeScript, and Tailwind CSS.
- A three-slide featured carousel and a live section for the six newest arrivals.
- Custom success/error toasts, confirmation dialogs, and responsive navigation.
- A shared contact footer and route-specific page titles.

## Repositories

- Frontend: [B14-A8-BookNook-Client](https://github.com/ahmedjubayertamim/B14-A8-BookNook-Client)
- Backend: [B14-A8-BookNook-Server](https://github.com/ahmedjubayertamim/B14-A8-BookNook-Server)

## Local development

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local` and set the required values.
3. Install dependencies and start Next.js:

   ```sh
   npm ci
   npm run dev
   ```

4. Open `http://localhost:3000`.

The backend runs separately; see the server repository for its setup.

## Vercel deployment

Create a Vercel project connected to this frontend repository. Set the **Root Directory** to the repository root (the Next.js app is at its root) and use the detected Next.js framework settings.

Set these variables for **Production**, **Preview**, and **Development** as appropriate:

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_URL` | Canonical frontend origin, such as `https://your-frontend-domain` |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Same Better Auth origin used by the browser client |
| `NEXT_PUBLIC_API_URL` | Deployed Express API origin, without a trailing slash |
| `BETTER_AUTH_SECRET` | A strong, private Better Auth secret |
| `MONGODB_URI` | MongoDB connection string |
| `DB_NAME` | MongoDB database name |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret; keep server-only |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | SMTP settings required for password-reset email |

Never prefix secrets with `NEXT_PUBLIC_` or commit real environment values. Configure the Google OAuth authorized redirect URI as `https://your-frontend-domain/api/auth/callback/google`. Update it whenever the production domain changes.

The production frontend origin must match the backend `CLIENT_URL`, and `NEXT_PUBLIC_API_URL` must point to the deployed backend. Configure MongoDB network access for the deployed services. Set ImgBB credentials on the backend for cover uploads.

The production frontend is available at [BookNook](https://booknook-client-steel.vercel.app/). The API health endpoint is available at [BookNook Server](https://booknook-server-beta-beryl.vercel.app/health).

## Checks

```sh
npx tsc --noEmit
npm run build
```
