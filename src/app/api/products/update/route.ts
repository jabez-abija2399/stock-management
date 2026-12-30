import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { productSchema } from "@/lib/validation/productSchema";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function PUT(req: Request) {
  try {
    const denied = await denyUnless("STAFF");
    if (denied) return denied;

    const body = await req.json();
    const result = productSchema
      .extend({ id: z.string().uuid() })
      .safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.format() },
        { status: 400 }
      );
    }

    const { id, categoryId, warehouseId, ...data } = result.data;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...data,
        Category: { connect: { id: categoryId } },
        Warehouse: { connect: { id: warehouseId } },
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}
