# BizManager Business Dashboard

A React + Vite business management dashboard for Kenyan SMEs, now connected to a C# .NET Web API for sales, payments, offline sync, and AI-backed business analysis.

## Tech Stack

- React 18
- Vite 5
- Tailwind CSS 3
- Zustand
- Axios
- ASP.NET Core Web API
- OpenAI .NET SDK

## Project Structure

```text
bizmanager/
  src/                  Frontend app
  BusinessManagerAPI/   ASP.NET Core backend
```

## Frontend Setup

```bash
npm install
npm run dev
```

The frontend reads `VITE_API_BASE_URL` from `.env` and falls back to `/api`.

Example `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Backend Setup

```bash
cd BusinessManagerAPI
dotnet restore
dotnet run
```

The backend is configured to listen on `http://localhost:5000` in development.

## OpenAI Configuration

Add your OpenAI API key in one of these places:

- `BusinessManagerAPI/appsettings.Development.json`
- ASP.NET Core user secrets
- environment variables

Example configuration:

```json
{
  "OpenAI": {
    "ApiKey": "YOUR_API_KEY",
    "Model": "gpt-4o-mini"
  }
}
```

## Available API Endpoints

- `GET /api/sales`
- `POST /api/sales`
- `POST /api/sales/sync`
- `POST /api/ai/query`
- `GET /api/ai/insights`
- `GET /api/payments/mpesa`
- `POST /api/payments/mpesa/stk`
- `POST /api/payments/mpesa/match`

## Notes

- The backend currently uses an in-memory data store seeded with sample sales, stock, and M-Pesa data.
- The AI service builds a live business summary from that data and sends it to OpenAI for analysis.
- Offline sales still save to `localStorage` and sync to `/api/sales/sync` when the app reconnects.
