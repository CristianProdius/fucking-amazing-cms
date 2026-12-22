# Admin dev loop

How to run the v4 admin from source against a throwaway Postgres.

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

The admin is at `http://localhost:3300/admin`. Log in as `dev@payloadcms.com` with password `test`. `_community` logs in by itself; `audiviz` shows the login form already filled in.

## Things that will bite you

- **The dev server and the tests drop every table** in the database `POSTGRES_URL` points to. Never point it at a database you want to keep.
- **Always set `POSTGRES_URL`.** Without it Payload uses port 5433, which belongs to another project on this machine.
- **Do not use `pnpm docker:start` or `pnpm docker:clean`.** The first also wants port 5433.
- **`pnpm test:e2e` reuses whatever already listens on `PORT`** (3000 if unset) and sends it a database reset. Check with `lsof -nP -iTCP:3300 -sTCP:LISTEN` first. A failed run can leave its own server behind; stop that one with Ctrl+C or `kill <pid>`.
- **Running a suite edits tracked files**: `tsconfig.base.json` always, and `test/_community/payload-types.ts` when the database is Postgres. Restore both before you commit:

  ```bash
  git restore tsconfig.base.json test/_community/payload-types.ts
  ```

- **Generate `test/audiviz/payload-types.ts` with the Postgres variables set.** Postgres IDs are numbers and MongoDB IDs are strings, so the other setting rewrites the file.
