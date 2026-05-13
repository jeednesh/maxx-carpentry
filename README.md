# MAXX Carpentry Website

A bright, mobile-first website for MAXX Carpentry with a custom SVG logo, real photo-led hero, scroll-responsive image transitions, and a floating quote chatbot.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Chatbot API

The chatbot runs through the Express API in `server/index.js`.

It works in demo mode without an API key. To connect OpenAI:

```bash
cp .env.example .env
```

Add `OPENAI_API_KEY` to `.env`, then restart `npm run dev`.

## Deploy To Vercel

This project is ready for Vercel hosting. Vercel will serve the Vite site and the `/api/chat` chatbot function from the same domain.

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Use these settings:
   - Framework: `Vite`
   - Build command: `npm run build`
   - Output directory: `dist`
4. Add optional environment variables in Vercel:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL=gpt-5-mini`

Without `OPENAI_API_KEY`, the chatbot still works in demo mode.

Local development uses Vite proxying, so the frontend can call `/api/chat` locally and online.

## Verification

```bash
npm run build
```

Responsive QA screenshots are generated during manual Playwright checks at:

- `dist/mobile-photo-hero-qa.png`
- `dist/desktop-photo-hero-qa.png`
- `dist/mobile-photo-chat-qa.png`
- `dist/desktop-photo-chat-qa.png`

## Key Files

- `src/main.jsx` - website, photo sections, logo, animation hooks, and chatbot UI
- `src/styles.css` - mobile-first responsive design system
- `src/assets/maxx-*.jpg` - optimized carpentry photos
- `server/index.js` - chat API and MAXX assistant prompt
- `.env.example` - API configuration

## Image Source

Photos were supplied from local Pexels downloads and optimized into `src/assets/`.

## Business Details Still Needed

- Final spelling: `MAXX Carpentry` or `MAXX Carpentery`
- Real phone, email, service suburbs, and social links
- Real project photos or before/after images
- Preferred lead destination: email, spreadsheet, CRM, or SMS
