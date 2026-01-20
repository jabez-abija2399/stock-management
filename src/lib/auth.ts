import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcrypt";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { Adapter } from "next-auth/adapters";
import { prisma } from "./db";

export const authOptions: NextAuthOptions = {
    // adapter: PrismaAdapter(prisma) as Adapter,
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },

            async authorize(credentials) {
                console.log("[AUTH DEBUG] Attempt for:", credentials?.email);
                if (!credentials?.email || !credentials?.password) {
                    console.log("[AUTH DEBUG] Missing credentials");
                    return null;
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email },
                });

                if (!user) {
                    console.log("[AUTH DEBUG] User not found:", credentials.email);
                    return null;
                }

                console.log("[AUTH DEBUG] User found, comparing passwords...");
                const passwordsMatch = await compare(credentials.password, user.password);

                if (!passwordsMatch) {
                    console.log("[AUTH DEBUG] Password mismatch for:", credentials.email);
                    return null;
                }

                console.log("[AUTH DEBUG] Success for:", user.email);
                return user;
            },
        }),
    ],

    // session: { strategy: "jwt" },
    // pages: {
    //     signIn: "/login",
    // },
    // // callbacks: {
    // //     async session({ session, token }) {
    // //         if (token.sub && session.user) {
    // //             session.user.id = token.sub;
    // //         }
    // //         return session;
    // //     },
    // // }
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.role = user.role;
                token.id = user.id;
            }
            if (trigger === "update" && session) {
                return { ...token, ...session }
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user && token.sub) {
                session.user.id = token.sub;

                // Fetch latest user data from DB to ensure image/role are fresh
                const user = await prisma.user.findUnique({
                    where: { id: token.sub },
                    select: { image: true, role: true, name: true }
                });

                if (user) {
                    session.user.image = user.image;
                    session.user.role = user.role as string;
                    session.user.name = user.name;
                }
            }
            return session;
        },
    },
    session: { strategy: "jwt" },
    pages: { signIn: "/auth/login" },
};