
import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { supplierSchema } from "@/lib/validation/supplierSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const denied = await denyUnless("STAFF");
        if (denied) return denied;

        const body = await req.json();
        const validation = supplierSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.format() },
                { status: 400 }
            );
        }

        const data = validation.data;

        const supplier = await prisma.supplier.create({
            data: {
                id: crypto.randomUUID(),
                name: data.name,
                email: data.email,
                phone: data.phone,
                address: data.address,
            },
        });

        return NextResponse.json(supplier, { status: 201 });
    } catch (error) {
        console.error("Error creating supplier:", error);
        return NextResponse.json(
            { error: "Failed to create supplier" },
            { status: 500 }
        );
    }
}
