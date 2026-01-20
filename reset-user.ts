import { prisma } from "./src/lib/db";
import bcrypt from "bcrypt";

async function resetPassword() {
    const email = "demo@demo.com";
    const plainPassword = "password123";
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    await prisma.user.upsert({
        where: { email },
        update: { password: hashedPassword },
        create: {
            email,
            name: "Demo User",
            password: hashedPassword,
            updatedAt: new Date()
        }
    });

    console.log(`Password for ${email} has been reset to: ${plainPassword}`);
}

resetPassword();
