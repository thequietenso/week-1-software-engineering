# Power Learn Project (PLP)
# Full-Stack Development: React & NestJS
## Week 1 Teaching Guide
### Foundations – TypeScript, NestJS Architecture & Prisma Data Modeling

**From curious to confident in 6 intense weeks.**  
**#1MillionDevs4Africa**

---

### How to Use This Guide (For Facilitators & Self-Learners)

This is a complete, ready-to-teach pack for Week 1. It contains:

- Clear Lesson Notes (plain language first)
- Simple case scenarios that run through the whole project
- Term Glossary (zero-jargon)
- Classroom Activity
- Step-by-step setup for **Windows, macOS, and Linux**
- Delivery Checklists + Rubrics (Core vs Stretch)
- Quiz, Daily Checkpoints, and Assignment guidance

Upload the Lesson Notes section to the LMS. Use the rest live in class or as facilitator notes. Keep the original Core / Stretch structure so intensity stays beginner-friendly.

**Retain all PLP branding, logos, and identity in slides, LMS, and printed materials.**

---

### 1. Learning Objectives (What Success Looks Like)

By the end of Week 1 every learner will be able to:

- Explain what NestJS adds on top of plain Node/Express and why its structure exists.
- Set up a NestJS project connected to a hosted PostgreSQL database via Prisma.
- Design a relational data model (Book, Genre, User) in Prisma and migrate it.
- Understand Dependency Injection as Nest’s core idea.
- Trace one request from the browser all the way to the database and back.

**Core Milestone (required):**  
A running NestJS app connected to PostgreSQL via Prisma, with Book, Genre and User models migrated, plus a seed script that inserts at least 10–15 books across 3–4 genres.

**Stretch (optional):** Add a Review model that links Book and User.

---

### 2. Simple Case Scenario (The Story We Tell All Week)

**Meet Adayo and the Community Library**

Adayo is a university student in Nairobi who wants to borrow *The Hobbit*. The library currently uses paper cards and WhatsApp groups. Chaos.

We are building a digital Library Management System for this community library.

- **Books** belong to **Genres** (Fantasy, Science Fiction, etc.).
- **Users** are either **Patrons** (students like Adayo) or **Librarians**.
- Later weeks will add borrowing, reading lists and study-room booking.

Every concept this week answers one question:  
“How do we store books, genres and users in a clean, typed, professional way so the rest of the system can trust the data?”

Keep referring back to Adayo. It makes abstract ideas feel real.

---

### 3. Lesson Notes – Read Before / During Class

#### 3.1 What Is NestJS? (The Structured Way to Build Backends)

NestJS runs on Node.js and uses Express under the hood. What it adds is **structure**.

Instead of you inventing how to organise routes, business logic and database code, Nest gives you three building blocks that every feature uses:

- **Module** → “These pieces belong together”
- **Controller** → “When this URL is hit, call this method”
- **Service** → “Here is the real work (talk to the database, calculate things)”

Think of it like a well-run kitchen:
- Module = the station (grill station, pastry station)
- Controller = the waiter who takes the order
- Service = the chef who actually cooks

Once you learn this shape for “Books”, every other feature (Genres, Users, Borrow Requests) is the exact same shape with different names. That repetition is the superpower.

**Folder shape you will see all course:**
```
library-api/
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   └── books/
│       ├── books.module.ts
│       ├── books.controller.ts
│       └── books.service.ts
```

#### 3.2 Dependency Injection (Nest’s Core Idea)

In normal code you would write `const service = new BooksService()`.  
In Nest you never do that.

You simply declare what you need in the constructor:

```ts
constructor(private prisma: PrismaService) {}
```

Nest looks at the constructor, creates the PrismaService for you (or re-uses the existing one), and hands it in. This is called **Dependency Injection (DI)**.

Why it matters:
- Testing becomes easy (you can give the class a fake database).
- Code stays clean and predictable.
- Large teams can work without stepping on each other.

