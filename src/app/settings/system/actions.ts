"use server"

import { prisma } from "@/lib/db"
import { getUserWithRole, NOT_ALLOWED } from "@/lib/auth/guard"
import { revalidatePath } from "next/cache"

export async function updateSystemSettings(formData: FormData) {
  if (!(await getUserWithRole("SUPER_ADMIN"))) return NOT_ALLOWED;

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
    import("next/cache").then(({ revalidateTag }) => revalidateTag("system-settings"));
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to save settings" };
  }
}

import { unstable_cache } from "next/cache";

export const getSystemSettings = unstable_cache(
  async () => {
    try {
      const settings = await prisma.setting.findMany({
        where: { key: { in: ["CURRENCY", "COMPANY_NAME"] } }
      });

      // Convert array to object
      const currency = settings.find(s => s.key === "CURRENCY")?.value || "$";
      const companyName = settings.find(s => s.key === "COMPANY_NAME")?.value || "Stock Management";

      return { currency, companyName };
    } catch {
      return { currency: "$", companyName: "Stock Management" };
    }
  },
  ["system-settings"], // Cache key
  { revalidate: 3600, tags: ["system-settings"] } // Revalidate every hour
);