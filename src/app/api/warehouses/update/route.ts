import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { warehouseSchema } from "@/lib/validation/warehouseSchema";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function PUT(req: Request) {
  try {
    const denied = await denyUnless("STAFF");
    if (denied) return denied;

    const body = await req.json();
    const result =  warehouseSchema
      .extend({ id: z.string().uuid() })
      .safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.format() },
        { status: 400 }
      );
    }

    const { id, ...data } = result.data;

    const warehouse = await prisma.warehouse.update({
      where: { id },
      data: {
        ...data,
      },
    });

    return NextResponse.json(warehouse);
  } catch (error) {
    console.error("Error updating warehouse:", error);
    return NextResponse.json(
      { error: "Failed to update warehouse" },
      { status: 500 }
    );
  }
}