**Most common beginner error:**  
“Nest can’t resolve dependencies of X”  
→ Almost always means the class is missing `@Injectable()` **or** it is not listed in the module’s `providers` array.

#### 3.3 PostgreSQL + Prisma (Typed Database Layer)

PostgreSQL is a **relational** database. Data lives in tables. Relationships use foreign keys (a Book has a `genreId` that points to a Genre).

Prisma is the translator between TypeScript and PostgreSQL:
1. You write the shape of your data once in `schema.prisma`.
2. You run a migration → Prisma updates the real database. With Prisma 7, run `prisma generate` separately to generate a fully typed client.
3. Your editor now autocompletes every query and catches mistakes before the code runs.

**Mental model:**  
`schema.prisma` is the single source of truth. Change it → migrate → generate → database, types and validation all stay in sync.

Example (simplified):
```prisma
model Genre {
  id    Int    @id @default(autoincrement())
  name  String @unique
  books Book[]
}

model Book {
  id        Int    @id @default(autoincrement())
  title     String
  author    String
  genreId   Int
  genre     Genre  @relation(fields: [genreId], references: [id])
}
```

#### 3.4 The PrismaService Pattern (How We Connect Nest to Prisma)

We wrap Prisma Client in a Nest service so any other service can inject it:

```ts
import "dotenv/config";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is required");
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleInit() {
    await this.$connect();
  }
}
```

This is the **only** place PrismaClient is created. Everywhere else just asks for `PrismaService` in the constructor.

#### 3.5 Tracing One Request End-to-End (The Most Important Mental Model)

When a client calls `GET /books?genreId=2`:

1. Express (inside Nest) receives the HTTP request.
2. Nest matches the URL to `BooksController.findAll`.
3. Nest injects `BooksService` via Dependency Injection.
4. The controller method calls the service.
5. The service runs a Prisma query.
6. Prisma turns it into SQL and talks to PostgreSQL.
7. Rows come back → Prisma turns them into typed objects.
8. Service returns the array → Controller returns it.
9. Nest automatically turns it into JSON and sends the response.

Every feature you build for the rest of the course is this same chain with different names. When something breaks, walk the chain step by step.

---

### 4. Term Glossary (Simple Definitions)

| Term | Simple Meaning | Memory Hook |
|------|----------------|-------------|
| NestJS | A structured way to build Node backends | The organised kitchen |
| Module | Groups related controllers and services | The station in the kitchen |
| Controller | Maps URLs to methods | The waiter |
| Service | Holds the real business logic | The chef |
| Dependency Injection (DI) | Nest creates and hands you the things you need | “I need a chef” → Nest sends the chef |
| `@Injectable()` | Label that says “this class can be injected” | The “available for work” badge |
| Prisma | Typed translator between TypeScript and the database | The bilingual assistant |
| schema.prisma | Single source of truth for your data shape | The blueprint of the library |
| Migration | Command that updates the real database to match the schema | Building the shelves according to the blueprint |
| Foreign Key | A column that points to a row in another table | The “this book belongs to Fantasy” sticker |
| Seed | Script that puts sample data into the empty database | Stocking the library shelves for the first time |

---

### 5. Classroom Activity (20–25 minutes)

**Title:** “Build the Library Blueprint Together”

1. Project the empty `schema.prisma` on the screen.
2. Ask the class: “What information do we need about a book?” (title, author, ISBN, how many copies…).
3. Ask: “What information do we need about a genre?”
4. Ask: “How are books and genres related?” → introduce foreign key naturally.
5. Live-code the models together (Genre first, then Book with `genreId`).
6. Ask: “What about users? What roles exist?” → add the Role enum and User model.
7. Run `npx prisma migrate dev --config prisma7.config.ts`, then `npx prisma generate --config prisma7.config.ts` live and show the new tables in Prisma Studio.
8. Celebrate: “We just designed the foundation of the entire product.”

This activity makes the abstract concrete and builds ownership.

---

