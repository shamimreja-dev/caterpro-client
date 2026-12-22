# CaterPro — Catering Service Management Platform

**Live site:** https://caterpro-client-ashy.vercel.app
** Server API:** https://caterpro-server-2up9.onrender.com
**Git rep Client:https://github.com/shamimreja-dev/caterpro-client
**Git rep Server:https://github.com/shamimreja-dev/caterpro-server
**Admin:admin@caterpro.com password:Admin@123
**Manager:manager@caterpro.com password:Manager123 

## Purpose
CaterPro connects customers with catering businesses. Customers browse fixed per-person
packages, request a booking, and pay the full amount only after the event is marked
Completed. Managers run packages, requests, events and revenue from a dashboard.
Admins govern the whole platform.

## Key features
- Role-based access (Admin, Catering Manager, Customer). New sign-ups are always Customers;
  managers are authorised by an admin.
- BetterAuth + MongoDB adapter, email/password and Google login, refresh-safe private routes.
- JWT verification on Express (JWKS via `jose`) and role middleware on every protected API.
- Package search, category and price filter, sorting and pagination done by MongoDB queries.
- Booking workflow: Pending, Confirmed, Preparation, In Progress, Completed, Paid.
- Total amount is always calculated on the server from the database price x guests.
- Stripe payment after completion only, server-side verification, no duplicate payments, refunds.
- MongoDB aggregation analytics (monthly revenue, status distribution, popular packages,
  bookings per manager, awaiting payments).
- AI Catering Assistant (Gemini, key kept on the server, answers from real package data).
- Package + menu CRUD, categories CRUD, reviews, notifications, confirmation dialogs,
  loading skeletons, 404 and unauthorized pages, responsive dashboards with charts.

## npm packages
Client: next, react, react-dom, better-auth, mongodb, framer-motion, recharts,
react-hot-toast, lucide-react, tailwindcss, postcss, autoprefixer
Server: express, cors, dotenv, mongodb, jose, stripe, zod

## Run locally
1. Server: `cd server && npm install`, create `.env`, then `npm run seed` and `npm run dev`
2. Client: `cd client && npm install`, create `.env.local`, then `npm run dev`
3. Register an account, then make it admin: `npm run make-role -- you@email.com admin`

## Environment variables
See `.env.example` in each project. Secrets are never committed.