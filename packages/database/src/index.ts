import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

/** Bump when Prisma models change so Next.js HMR drops a stale global client. */
const PRISMA_CLIENT_EPOCH = "floor-plan-v1";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaEpoch?: string;
};

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function getPrismaClient() {
  const cached = globalForPrisma.prisma;
  const epochOk = globalForPrisma.prismaEpoch === PRISMA_CLIENT_EPOCH;
  const hasFloorDelegate =
    cached != null &&
    typeof (cached as { restaurantFloor?: { findMany?: unknown } }).restaurantFloor
      ?.findMany === "function";

  if (cached && epochOk && hasFloorDelegate) {
    return cached;
  }

  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaEpoch = PRISMA_CLIENT_EPOCH;
  }
  return client;
}

export const prisma = getPrismaClient();

export { PrismaClient } from "./generated/prisma/client";
export type * from "./generated/prisma/client";
export * from "./services/index";
