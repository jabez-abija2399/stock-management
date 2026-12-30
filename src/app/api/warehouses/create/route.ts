import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { warehouseSchema } from "@/lib/validation/warehouseSchema";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try { 
    const denied = await denyUnless("STAFF");
    if (denied) return denied;

    const body = await req.json();
    const validation = warehouseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.format() },
        { status: 400 }
      );
    }

    const data = validation.data;
    const warehouse = await prisma.warehouse.create({ data: {
      name: data.name,
      location: data.location,

      
    } });
    
    return NextResponse.json(warehouse, { status: 201 });
  } catch (error) {
    console.error("Error creating warehouse:", error);
    return NextResponse.json(
      { error: "Failed to create warehouse" },
      { status: 500 }
    );
  }
}
