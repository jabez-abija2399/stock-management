import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().min(2, { message: "Name is required"}),
    email: z.string().email({ message: "Invalid email address"}),
    password: z.string().min(8, { message: "Password must be at least 8 characters long"}),
    confirmPassword: z.string().min(8, { message: "Password must be at least 8 characters long"}),
    role: z.enum(["SUPER_ADMIN", "ADMIN", "STAFF", "VIEWER"], { message: "Invalid role"}),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
})

export const loginSchema = z.object({
    email: z.string().email({ message: "Invalid email Address"}),
    password: z.string().min(8, { message: "Password must be at least 8 characters long"})
})