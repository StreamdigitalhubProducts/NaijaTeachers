import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { GraduationCap, Eye, EyeOff, ArrowRight, Zap } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "../../lib/apiClient";

const DEMO_USERS: { label: string; email: string; role: string; color: string; desc: string }[] = [
  { label: "Teacher",  email: "teacher@demo.com",  role: "teacher",  color: "border-green-200 bg-green-50 hover:bg-green-100 text-green-800",  desc: "Dashboard + Courses" },
  { label: "Parent",   email: "parent@demo.com",   role: "parent",   color: "border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800",    desc: "Sessions + Children" },
  { label: "Student",  email: "student@demo.com",  role: "student",  color: "border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-800", desc: "Learning Dashboard" },
  { label: "Admin",    email: "admin@demo.com",     role: "admin",    color: "border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-800",  desc: "Full Platform Control" },
];

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const getUserType = (e: string) =>
    e.includes("teacher") ? "teacher" :
    e.includes("parent")  ? "parent"  :
    e.includes("student") ? "student" :
    e.includes("admin")   ? "admin"   : "parent";

  const getRedirect = (role: string) =>
    ({ teacher: "/teacher-dashboard", parent: "/parent-dashboard", student: "/student-dashboard", admin: "/admin-dashboard" }[role] ?? "/");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await apiClient<{ accessToken: string; user: { role: string } }>('/auth/login', { method: 'POST', data: { email, password } });
      localStorage.setItem('token', result.accessToken);
      const role = result.user.role.toLowerCase();
      setLoading(false);
      toast.success(`Welcome back! Logged in as ${role}.`);
      navigate(getRedirect(role));
    } catch (error: any) {
      setLoading(false);
      toast.error(error?.message || 'Unable to sign in');
    }
  };

  const handleDemoLogin = (demoEmail: string, role: string) => {
    setEmail(demoEmail);
    setPassword("demo1234");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success(`Demo login — entering as ${role}`);
      navigate(getRedirect(role));
    }, 700);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-2/5 bg-green-600 p-10 text-white">
        <Link to="/" className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-white" />
          <span className="text-xl font-bold">NaijaTeachers</span>
        </Link>

        <div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Nigeria's most trusted education marketplace
          </h2>
          <p className="text-green-100 text-lg leading-relaxed mb-10">
            Verified teachers. Supervised sessions. Escrow-protected payments.
            Built for Nigerian families who demand accountability.
          </p>
          <div className="space-y-4">
            {["Real-time parent supervision on every live session", "24-hour escrow protection on all payments", "NERDC-aligned courses from verified teachers", "Guarantor model — parents always in control"].map(point => (
              <div key={point} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ArrowRight className="h-3 w-3 text-white" />
                </div>
                <p className="text-green-100 text-sm">{point}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-green-200 text-xs">
          © 2026 NaijaTeachers · Powered by Streamdigitalhub
        </p>
      </div>

      {/* Right: login form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <GraduationCap className="h-8 w-8 text-green-600" />
            <span className="text-xl font-bold text-green-700">NaijaTeachers</span>
          </Link>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
            <p className="text-gray-500 text-sm mb-7">Sign in to your account to continue</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="mt-1.5 h-11"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
                  <a href="#" className="text-xs text-green-600 hover:underline">Forgot password?</a>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="remember" className="rounded border-gray-300" />
                <label htmlFor="remember" className="text-sm text-gray-600">Keep me signed in</label>
              </div>

              <Button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 h-11 text-base font-semibold"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in…
                  </span>
                ) : "Sign In"}
              </Button>

              <p className="text-center text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <Link to="/register" className="text-green-600 hover:underline font-semibold">Create one here</Link>
              </p>
            </form>

            {/* Demo quick login */}
            <div className="mt-7 border-t border-gray-100 pt-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="h-4 w-4 text-amber-500" />
                <p className="text-sm font-semibold text-gray-700">Demo Quick Access</p>
                <span className="text-xs text-gray-400 ml-auto">Click to login instantly</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_USERS.map(u => (
                  <button
                    key={u.role}
                    onClick={() => handleDemoLogin(u.email, u.role)}
                    disabled={loading}
                    className={`flex flex-col items-start px-3 py-2.5 rounded-xl border text-left transition-colors ${u.color} disabled:opacity-50`}
                  >
                    <span className="text-xs font-bold">{u.label}</span>
                    <span className="text-[10px] opacity-70 mt-0.5">{u.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
