import { prisma } from "@/lib/db";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
    try{
        const { name, email, password, role } = await req.json();

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return new Response("User already exists", { status: 400 });    
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: { name, email, password: hashedPassword, role },
        });

        return new Response(JSON.stringify(newUser), { status: 201  });

    } catch (error) {
        console.error("Failed to register user", error)
        return new Response("Internal server error", { status: 500 });
    }
}