### 6. Step-by-Step Setup (Windows / macOS / Linux)

**Prerequisites for everyone**
- Node.js LTS (20 or 22) → https://nodejs.org
- A free hosted PostgreSQL database (recommended: Neon.tech or Supabase.com – no local install needed)
- Git + GitHub account
- A code editor (VS Code recommended)

#### A. Install Node.js
- **Windows**: Download the LTS installer from nodejs.org and run it. Open a new PowerShell or Command Prompt and check: `node -v` and `npm -v`.
- **macOS**: Same installer, or `brew install node` if you use Homebrew.
- **Linux (Ubuntu/Debian)**:  
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```

#### B. Install Nest CLI (all platforms)
```bash
npm install -g @nestjs/cli@11
```

#### C. Create the project
```bash
nest new library-api
cd library-api
```
Choose **npm** when asked. If a module/test prompt appears, select **CJS with Jest**. Use Node.js 24 LTS (24.11+). Do not recreate an existing project.

For the existing project only, align the Nest runtime and testing packages before adding dependencies:
```bash
npm install @nestjs/common@11 @nestjs/core@11 @nestjs/platform-express@11 @nestjs/testing@11
```
Keep these four packages on the same major version. The CLI and schematics are development tools; do not use their version numbers as evidence that runtime packages are compatible.

#### D. Install Prisma
```bash
npm install -D prisma@7.10.1 tsx @types/pg
npm install @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 pg dotenv
# Fresh project only; skip init when prisma/schema.prisma already exists.
npx prisma init --datasource-provider postgresql
```

#### E. Create a free PostgreSQL database
1. Go to neon.tech or supabase.com and sign up.
2. Create a new project.
3. Copy the connection string (it looks like `postgresql://user:password@host/db?sslmode=require`).
4. Paste it into the `.env` file as:
   ```
   DATABASE_URL="your-connection-string-here"
   ```

#### F. Define the schema & migrate
Edit `prisma/schema.prisma` with the Book, Genre and User models (see Assignment section).
```bash
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

// Get a free hosted Postgres database in seconds: `npx create-db`

generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum Role {
  PATRON
  LIBRARIAN
}
 
model User {
  id       Int    @id @default(autoincrement())
  email    String @unique
  password String
  role     Role   @default(PATRON)
}
 
model Genre {
  id    Int    @id @default(autoincrement())
  name  String @unique
  slug  String @unique
  books Book[]
}
 
model Book {
  id              Int      @id @default(autoincrement())
  title           String
  author          String
  isbn            String   @unique
  description     String
  coverImage      String?
  totalCopies     Int      @default(1)
  availableCopies Int      @default(1)
  genreId         Int
  genre           Genre    @relation(fields: [genreId], references: [id])
  createdAt       DateTime @default(now())
}
```

Then run:
```bash
npx prisma validate --config prisma7.config.ts
npx prisma migrate dev --name init --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

If the project already has an `init` migration and `schema.prisma` was updated afterward, do not create another migration named `init`. Run:

```bash
npx prisma validate --config prisma7.config.ts
npx prisma migrate dev --name sync_library_schema --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

`migrate dev` updates the database, while `generate` refreshes the TypeScript client in `generated/prisma`. Prisma 7 requires these as separate commands.

#### G. Create PrismaService
Create `src/prisma/prisma.service.ts` with the code shown in Lesson Notes. Also create a PrismaModule if following Nest conventions and export the service.

```ts
import "dotenv/config";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required");
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const adapter = new PrismaPg({ connectionString });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }
}
```

