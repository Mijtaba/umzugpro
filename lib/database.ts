import { prisma } from "@/lib/prisma";

export async function getUserCount(): Promise<number | null> {
  try {
    return await prisma.user.count();
  } catch (error) {
    console.error("Database connection failed:", error);
    return null;
  }
}
