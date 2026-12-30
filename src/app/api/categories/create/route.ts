import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { categorySchema } from "@/lib/validation/categorySchema";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const denied = await denyUnless("STAFF");
    if (denied) return denied;

    const body = await req.json();
    const validation = categorySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.format() },
        { status: 400 }
      );
    }

    const data = validation.data;
    const category = await prisma.category.create({ data });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
