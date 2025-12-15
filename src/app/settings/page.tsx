import { prisma } from "@/lib/db"
import SettingsDashboard from "./settings-dashboard"

export const revalidate = 0; // Always fresh data for settings

export default async function SettingsPage() {
  // 1. Fetch all users
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' }
  });

  // 2. Determine "current user" 
  // (Since we don't have full auth session logic yet, we'll pick the first Admin or the first user)
  const currentUser = users.find(u => u.role === 'SUPER_ADMIN') || users[0] || null;

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <SettingsDashboard currentUser={currentUser} allUsers={users} />
    </div>
  );
}