"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function updateSystemSettings(formData: FormData) {
  const currency = formData.get("currency") as string;
  const companyName = formData.get("companyName") as string;

  try {
    // Upsert Currency
    await prisma.setting.upsert({
        where: { key: "CURRENCY" },
        update: { value: currency },
        create: { key: "CURRENCY", value: currency }
    });

    // Upsert Company Name
    await prisma.setting.upsert({
        where: { key: "COMPANY_NAME" },
        update: { value: companyName },
        create: { key: "COMPANY_NAME", value: companyName }
    });

    revalidatePath("/"); // Update everywhere that uses these settings
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to save settings" };
  }
}