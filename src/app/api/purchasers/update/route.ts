import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { purchaserSchema } from "@/lib/validation/purchaserScema";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function PUT(req: Request) {
  try {
    const denied = await denyUnless("STAFF");
    if (denied) return denied;

    const body = await req.json();
    const result =  purchaserSchema
      .extend({ id: z.string().uuid() })
      .safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.format() },
        { status: 400 }
      );
    }

    const { id, ...data } = result.data;

    const purchaser = await prisma.purchaser.update({
      where: { id },
      data: {
        ...data,
      },
    });

    return NextResponse.json(purchaser);
  } catch (error) {
    console.error("Error updating purchaser:", error);
    return NextResponse.json(
      { error: "Failed to update purchaser" },
      { status: 500 }
    );
  }
}
