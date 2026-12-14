import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { GraduationCap, Eye, EyeOff, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { ApiError, apiClient, dashboardPath, saveSession, signOut, SessionUser } from "../../lib/apiClient";
import { authClient, authErrorMessage, getAccessToken, signInEmail } from "../../lib/auth";
import { usePlatformConfig } from "../../lib/platform";


export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const config = usePlatformConfig();
  const [remember, setRemember] = useState(true);
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState<{ message: string } | null>(null);

  /** Neon Auth session is open: load the app profile (role decides the dashboard) */
  const finish = async () => {
    const token = await getAccessToken();
    let user: SessionUser;
    try {
      ({ user } = await apiClient<{ user: SessionUser }>('/auth/session', { headers: { Authorization: `Bearer ${token}` } }));
    } catch (error: any) {
      await signOut();
      throw new Error(error instanceof ApiError && error.data?.code === 'PROFILE_REQUIRED'
        ? 'No NaijaTeachers profile is linked to this sign-in. Create an account first.'
        : error?.message || 'Unable to sign in');
    }
    saveSession(user);
    toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
    const next = searchParams.get("next");
    navigate(next && next.startsWith("/") ? next : dashboardPath(user.role));
  };

  const run = async (action: () => Promise<void>, fallback: string) => {
    setLoading(true);
    try { await action(); } catch (error: any) { toast.error(error?.message || fallback); } finally { setLoading(false); }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { error } = await authClient.signIn.email({ email: signInEmail(email), password, rememberMe: remember });
      if (error) throw new Error(authErrorMessage(error, 'Unable to sign in'));
      await finish();
    }, 'Unable to sign in');
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { error } = await authClient.requestPasswordReset({ email: resetEmail.trim().toLowerCase(), redirectTo: `${window.location.origin}/#/reset-password` });
      if (error) throw new Error(authErrorMessage(error, 'Could not send the reset link'));
      setResetSent({ message: 'If an account exists for that email, a reset link is on its way.' });
    }, 'Could not send the reset link');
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
            Lessons you can see, payments you can trust
          </h2>
          <p className="text-green-100 text-lg leading-relaxed mb-10">
            Document-verified teachers, live lessons parents can watch, and lesson
            payments held until the lesson is done.
          </p>
          <div className="space-y-4">
            {[
              "Parents can watch any live lesson as a silent observer",
              `Live-lesson payments held for ${config?.escrowHoldHours ?? 24} hours after each lesson`,
              "Video courses reviewed by our team before they go live",
              "Parents create and control their children's accounts",
            ].map(point => (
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
            {mode === "forgot" ? (
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">Reset your password</h1>
                  <p className="text-gray-500 text-sm">Enter your account email and we'll send you a link to choose a new password. Students: ask your parent to reset your password from their dashboard.</p>
                </div>
                {resetSent ? (
                  <div className="space-y-3">
                    <p className="text-sm bg-green-50 border border-green-200 text-green-800 rounded-lg p-3">{resetSent.message} The link expires in 1 hour.</p>
                  </div>
                ) : (
                  <form onSubmit={handleForgot} className="space-y-4">
                    <div>
                      <Label htmlFor="resetEmail" className="text-sm font-medium text-gray-700">Email address</Label>
                      <Input id="resetEmail" type="email" required autoFocus value={resetEmail} onChange={e => setResetEmail(e.target.value)} placeholder="your.email@example.com" className="mt-1.5 h-11" />
                    </div>
                    <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 h-11 text-base font-semibold" disabled={loading}>
                      {loading ? "Sending…" : "Send Reset Link"}
                    </Button>
                  </form>
                )}
                <button type="button" onClick={() => setMode("login")} className="text-sm text-gray-500 hover:underline flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" />Back to sign in</button>
              </div>
            ) : (
            <>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
            <p className="text-gray-500 text-sm mb-7">Sign in to your account to continue</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email or Student Username</Label>
                <Input
                  id="email"
                  type="text"
                  autoComplete="username"
                  placeholder="your.email@example.com or username"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="mt-1.5 h-11"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
                  <button type="button" onClick={() => { setMode("forgot"); setResetSent(null); setResetEmail(email.includes("@") ? email : ""); }} className="text-xs text-green-600 hover:underline">Forgot password?</button>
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
                <input type="checkbox" id="remember" className="rounded border-gray-300" checked={remember} onChange={e => setRemember(e.target.checked)} />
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
            </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
