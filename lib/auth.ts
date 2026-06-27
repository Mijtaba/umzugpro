import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "E-Mail und Passwort",
      credentials: { email: { label: "E-Mail", type: "email" }, password: { label: "Passwort", type: "password" } },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        if (!rateLimit(`login:${parsed.data.email}`, 10, 15 * 60 * 1000).allowed) return null;
        const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, include: { company: true } });
        if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return null;
        if (!user.active) return null;
        if (!user.platformRole && user.company?.status !== "APPROVED") return null;
        return {
          id: user.id, name: user.name, email: user.email, role: user.companyRole || user.platformRole || user.role,
          companyId: user.companyId || "", platformRole: user.platformRole, companyRole: user.companyRole,
          companyStatus: user.company?.status || null, active: user.active
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id; token.role = user.role; token.companyId = user.companyId;
        token.platformRole = user.platformRole; token.companyRole = user.companyRole;
        token.companyStatus = user.companyStatus; token.active = user.active;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id); session.user.role = String(token.role);
        session.user.companyId = String(token.companyId || ""); session.user.platformRole = token.platformRole;
        session.user.companyRole = token.companyRole; session.user.companyStatus = token.companyStatus;
        session.user.active = Boolean(token.active);
      }
      return session;
    }
  },
  events: {
    async signIn({ user }) {
      const typed = user as typeof user & { companyId?: string };
      await prisma.auditLog.create({ data: { companyId: typed.companyId || null, userId: user.id, action: "LOGIN", entityType: "User", entityId: user.id, details: user.email || undefined } }).catch(() => undefined);
    }
  }
};