#### H. Seed data
Create `prisma/seed.ts`, add the sample books, 
```ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const genreNames = ["Fantasy", "Science Fiction", "Mystery", "Biography"];
  const genres = await Promise.all(
    genreNames.map((name) =>
      prisma.genre.create({
        data: { name, slug: name.toLowerCase().replace(/\s+/g, "-") },
      }),
    ),
  );
 
  const sampleBooks = [
    { title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy" },
    { title: "Dune", author: "Frank Herbert", genre: "Science Fiction" },
    { title: "The Big Sleep", author: "Raymond Chandler", genre: "Mystery" },
    { title: "Educated", author: "Tara Westover", genre: "Biography" },
    // ...continue until you have 15+ books across the 4 genres
  ];
 
  for (const book of sampleBooks) {
    const genre = genres.find((g) => g.name === book.genre);
    if (!genre) {
      throw new Error(`Genre "${book.genre}" not found for book "${book.title}"`);
    }

    await prisma.book.create({
      data: {
        title: book.title,
        author: book.author,
        isbn: `978${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        description: `${book.title} by ${book.author}.`,
        totalCopies: 3,
        availableCopies: 3,
        genreId: genre.id,
      },
    });
  }
}
 
main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

Then run:
```bash
npx prisma generate --config prisma7.config.ts
npx prisma db seed --config prisma7.config.ts
npm run build
npm run lint
npm test -- --runInBand
npx prisma studio --config prisma7.config.ts
```

The seed must finish successfully before data appears in Prisma Studio. If Studio opens but tables are empty, check the seed output rather than assuming Studio failed.

#### I. Start the server
```bash
npm run start:dev
```

You should see the Nest welcome message. Success!

---

#### J. Prisma 7 configuration and complete blueprint schema

Run backend commands from `Library/library-api`. The blueprint calls this folder `api`; both names refer to the backend. The frontend will be `Library/client`.

Use one config file. This project already uses `prisma7.config.ts`; keep that name and pass `--config prisma7.config.ts` for every Prisma CLI command. A new project may generate `prisma.config.ts`: rename it to `prisma7.config.ts` for these instructions, rather than maintaining two configs.

```ts
// prisma7.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: { url: env("DATABASE_URL") },
});
```

The lesson's earlier schema is deliberately simplified. For the assignment, use the blueprint's full fields below. Prisma 7 keeps the URL in the config, not the schema. `password` stores a bcrypt hash, never a plain-text password. Use `PATRON` and `LIBRARIAN` consistently in Weeks 2–6; the earlier suggested `USER`/`ADMIN` and `passwordHash` names do not match the blueprint.

```prisma
generator client {
  provider     = "prisma-client"
  output       = "../generated/prisma"
  moduleFormat = "cjs"
}

datasource db {
  provider = "postgresql"
}

enum Role {
  PATRON
  LIBRARIAN
}

model User {
  id       Int    @id @default(autoincrement())
  email    String @unique
  password String
  role     Role   @default(PATRON)
}

model Genre {
  id    Int    @id @default(autoincrement())
  name  String @unique
  slug  String @unique
  books Book[]
}

model Book {
  id              Int      @id @default(autoincrement())
  title           String
  author          String
  isbn            String   @unique
  description     String
  coverImage      String?
  totalCopies     Int      @default(1)
  availableCopies Int      @default(1)
  genreId         Int
  genre           Genre    @relation(fields: [genreId], references: [id])
  createdAt       DateTime @default(now())
}
```

If `init` already ran, keep the existing migration and create a new one with `npx prisma migrate dev --name sync_library_schema --config prisma7.config.ts`, then run `npx prisma generate --config prisma7.config.ts`. Review warnings about existing data; adding required fields or replacing enum values may require a data migration. Do not reset a populated database just to bypass a warning.

For the service above, keep the generated output at `generated/prisma` and `moduleFormat = "cjs"`, then regenerate. Create and import a PrismaModule:

```ts
// src/prisma/prisma.module.ts
import { Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Module({ providers: [PrismaService], exports: [PrismaService] })
export class PrismaModule {}
```

Add `PrismaModule` to the `imports` of AppModule and each feature module whose services inject PrismaService. Do not register another PrismaService instance in every feature module.

In `prisma/seed.ts`, use the same adapter as the service, with the seed-relative client path:

```ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  // Add the blueprint's genre/book inserts here, including unique slug and isbn.
  // Assignment submission: at least 15 books across at least 4 genres.
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
```

This is the seed connection wrapper, not a completed seed. Fill `main()` before running the seed command. Use upserts on unique fields if you want repeatable seeding. The milestone minimum remains 10 books / 3 genres; the blueprint assignment requires 15 books / 4 genres.

Prisma 7 does not automatically generate the client or seed after `migrate dev`. Run the explicit generate and seed commands in sections F/H. Backend imports in later weeks must use the generated client's relative path (including enums), rather than copying older `@prisma/client` imports from the blueprint.

#### K. Installation and connection troubleshooting

| Symptom | Resolution |
|---------|------------|
| `ERESOLVE` involving Nest common/core/testing | Run the Nest 11 alignment command in section C, then retry the failed installation. Avoid `--force` and `--legacy-peer-deps`. |
| npm reports vulnerabilities | Run `npm audit` and `npm audit --omit=dev` to inspect the affected chains. Commit or back up package files before `npm audit fix`; review its changes, then run `npm run build` and `npm test`. Recheck remaining findings. Do not blindly use `npm audit fix --force`. Counts change with installed versions and advisory updates. |
| P1001 at `db.<project-ref>.supabase.co:5432` | Confirm the project is active. Direct Supabase connections normally require IPv6; use your project's Session pooler on port 5432 if your network only supports IPv4. |
| P1001 persists with the Session pooler | Copy the exact host and username from Supabase's Connect dialog. Check network restrictions and try disconnecting the VPN or using a hotspot. In this project, the VPN blocked the connection. An open TCP port alone does not establish that a database session will work. |
| Password/connection URI problems | Use the database password and URL-encode special characters in it. Use the exact pooler username supplied by Supabase. Never copy a region/host from an example. |
| Prisma config not found / wrong connection loaded | Save `.env`, run from the backend folder, and pass `--config prisma7.config.ts`. An exported shell `DATABASE_URL` can override `.env`; remove an obsolete export. |
| Missing generated client / adapter error | Install the Prisma 7 packages in section D, set the generator as above, run `prisma generate`, and use the PrismaPg constructor shown in the service and seed. |

Supabase remains `provider = "postgresql"`. Set `DATABASE_URL` privately in `.env`; use the Session pooler URI for local IPv4 migration access, not the Transaction pooler on port 6543. Include `sslmode=require` as appropriate for the supplied URI. Keep `.env` ignored and commit only placeholder values in `.env.example`.

Before moving on:

```bash
npm ls @nestjs/common @nestjs/core @nestjs/platform-express @nestjs/testing
npx prisma validate --config prisma7.config.ts
npx prisma migrate status --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npm run build
npm run lint
npm test -- --runInBand
```

If your generated code is outside `src`, inspect `dist` after the build. With this project's `rootDir: "."`, the entry is typically `dist/src/main.js`; make `start:prod` point to the emitted file before deployment.

---

### 7. Delivery Checklists + Rubrics

#### Core Checklist (Must Complete)
- [ ] NestJS project created and running (`npm run start:dev` works)
- [ ] Hosted PostgreSQL connected via `DATABASE_URL`
- [ ] `schema.prisma` contains Role enum, User, Genre and Book models with correct relation
- [ ] Migration applied successfully (`npx prisma migrate dev --config prisma7.config.ts`)
- [ ] PrismaService created, extends PrismaClient, implements OnModuleInit and connects
- [ ] Seed script inserts ≥ 10 books across ≥ 3 genres
- [ ] README has a short “Schema Decisions” section explaining why Book references Genre via foreign key
- [ ] `.env.example` exists (no real secrets committed)

#### Stretch Checklist (Bonus)
- [ ] Review model added (links Book and User)
- [ ] Short note in README comparing relational vs document-style modelling

#### Simple Rubric (for facilitators)

