import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { purchaserSchema } from "@/lib/validation/purchaserScema";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try { 
    const denied = await denyUnless("STAFF");
    if (denied) return denied;

    const body = await req.json();
    const validation = purchaserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.format() },
        { status: 400 }
      );
    }

    const data = validation.data;
    const purchaser = await prisma.purchaser.create({ data: {
      name: data.name,
      phone: data.phone,
      email: data.email,
      department: data.department,

      
    } });
    
    return NextResponse.json(purchaser, { status: 201 });
  } catch (error) {
    console.error("Error creating purchaser:", error);
    return NextResponse.json(
      { error: "Failed to create purchaser" },
      { status: 500 }
    );
  }
}
