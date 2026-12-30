import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function DELETE(req: Request) {
  try {
    const denied = await denyUnless("STAFF");
    if (denied) return denied;

    const { id } = await req.json();
    
    if (!id) {
      return NextResponse.json(
        { error: "Purchaser ID is required" },
        { status: 400 }
      );
    }

    await prisma.purchaser.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Purchaser deleted successfully" });
  } catch (error) {
    console.error("Error deleting purchaser:", error);
    return NextResponse.json(
      { error: "Failed to delete purchaser" },
      { status: 500 }
    );
  }
}
