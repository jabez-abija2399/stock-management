"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import bcrypt from "bcrypt"
import { Role } from "@/generated/prisma"
import { UserStatus } from "@/generated/prisma" 

// We verify the data type using TypeScript
export async function createUser(formData: FormData) {
  // 1. Extract data from the form
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as Role;

  // 2. Validate
  if (!name || !email || !password || !role) {
    return { success: false, error: "All fields are required" };
  }

  try {
    // 3. Check if email exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: "User with this email already exists" };
    }

    // 4. Hash password (Security!)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create User
    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        updatedAt: new Date() // Required field fix
      }
    });

    // 6. Refresh the page so the new user appears instantly
    revalidatePath("/settings");
    return { success: true };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to create user" };
  }
}


export async function toggleUserStatus(userId: string, newStatus: UserStatus) {
    try {
        await prisma.user.update({
            where: { id: userId },
            data: { status: newStatus }
        });
        revalidatePath("/settings");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to update status" };
    }
}