import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      displayName: string;
      role: string;
      token: string;
    } & DefaultSession["user"];
    token: string;
    error?: string;
  }

  interface User extends DefaultUser {
    userId: string;
    displayName: string;
    role: string;
    token: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
    displayName: string;
    role: string;
    token: string;
    error?: string;
    backendTokenExpiry?: number;
  }
}
