# DossierOs

An interactive desktop-style portfolio web app (**DossierOS**) built with Next.js, React, Redux Toolkit, Tailwind CSS, and TypeScript.

## Features

- **Desktop environment** — Boot screen, draggable/resizable windows, dock, custom cursor, right-click context menu, and dynamic wallpapers/themes.
- **Built-in apps** — Profile, Resume Viewer (`pdfjs-dist`), GitHub Profile & Client, File Manager, Terminal, Calculator, Image Tools, Email/Contact form, Appearance, Widgets, and an app launcher (`AllAppsView`).
- **Widgets** — Draggable desktop widgets including Clock, Music, Notes, Todo, System Info, Git widget, and GitHub Language Radar.
- **API routes**
  - `GET /api/github` — Fetches GitHub profile, repositories, contribution calendar, and language usage via GitHub GraphQL API.
  - `POST /api/contact` — Sends contact messages using Nodemailer over SMTP.
  - `GET` / `POST /api/visits` — Tracks in-memory visit count.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router, Turbopack)
- React 19 & TypeScript
- Redux Toolkit & React Redux
- Tailwind CSS v4
- `pdfjs-dist`, `nodemailer`, `react-icons`

## Getting Started

```bash
git clone https://github.com/ankursingh0313/DossierOs.git
cd DossierOs
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file for the GitHub and Contact API routes:

```env
# GitHub integration (app/api/github/route.ts)
GITHUB_TOKEN=your_github_token

# Contact form SMTP (app/api/contact/route.ts)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=you@example.com
SMTP_PASS=your_smtp_password
CONTACT_TO_EMAIL=you@example.com
CONTACT_FROM_EMAIL="Portfolio OS" <you@example.com>
```

## Scripts

- `npm run dev` — Start the development server
- `npm run build` — Build for production
- `npm run start` — Run the production server
- `npm run lint` — Run ESLint

