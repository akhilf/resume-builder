# ResumeCraft — React & Node.js Resume Builder

Full-stack resume builder studio built with **React (Vite)** and **Node.js (Express)**.

## Features
- **3 Live Templates**: Modern Split, Classic Executive, and Swiss Minimal
- **Customization**: Accent color presets & picker, 3 font pairings (`Inter`, `Plus Jakarta Sans`, `Merriweather`), and reorderable sections
- **Live A4 Preview & PDF Export**: Zoomable A4 paper preview with `@media print` rules for clean PDF export
- **Node.js Backend API**:
  - `GET /api/resumes`, `POST /api/resumes`, `PUT /api/resumes/:id`, `DELETE /api/resumes/:id`
  - `POST /api/analyze`: ATS readiness score & job description keyword matcher
- **JSON Backup**: Export & import resume data as JSON plus automatic `localStorage` draft persistence

## Local Development

```bash
npm run install:all
npm run dev:server   # Starts Express API on http://localhost:5000
npm run dev:client   # Starts Vite dev server on http://localhost:5173
```

## Production Build

```bash
npm run build
npm start            # Serves client/dist + /api/* on http://localhost:5000
```

## Deploy to Vercel

Includes `vercel.json` and `api/index.js` configured for Vite static build + Express serverless `/api/*` routing:

```bash
vercel login
vercel --prod
```
