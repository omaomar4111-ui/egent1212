"use client";

import { useState } from "react";
import Link from "next/link";
import { signup } from "@/lib/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("sales");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("role", role);
    const result = await signup(formData);

    if (result?.error) {
      toast.error(result.error);
      setLoading(false);
    } else {
      toast.success("Account created! Check your email to confirm.");
      router.push("/auth/login");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6 bg-[#000000]">
      <div className="absolute inset-0 bg-gradient-to-br from-[#ff0000]/5 via-[#000000] to-[#ff0000]/5" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px]" />

      <Card className="relative w-full max-w-md border-[#1a1a1a] bg-[#0a0a0a] shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <Image
              src="/premium-logo.svg"
              alt="2D Marketing Agency"
              width={200}
              height={60}
              className="h-14 w-auto mx-auto"
            />
          </div>
          <CardTitle className="text-2xl text-chrome">Create an account</CardTitle>
          <CardDescription className="text-[#64748b]">Join the 2D Marketing Agency OS platform</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name" className="text-[#e2e8f0]">Full Name</Label>
              <Input
                id="full_name"
                name="full_name"
                placeholder="Alex Rivera"
                required
                className="border-[#1a1a1a] bg-[#000000] text-[#e2e8f0] placeholder:text-[#64748b] focus-visible:ring-[#ff0000]/30"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#e2e8f0]">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@company.com"
                required
                autoComplete="email"
                className="border-[#1a1a1a] bg-[#000000] text-[#e2e8f0] placeholder:text-[#64748b] focus-visible:ring-[#ff0000]/30"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#e2e8f0]">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="border-[#1a1a1a] bg-[#000000] text-[#e2e8f0] placeholder:text-[#64748b] focus-visible:ring-[#ff0000]/30"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-[#64748b] hover:text-[#ef4444] hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" className="text-[#e2e8f0]">Role</Label>
              <Select value={role} onValueChange={(value) => setRole(value ?? "sales")}>
                <SelectTrigger className="border-[#1a1a1a] bg-[#000000] text-[#e2e8f0] focus-visible:ring-[#ff0000]/30">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent className="border-[#1a1a1a] bg-[#0a0a0a]">
                  <SelectItem value="ceo" className="text-[#e2e8f0] focus:bg-[#1a1a1a]">CEO</SelectItem>
                  <SelectItem value="account_manager" className="text-[#e2e8f0] focus:bg-[#1a1a1a]">Account Manager</SelectItem>
                  <SelectItem value="designer" className="text-[#e2e8f0] focus:bg-[#1a1a1a]">Designer</SelectItem>
                  <SelectItem value="sales" className="text-[#e2e8f0] focus:bg-[#1a1a1a]">Sales</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full bg-[#ff0000] hover:bg-[#dc2626] text-white shadow-[0_0_15px_rgba(255,0,0,0.2)] hover:shadow-[0_0_25px_rgba(255,0,0,0.4)] transition-all duration-300"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>
            <p className="text-center text-sm text-[#64748b]">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-medium text-[#ef4444] hover:text-[#ff0000] hover:underline transition-colors"
              >
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
