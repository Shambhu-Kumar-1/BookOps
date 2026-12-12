# BookOps

BookOps is a full-stack appointment booking and business management platform. Service providers can manage their profile, services, weekly availability, customer bookings, Stripe payments, Google Calendar sync, and wallet payouts, while customers can book and reschedule appointments through a public booking link.

**Live Demo:** [https://bookops-frontend.vercel.app](https://bookops-frontend.vercel.app/)

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, Lucide React
- **Backend:** Node.js, Express 5, MongoDB (Mongoose), JWT Authentication
- **Integrations:** Stripe Checkout, Google Calendar API, Brevo Email API

## Project Structure

```text
BookOps/
├── backend/         # Express API, MongoDB models, controllers, routes, utils
├── frontend/        # React + Vite web application
└── .gitignore
```

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` based on `backend/.env.example` and fill in your credentials (`MONGO_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BREVO_API_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, etc.).

Start the backend server:

```bash
npm start
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Optionally create a `.env` file in `frontend/` based on `frontend/.env.example` (defaults to `http://localhost:5000/api`).

Start the development server:

```bash
npm run dev
```

## License

MIT
