# D-i-F Property Care Website

A full-stack property management website built with Next.js, Prisma, and NextAuth.js.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: NextAuth.js (Credentials provider)
- **Form Handling**: React Hook Form + Zod

## Getting Started

1. **Install dependencies**
```bash
npm install
```

2. **Set up environment variables**
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

3. **Set up Prisma**
```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

4. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Admin Access

- Admin login: `/admin/login`
- Default admin credentials (from `.env`):
  - Email: `admin@difpropertycare.rw`
  - Password: `admin123`
