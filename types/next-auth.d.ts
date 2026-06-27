import "next-auth";

declare module "next-auth" {
  interface Session {
    user: { id: string; name?: string | null; email?: string | null; role: string; companyId: string; platformRole?: string | null; companyRole?: string | null; companyStatus?: string | null; active: boolean };
  }
  interface User { role: string; companyId: string; platformRole?: string | null; companyRole?: string | null; companyStatus?: string | null; active: boolean }
}

declare module "next-auth/jwt" {
  interface JWT { id: string; role: string; companyId: string; platformRole?: string | null; companyRole?: string | null; companyStatus?: string | null; active: boolean }
}
