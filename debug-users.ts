import { prisma } from "./src/lib/db";

async function listUsers() {
    const users = await prisma.user.findMany({
        select: { email: true, name: true, role: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 5
    });
    console.log("Recent Users:");
    users.forEach(u => console.log(`- ${u.email} (${u.name}) created at ${u.createdAt}`));
}

listUsers();
