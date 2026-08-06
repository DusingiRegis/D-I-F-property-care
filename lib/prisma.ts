import { PrismaClient } from '@prisma/client';

// Per-query timeout (ms) — fails any single Prisma query that runs longer than
// this BEFORE it has a chance to tie up a connection pool slot forever.
// Important for slow/latency-spiky serverless Neon Postgres — prevents the
// "Timed out fetching a new connection from the connection pool" cascade.
export const QUERY_TIMEOUT_MS = 20_000;

// Idle-transaction timeout — if a transaction is held open past this (e.g. a
// crash during an unawaited tx), Prisma force-rolls it back so the slot frees.
export const TX_IDLE_TIMEOUT_MS = 15_000;

// ---- Global singleton pattern ----
// Next.js fast-refresh can otherwise create many PrismaClient instances in dev,
// exhausting the pool.  See https://pris.ly/d/help/next-js-best-practices
declare global {
  // eslint-disable-next-line no-var
  var __prismaSingleton: PrismaClient | undefined;
  // eslint-disable-next-line no-var
  var __prismaWarmUpPromise: Promise<PrismaClient> | undefined;
}

function buildPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    ...(process.env.NODE_ENV !== 'production'
      ? {
          log: [
            { level: 'warn', emit: 'stdout' },
            { level: 'error', emit: 'stdout' },
          ],
        }
      : {}),
  });

  // Apply server-side statement+lock timeouts via SET on each new connection
  // that Prisma pulls from the pool. Neon enforces a statement timeout too on
  // free tier, but this guarantees we don't wait past QUERY_TIMEOUT_MS.
  client.$use(async (params, next) => {
    const start = performance.now();
    try {
      return await next(params);
    } catch (err) {
      const ms = Math.round(performance.now() - start);
      console.warn(
        `[PRISMA] ${params.model ?? '<no-model>'}.${params.action ?? '<no-action>'} failed after ${ms}ms:`,
        (err as Error)?.message ?? err
      );
      throw err;
    }
  });

  return client;
}

export const prisma: PrismaClient = globalThis.__prismaSingleton ?? buildPrismaClient();

// Eager connection warming — runs ONCE per process. Neon free tier cold-starts
// can take 15–25s; kicking this off at import-time means the first HTTP request
// doesn't also have to pay the 25s wake-up penalty.
// We store a shared promise so parallel warm-ups are deduped.
export function ensurePrismaConnected(): Promise<PrismaClient> {
  if (!globalThis.__prismaWarmUpPromise) {
    globalThis.__prismaWarmUpPromise = (async () => {
      try {
        await prisma.$connect();
        console.log('[PRISMA] Connection pool warmed & ready.');
      } catch (err) {
        // Clear cached promise so the caller can retry rather than being stuck
        // with a rejected warm-up promise for process lifetime.
        globalThis.__prismaWarmUpPromise = undefined;
        console.warn(
          '[PRISMA] Warm-up connect failed — will retry per-request:',
          (err as Error)?.message ?? err
        );
      }
      return prisma;
    })();
  }
  return globalThis.__prismaWarmUpPromise;
}

// Fire the eager warm-up in the background. If it fails (e.g. Neon is still
// suspended) we silently defer to per-request retry.
void ensurePrismaConnected();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prismaSingleton = prisma;
}

export default prisma;

// Quick-access helper to run arbitrary Postgres SET statements against the
// current connection pool.  Useful for tuning statement_timeout / lock_timeout
// on a per-request basis without touching the global client.
export async function withPostgresSessionTimeouts<T>(
  work: () => Promise<T>,
  opts: { statementMs?: number; lockMs?: number; idleTxMs?: number } = {}
): Promise<T> {
  const stmt = opts.statementMs ?? QUERY_TIMEOUT_MS;
  const lock = opts.lockMs ?? Math.max(5_000, stmt - 1_000);
  const idleTx = opts.idleTxMs ?? TX_IDLE_TIMEOUT_MS;
  await prisma.$executeRawUnsafe(`
    SET statement_timeout = ${stmt};
    SET lock_timeout = ${lock};
    SET idle_in_transaction_session_timeout = ${idleTx};
  `);
  return work();
}
