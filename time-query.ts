import { prisma } from "./src/lib/db";

async function timeQuery() {
    console.log("Timing prisma.product.count()...");
    const start = Date.now();
    try {
        const count = await prisma.product.count();
        console.log(`Count: ${count}, Time: ${Date.now() - start}ms`);
    } catch (e) {
        console.error("Query failed after", Date.now() - start, "ms", e);
    }
}

timeQuery();
