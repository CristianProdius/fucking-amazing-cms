# Admin dev loop

How to run the v4 admin from source against a throwaway Postgres.

`test/audiviz` is a small copy of the AudiViz config: pages with blocks, news, images, PDF documents, contact messages, users with a role and a header and footer global. Content is in Romanian, Russian and English; the admin is in Romanian and English. `seed.ts` holds the sample content.

## One-time setup

```bash
nvm install 24.22.3
nvm use 24.22.3
pnpm install
pnpm exec playwright install chromium
```

`pnpm install` and `pnpm build:core` must have run once. After that, changes in `packages/*/src` are picked up without a build.

## Database

| Setting   | Value                                                          |
| --------- | -------------------------------------------------------------- |
| Container | `audiviz-admin-dev-db`                                         |
| Port      | `5445` on `127.0.0.1` (use the next free port if it is taken)  |
| Database  | `payload_fork_admin`                                           |
| URL       | `postgres://payload:payload@127.0.0.1:5445/payload_fork_admin` |

```bash
lsof -nP -iTCP:5445 -sTCP:LISTEN   # no output means the port is free
docker run -d --name audiviz-admin-dev-db \
  -e POSTGRES_USER=payload -e POSTGRES_PASSWORD=payload -e POSTGRES_DB=payload_fork_admin \
  -p 127.0.0.1:5445:5432 postgres:16-alpine
```

Start it again later with `docker start audiviz-admin-dev-db`. Remove it with `docker rm -f audiviz-admin-dev-db`; nothing in it is worth keeping.

## Every shell

```bash
nvm use 24.22.3
export PAYLOAD_DATABASE=postgres
export POSTGRES_URL=postgres://payload:payload@127.0.0.1:5445/payload_fork_admin
export PORT=3300
```

## Commands

| Task                    | Command                                                     |
| ----------------------- | ----------------------------------------------------------- |
| Payload's sample config | `pnpm dev _community`                                       |
| AudiViz config          | `pnpm dev audiviz`                                          |
| Integration tests       | `pnpm test:int audiviz`                                     |
| Browser tests           | `pnpm test:e2e audiviz`                                     |
| Generated types         | `pnpm dev:generate-types audiviz`                           |
| Unit tests, one package | `pnpm exec vitest run --project unit packages/translations` |

The admin is at `http://localhost:3300/admin`. Log in as `dev@payloadcms.com` with password `test`. `_community` logs in by itself; `audiviz` shows the login form already filled in. If port 3300 is busy, `pnpm dev` moves to the next free port and prints it.

The database is dropped and seeded again on every start, and schema changes are pushed automatically, so this loop has no migrations.

After every change to the config, collections or globals in `test/audiviz`, regenerate the types and commit the result.

## Things that will bite you

- **The dev server and the tests drop every table** in the database `POSTGRES_URL` points to. Never point it at a database you want to keep.
- **Always set `POSTGRES_URL`.** Without it Payload tries `DATABASE_URL`, then port 5433, which belongs to another project on this machine. Whichever it finds is the database that gets dropped.
- **Do not use `pnpm docker:start` or `pnpm docker:clean`.** The first also wants port 5433.
- **`pnpm test:e2e` reuses whatever already listens on `PORT`** (3000 if unset) and sends it a database reset. Check with `lsof -nP -iTCP:3300 -sTCP:LISTEN` first. A failed run can leave its own server behind. It is detached from the terminal, so Ctrl+C does not reach it: use the PID from `lsof` and run `kill <pid>`.
- **Running a suite edits tracked files.** `pnpm dev audiviz`, and `pnpm test:e2e audiviz` which starts it, change `tsconfig.base.json`. On Postgres, `pnpm test:int` (any suite) and `pnpm dev _community` change `test/_community/payload-types.ts`. Restore both before you commit; `release.sh` refuses to run on a dirty tree:

  ```bash
  git restore tsconfig.base.json test/_community/payload-types.ts
  ```

  `node scripts/reset-tsconfig.js` also resets the config path in `tsconfig.base.json`.

- **Generate `test/audiviz/payload-types.ts` with the Postgres variables set.** Postgres IDs are numbers and MongoDB IDs are strings, so the other setting rewrites the file.
