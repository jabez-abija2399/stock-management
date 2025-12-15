import { prisma } from "@/lib/db"
import SettingsDashboard from "./settings-dashboard"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

export const revalidate = 0; // Always fresh data for settings

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  const settings = await prisma.setting.findMany();
// Convert array to object for easier use
const systemSettings = {
    currency: settings.find(s => s.key === 'CURRENCY')?.value || '$',
    companyName: settings.find(s => s.key === 'COMPANY_NAME')?.value || 'Stock App'
};

  if (!session?.user?.email) {
    redirect("/auth/login");
  }

  // 1. Fetch current user
  const currentUser = await prisma.user.findUnique({
    where: { email: session.user.email }
  });

  // 2. Fetch all users
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' }
  });

  // Fallback if current user in DB is missing but session exists (rare edge case)
  if (!currentUser) {
    return <div>User record not found.</div>
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <SettingsDashboard currentUser={currentUser} allUsers={users} systemSettings={systemSettings} />
    </div>
  );
}