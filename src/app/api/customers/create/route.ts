import { prisma } from "@/lib/db";
import { customerSchema } from "@/lib/validation/customerSchema";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try { 
    const body = await req.json();
    const validation = customerSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.format() },
        { status: 400 }
      );
    }

    const data = validation.data;
    const customer = await prisma.customer.create({ data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,  

      
    } });
    
    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      { error: "Failed to create customer" },
      { status: 500 }
    );
  }
}
