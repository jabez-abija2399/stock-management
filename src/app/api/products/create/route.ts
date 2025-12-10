import { prisma } from "@/lib/db";
import { productSchema } from "@/lib/validation/productSchema";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validation = productSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.format() },
        { status: 400 }
      );
    }

    const data = validation.data;
    const product = await prisma.product.create({ data: {
      name: data.name,
      sku: data.sku,
      price: data.price,  
      quantity: data.quantity,
      categoryId: data.categoryId,
      supplierId: data.supplierId,
      warehouseId: data.warehouseId,
      expiryDate: data.expiryDate,
      batchNumber: data.batchNumber,
      barcode: data.barcode,
      
    } });
    
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
