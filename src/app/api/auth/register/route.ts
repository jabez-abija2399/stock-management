/**
 * API Route: POST /api/auth/register
 * 
 * Purpose: Register a new user in the system
 * Authentication: Not required (public endpoint)
 */

import { prisma } from "@/lib/db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { z } from "zod";

const registerSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const validation = registerSchema.safeParse(body);

        if (!validation.success) {
            const errorMessage = validation.error.errors[0].message;
            return NextResponse.json({ error: errorMessage }, { status: 400 });
        }

        const { name, email, password } = validation.data;

        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return NextResponse.json({ error: "User already exists" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                // Public sign-up is read-only. A super admin raises the role in Settings.
                role: "VIEWER",
                updatedAt: new Date(),
            },
        });

        const userResponse = {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            createdAt: newUser.createdAt,
        };

        return NextResponse.json(userResponse, { status: 201 });

    } catch (error) {
        console.error("Failed to register user", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}