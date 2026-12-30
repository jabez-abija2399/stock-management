import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { supplierSchema } from "@/lib/validation/supplierSchema";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function PUT(req: Request) {
  try {
    const denied = await denyUnless("STAFF");
    if (denied) return denied;

    const body = await req.json();
    const result =  supplierSchema
      .extend({ id: z.string().uuid() })
      .safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.format() },
        { status: 400 }
      );
    }

    const { id, ...data } = result.data;

    const supplier = await prisma.supplier.update({
      where: { id },
      data: {
        ...data,
      },
    });

    return NextResponse.json(supplier);
  } catch (error) {
    console.error("Error updating supplier:", error);
    return NextResponse.json(
      { error: "Failed to update supplier" },
      { status: 500 }
    );
  }
}