| Criteria | Excellent | Satisfactory | Needs Work |
|----------|-----------|--------------|------------|
| Schema design | Clean models, correct relations, good naming | Models work, minor issues | Missing relations or broken schema |
| Migration & Seed | Migrates cleanly, seed runs, data visible in Studio | Works with small errors | Migration fails or no seed |
| PrismaService | Correct pattern, injectable | Present but incomplete | Missing or wrong |
| Documentation | Clear Schema Decisions explanation | Present but vague | Missing |
| Professionalism | Clean repo, .env.example, no secrets | Mostly clean | Secrets committed or messy structure |

---

### 8. Quiz (5 Questions – Multiple Choice)

1. What does NestJS use under the hood by default for HTTP?  
   A. Deno B. Express C. Django D. Apache

2. What does `@Injectable()` do?  
   A. Makes the class render HTML  
   B. Marks the class available for Dependency Injection  
   C. Connects it to PostgreSQL automatically  
   D. Makes it a controller

3. After `npx prisma migrate dev` followed by `npx prisma generate`, what does Prisma update/generate?  
   A. A React component  
   B. Updated database schema + fully typed client  
   C. A JWT secret  
   D. A Docker container

4. Most common cause of “Nest can’t resolve dependencies of X”?  
   A. Typo in CSS  
   B. Missing `@Injectable()` or missing entry in providers  
   C. Expired JWT  
   D. Missing React key

5. Why does Book use a foreign key (`genreId`) instead of embedding the genre name?  
   A. Prisma forbids embedding  
   B. PostgreSQL is relational – data lives in one place and is referenced  
   C. Foreign keys are optional  
   D. Genres cannot be modelled in Postgres

**Answers:** 1B, 2B, 3B, 4B, 5B

---

### 9. Weekly Assignment Summary

**Title:** Design & Migrate Your Library Schema  

Learners must submit a repo (or folder) containing:

- `api/prisma/schema.prisma` – Role enum, User, Genre, Book with relation
- `api/prisma/seed.ts` – ≥15 books across ≥4 genres recommended
- `api/src/prisma/prisma.service.ts` – correct pattern
- `api/.env.example`
- `README.md` – Schema Decisions section

Use the Step-by-Step Solution from the official blueprint as the answer key (release after deadline or for troubleshooting).

---

### 10. Daily Checkpoints (Ungraded Self-Check)

- Can you explain in one sentence what a NestJS Module does?
- Can you name the two things Nest needs to inject a Service successfully?
- Can you open Prisma Studio and see your seeded books?
- Can you draw (or describe) the nine-step request journey from HTTP call to database and back?

---

**Power Learn Project – Building Africa’s next generation of developers.**  
**#1MillionDevs4Africa**

*End of Week 1 Teaching Guide*

---

### 11. Slide Outline – Week 1 (Suggested 60–75 min)
1. Welcome + PLP identity + Learning Objectives (5 min)
2. Adayo & the Community Library story (3 min)
3. What is NestJS? Kitchen analogy (8 min)
4. Dependency Injection live demo / common error (10 min)
5. Prisma + schema.prisma live coding (12 min)
6. Request journey end-to-end (8 min)
7. Setup walkthrough (Windows / Mac / Linux highlights) (8 min)
8. Classroom Activity: Build the Blueprint (10 min)
9. Core Checklist + Daily Checkpoints + Q&A (5 min)


### Setup references

- [Official course blueprint](https://docs.google.com/document/d/1B1Jd5atK0Nk8RzTedBGuEO3IQgF753RQFf8ZxwbfpQU/edit?tab=t.0) — curriculum, assignment fields and roles.
- [Week 1 setup and troubleshooting](PLP_Week1_Teaching_Guide.md#6-setup-checklist-windows--macos--linux) — shared dependency baseline and Prisma 7 configuration.
- [Prisma 7 upgrade guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7) — driver adapters, client generation and explicit seeding.
- [Supabase database connections](https://supabase.com/docs/guides/database/connecting-to-postgres) — direct and Session pooler connectivity.
