import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import prisma from './prisma';
import bcrypt from 'bcrypt';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        role: { label: 'Role', type: 'text' }, // optional, will try admin/client
      },
      async authorize(credentials) {
        console.log('[NextAuth] Authorize function called with credentials:', {
          email: credentials?.email,
          passwordProvided: !!credentials?.password,
          role: credentials?.role
        });

        if (!credentials?.email || !credentials?.password) {
          console.log('[NextAuth] Missing email or password');
          return null;
        }

        // Try admin first if role is admin or not specified
        let user: any = null;

        if (credentials.role === 'admin' || !credentials.role) {
          const admin = await prisma.admin.findUnique({
            where: { email: credentials.email },
          });
          if (admin) {
            user = { ...admin, role: 'admin' };
          }
        }

        if (!user) {
          // Try client
          const client = await prisma.client.findUnique({
            where: { email: credentials.email },
          });
          if (client) {
            user = { ...client, role: 'client' };
          }
        }

        if (!user) {
          console.log('[NextAuth] No user found with email:', credentials.email);
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          console.log('[NextAuth] Invalid password for user:', credentials.email);
          return null;
        }

        console.log('[NextAuth] Password valid, returning user');

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        (token as any).role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        (session.user as any).role = (token as any).role;
      }
      return session;
    },
  },
};
