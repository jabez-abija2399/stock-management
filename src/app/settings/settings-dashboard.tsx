"use client"

import { useState } from "react"
import { User } from "@/generated/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  User as UserIcon,
  Mail,
  MoreHorizontal
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { AddUserDialog } from "./user/add-user-dialog"
import { toggleUserStatus } from "./user/actions"
import { updateSystemSettings } from "./system/actions"
import { toast } from "react-hot-toast"

interface SettingsDashboardProps {
  currentUser: User | null;
  allUsers: User[];
  systemSettings: {
    currency: string;
    companyName: string;
  };
}

export default function SettingsDashboard({ currentUser, allUsers, systemSettings }: SettingsDashboardProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "team" | "system">("profile")

  async function handleStatusChange(userId: string, newStatus: string) {
    // Cast string to enum if necessary, or change action to accept string
    const result = await toggleUserStatus(userId, newStatus as any);
    if (result.success) {
      toast.success(`User status updated to ${newStatus}`);
    } else {
      toast.error("Failed to update status");
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account preferences and team members.</p>
      </div>

      {/* Custom Tabs Navigation */}
      <div className="flex space-x-1 rounded-lg bg-muted p-1 w-fit">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "profile"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
            }`}
        >
          My Profile
        </button>

        {/* Only SUPER_ADMIN can see Team tab */}
        {currentUser?.role === 'SUPER_ADMIN' && (
          <button
            onClick={() => setActiveTab("team")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "team"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
              }`}
          >
            Team Management
          </button>
        )}

        {/* Only SUPER_ADMIN can see System tab */}
        {currentUser?.role === 'SUPER_ADMIN' && (
          <button
            onClick={() => setActiveTab("system")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "system"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
              }`}
          >
            System
          </button>
        )}
      </div>

      {/* TAB CONTENT: PROFILE */}
      {activeTab === "profile" && (
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Update your personal details here.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4 mb-6">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
                {currentUser?.name?.[0] || "U"}
              </div>
              <div>
                <h3 className="text-lg font-medium">{currentUser?.name || "User"}</h3>
                <p className="text-sm text-muted-foreground">{currentUser?.role || "STAFF"}</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <UserIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="name" defaultValue={currentUser?.name || ""} className="pl-9" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="email" defaultValue={currentUser?.email || ""} className="pl-9" disabled />
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <Button>Save Changes</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB CONTENT: TEAM */}
      {activeTab === "team" && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>View and manage staff access to the system.</CardDescription>
            </div>
            <AddUserDialog />
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 transition-colors hover:bg-muted/50 text-left">
                    <th className="p-4 align-middle font-medium text-muted-foreground">Name</th>
                    <th className="p-4 align-middle font-medium text-muted-foreground">Email</th>
                    <th className="p-4 align-middle font-medium text-muted-foreground">Role</th>
                    <th className="p-4 align-middle font-medium text-muted-foreground">Joined</th>
                    <th className="p-4 align-middle font-medium text-muted-foreground">Status</th>
                    <th className="p-4 align-middle font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map((user) => (
                    <tr key={user.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 align-middle font-medium">{user.name}</td>
                      <td className="p-4 align-middle">{user.email}</td>
                      <td className="p-4 align-middle">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold
                            ${user.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-800' :
                            user.role === 'ADMIN' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                          }
                        `}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 align-middle text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 align-middle">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold
                            ${user.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }
                        `}>
                          {user.status}
                        </span>
                      </td>
                      <td className="p-4 align-middle">
                        {currentUser?.role === 'SUPER_ADMIN' && user.id !== currentUser.id && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'ACTIVE')}>
                                Activate User
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'INACTIVE')} className="text-red-600">
                                Deactivate User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB CONTENT: SYSTEM */}
      {activeTab === "system" && (
        <Card>
          <CardHeader>
            <CardTitle>Global Configuration</CardTitle>
            <CardDescription>System-wide settings affecting all users.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={async (formData) => {
              const result = await updateSystemSettings(formData);
              if (result.success) {
                toast.success("System settings updated");
              } else {
                toast.error(result.error || "Failed to update settings");
              }
            }} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label>Currency Symbol</Label>
                <Input name="currency" placeholder="$" defaultValue={systemSettings.currency} />
              </div>
              <div className="space-y-2">
                <Label>Company Name</Label>
                <Input name="companyName" placeholder="My Company Ltd" defaultValue={systemSettings.companyName} />
              </div>
              <Button type="submit">Save System Settings</Button>
            </form>
          </CardContent>
        </Card>
      )}

    </div>
  )
}