import { prisma } from "@/lib/db";
import { productSchema } from "@/lib/validation/productSchema";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function PUT(req: Request) {
  try {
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

    const { id, categoryId, supplierId, warehouseId, ...data } = result.data;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...data,
        category: { connect: { id: categoryId } },
        supplier: { connect: { id: supplierId } },
        warehouse: { connect: { id: warehouseId } },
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
