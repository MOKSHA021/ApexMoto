import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import axios from "axios";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing credentials");
        }
        try {
          const apiUrl = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
          const res = await axios.post(`${apiUrl}/api/v1/auth/login`, {
            email: credentials.email,
            password: credentials.password
          });

          if (res.status === 200 && res.data?.token) {
            return {
              id: res.data.userId,
              userId: res.data.userId,
              email: res.data.email,
              displayName: res.data.displayName,
              role: res.data.role,
              token: res.data.token,
              name: res.data.displayName
            };
          }
          return null;
        } catch (error: unknown) {
          const message = axios.isAxiosError(error) ? error.response?.data?.message || "Invalid email or password" : "Invalid email or password";
          throw new Error(message);
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.userId;
        token.displayName = user.displayName;
        token.role = user.role;
        token.token = user.token;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.userId;
        session.user.displayName = token.displayName;
        session.user.role = token.role;
        session.user.token = token.token;
        session.token = token.token;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login"
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60
  },
  secret: process.env.NEXTAUTH_SECRET || "development-secret-key-apexmoto-2026"
});

export { handler as GET, handler as POST };
