<div align="center">

![VYDHYA 2.0](docs/cover.png)

# VYDHYA 2.0 — Hospital Management System

**A Class XII school project, rebuilt from scratch as a live, full-stack web application.**

[**Live demo**](https://vydhya.netlify.app) · [Backend API docs](https://vydhya-2-0.onrender.com/docs) · [Contact me](www.linkedin.com/in/alaghari-saipreetam)

![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38BDF8?logo=tailwindcss&logoColor=white)

</div>

> **Demo project.** Every patient and doctor in the live site is fictional.
> Please do not enter real patient information, and do not use free hosting for real medical records.

---

## Try it in 10 seconds

1. Open **https://vydhya.netlify.app**
2. Click **Continue as Guest (view only)**

The first load can take up to a minute: the free backend server sleeps when nobody is using it.
Guests can explore everything but cannot add, edit or delete. Admin access is private.

## What it does

| Area               | Features                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| **Dashboard**      | Live totals for patients, doctors and appointments, plus a real weekly-admissions chart            |
| **Patients**       | Add, view, edit, delete, search and paginate                                                       |
| **Doctors**        | Same, with specialty, experience and availability (Active / On Leave / Inactive)                   |
| **Appointments**   | Book with a real patient and doctor, filter by status, edit status from the edit form              |
| **Settings**       | Change profile and password (admin), light / dark theme                                            |
| **Access control** | **Admin** can change data. **Guest** is read-only, enforced by the server, not just hidden buttons |

## How it is built

```mermaid
flowchart LR
    A[React + Vite + Tailwind<br/>Netlify] -- HTTPS + JWT --> B[FastAPI<br/>Render]
    B -- SQLAlchemy --> C[(PostgreSQL<br/>Supabase)]
```

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Recharts
- **Backend:** FastAPI, SQLAlchemy, JWT (python-jose), bcrypt password hashing
- **Database:** PostgreSQL in production, SQLite for zero-setup local use (MySQL also works)
- **Roles:** the JWT carries a `role` (`admin` or `guest`). Every route that changes data requires `admin`.

### Security notes

- Passwords are hashed with bcrypt, never stored in plain text
- All data routes need a valid token; guests get `403` on any write
- CORS only allows the websites listed in `ALLOWED_ORIGINS`
- Not built yet: rate limiting, audit logs, multi-hospital data separation

---

## Run it on your computer

You need Node.js 20+ and Python 3.11+.

**Backend** (Windows commands; on Mac/Linux use `python3` and `source venv/bin/activate`)

```bash
cd backend
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env          # then edit SECRET_KEY
python seed.py                  # creates tables + the first admin account
python seed_demo.py             # optional: 12 doctors, 20 patients, 14 appointments
python -m uvicorn app.main:app --reload
```

**Frontend** (in a second terminal)

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

> `seed.py` creates `admin@vydhya.com` with the password `Admin@123`.
> **Change it straight away** in Settings → Change Password, and never keep the default on a public site.

---

## Deploy your own copy (free)

You will have your own database, your own admin account, and your own empty hospital.
Free-tier services change their limits, so check each one's current terms.

### 1. Database — Supabase

1. Create a project at supabase.com. Choose a password with **letters and numbers only**.
2. Click **Connect**, choose **Session pooler**, and copy the address. Put your password in place of the placeholder.
3. On your computer, point the backend at it and create the tables:
   ```bash
   cd backend
   venv\Scripts\activate
   set DATABASE_URL=postgresql://...your address...
   python seed.py
   ```
4. In the Supabase **SQL Editor**, turn on row-level security for the four tables:
   ```sql
   alter table public.admin_users enable row level security;
   alter table public.doctors enable row level security;
   alter table public.patients enable row level security;
   alter table public.appointments enable row level security;
   ```

### 2. Backend — Render

Create a **Web Service** from your fork of this repository.

| Setting        | Value                                              |
| -------------- | -------------------------------------------------- |
| Root Directory | `backend`                                          |
| Build Command  | `pip install -r requirements.txt`                  |
| Start Command  | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

| Environment variable          | Value                                   |
| ----------------------------- | --------------------------------------- |
| `DATABASE_URL`                | your Supabase Session pooler address    |
| `SECRET_KEY`                  | a long random text                      |
| `ALGORITHM`                   | `HS256`                                 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440`                                  |
| `ALLOWED_ORIGINS`             | your Netlify address, no trailing slash |
| `PYTHON_VERSION`              | `3.12.8`                                |

Check `https://YOUR-SERVICE.onrender.com/health` — it should say `{"status":"ok"}`.

### 3. Frontend — Netlify

Import your fork. Base directory `frontend`, build command `npm run build`, publish directory `dist`.

| Environment variable    | Value                                  |
| ----------------------- | -------------------------------------- |
| `VITE_API_BASE_URL`     | your Render address, no trailing slash |
| `NODE_VERSION`          | `22`                                   |
| `VITE_CONTACT_LINKEDIN` | optional: your LinkedIn link           |

### 4. Keep it awake (optional)

Free servers sleep. A free monitor such as UptimeRobot can visit `/health` every 5 minutes.

---

## Roadmap — Version 3

- Separate workspaces so each clinic gets its own private data
- Patient login with a patient ID, and a "my appointments" view
- Fee structure and doctor availability calendar
- Google sign-in
- Audit log of who changed what

## About the project

VYDHYA began as a Class XII Computer Science project (Python, Tkinter and MySQL) at
Sri Sathya Sai Institute of Educare, Chromepet, built by a team of three.
Version 2.0 is a full rebuild: new architecture, real authentication, roles, cloud deployment.

**Contact:** [LinkedIn](www.linkedin.com/in/alaghari-saipreetam) · Issues and suggestions are welcome.
