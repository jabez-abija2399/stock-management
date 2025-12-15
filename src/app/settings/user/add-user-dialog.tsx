"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select"
import { Plus } from "lucide-react"
import { createUser } from "./actions"
import { toast } from "sonner" // or your toast provider

export function AddUserDialog() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  // Wrapper function to handle the server action response
  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const result = await createUser(formData);
    setLoading(false);

    if (result.success) {
      setOpen(false); // Close dialog
      toast.success("User created successfully"); 
    } else {
      toast.error(result.error); // Simple error handling for now
    }
  }

  return (
   
    <Dialog open={open} onOpenChange={setOpen}>
        
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add User
        </Button>
      </DialogTrigger>
       
      <DialogContent className="sm:max-w-[425px] bg-background">
        <DialogHeader>
          <DialogTitle>Add New Team Member</DialogTitle>
          <DialogDescription>
            Create an account for a new staff member.
          </DialogDescription>
        </DialogHeader>
        
        {/* We use a standard HTML form with the server action */}
        <form action={handleSubmit} className="grid gap-4 py-4
        ">
          
          {/* Name Field */}
          <div className="grid gap-2">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" name="name" placeholder="John Doe" required />
          </div>

          {/* Email Field */}
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="john@company.com" required />
          </div>

          {/* Password Field */}
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required />
          </div>

          {/* Role Selector */}
          <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <Select name="role" defaultValue="STAFF">
              <SelectTrigger>
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SUPER_ADMIN">Super Admin (Full Access)</SelectItem>
                <SelectItem value="ADMIN">Admin (Manage Stock)</SelectItem>
                <SelectItem value="STAFF">Staff (Standard)</SelectItem>
                <SelectItem value="VIEWER">Viewer (Read Only)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Account"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
      
    </Dialog>
    
  )
}