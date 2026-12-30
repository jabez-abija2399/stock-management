"use server"

import { prisma } from "@/lib/db"
import { getUserWithRole, NOT_ALLOWED } from "@/lib/auth/guard"
import { revalidatePath } from "next/cache"
import bcrypt from "bcrypt"
import { Role } from "@/generated/prisma"
import { UserStatus } from "@/generated/prisma"

// We verify the data type using TypeScript
export async function createUser(formData: FormData) {
  if (!(await getUserWithRole("SUPER_ADMIN"))) return NOT_ALLOWED;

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
  const admin = await getUserWithRole("SUPER_ADMIN");
  if (!admin) return NOT_ALLOWED;
  if (admin.id === userId) return { success: false, error: "You can't change your own status" };

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { status: newStatus }
    });
    revalidatePath("/settings");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update status" };
  }
}

export async function updateUserRole(userId: string, newRole: Role) {
  const admin = await getUserWithRole("SUPER_ADMIN");
  if (!admin) return NOT_ALLOWED;
  if (admin.id === userId) return { success: false, error: "You can't change your own role" };

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: newRole }
    });
    revalidatePath("/settings");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update role" };
  }
}

export async function updatePassword(formData: FormData) {
  // Always the signed-in user, never an id sent by the browser
  const me = await getUserWithRole("VIEWER");
  if (!me) return NOT_ALLOWED;
  const userId = me.id;
  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;
  if (!currentPassword || !newPassword || !confirmPassword) {
    return { success: false, error: "All fields are required" };
  }
  if (newPassword !== confirmPassword) {
    return { success: false, error: "New passwords do not match" };
  }
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return { success: false, error: "User not found" };
    const passwordMatch = await bcrypt.compare(currentPassword, user.password);
    if (!passwordMatch) {
      return { success: false, error: "Incorrect current password" };
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
    return { success: true };
  } catch (error) {
    console.error("Password update error:", error);
    return { success: false, error: "Failed to update password" };
  }
}

// Existing imports...

export async function updateProfileImage(imageUrl: string) {
  const me = await getUserWithRole("VIEWER");
  if (!me) return NOT_ALLOWED;

  try {
    await prisma.user.update({
      where: { id: me.id },
      data: { image: imageUrl }
    });
    revalidatePath("/settings"); // Refresh the page to show new image
    return { success: true };
  } catch (error) {
    console.error("Profile image update error:", error);
    return { success: false, error: "Failed to update profile image" };
  }
}