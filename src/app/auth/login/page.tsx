"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validation";
import { z } from "zod";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const router = useRouter();
    const { data: session } = useSession();
   

    // Redirect logged-in users automatically
  useEffect(() => {
    if (session) {
      router.replace("/"); // redirect to dashboard
    }
  }, [session, router]);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
});


    const onSubmit = async (data: LoginFormData) => {
        const res = await signIn("credentials", {
            email: data.email,
            password: data.password,
            redirect: false,
        });

        if (res?.ok) {
            toast.success("Login successful"); 
            router.push("/");
        } else {
            toast.error("Invalid credentials");
        }
        }

        if (session) {
            return(
                <LoaderIcon />
            )
        }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Login</CardTitle>
            </CardHeader>   
            <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input type="email" id="email" {...form.register("email")} />
                        </div>
                        <div>
                            <Label htmlFor="password">Password</Label>
                            <Input type="password" id="password" {...form.register("password")} />
                        </div>
                        <Button type="submit" className="w-full cursor-pointer">{form.formState.isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Login"}</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}   