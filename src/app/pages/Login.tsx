import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { GraduationCap, Eye, EyeOff, ArrowRight, ShieldCheck, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { apiClient, dashboardPath, saveSession, SessionUser } from "../../lib/apiClient";
import { usePlatformConfig } from "../../lib/platform";

type LoginResult = { accessToken: string; user: SessionUser } | { twoFactorRequired: true; challengeId: string; destination: string };
type Challenge = { id: string; destination: string };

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
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [code, setCode] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState<{ message: string } | null>(null);

  const finish = (result: { accessToken: string; user: SessionUser }) => {
    saveSession(result.accessToken, result.user, remember);
    toast.success(`Welcome back, ${result.user.name.split(' ')[0]}!`);
    const next = searchParams.get("next");
    navigate(next && next.startsWith("/") ? next : dashboardPath(result.user.role));
  };

  const signIn = async (identifier: string, secret: string) => {
    setLoading(true);
    try {
      const result = await apiClient<LoginResult>('/auth/login', { method: 'POST', data: { email: identifier, password: secret } });
      if ("twoFactorRequired" in result) {
        setChallenge({ id: result.challengeId, destination: result.destination });
        setCode("");
      } else finish(result);
    } catch (error: any) {
      toast.error(error?.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    signIn(email, password);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    setLoading(true);
    try {
      finish(await apiClient('/auth/login/verify', { method: 'POST', data: { challengeId: challenge.id, code: code.trim() } }));
    } catch (error: any) {
      toast.error(error?.message || 'Could not verify the code');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      setResetSent(await apiClient('/auth/forgot-password', { method: 'POST', data: { email: resetEmail.trim() } }));
    } catch (error: any) {
      toast.error(error?.message || 'Could not send the reset link');
    } finally {
      setLoading(false);
    }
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
            {challenge ? (
              <form onSubmit={handleVerify} className="space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center"><ShieldCheck className="h-5 w-5 text-green-700" /></div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">Enter your sign-in code</h1>
                    <p className="text-gray-500 text-sm">We sent a 6-digit code by {challenge.destination}.</p>
                  </div>
                </div>
                <div>
                  <Label htmlFor="code" className="text-sm font-medium text-gray-700">6-digit code</Label>
                  <Input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} className="mt-1.5 h-11 tracking-[0.5em] text-center text-lg font-mono" required />
                </div>
                <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 h-11 text-base font-semibold" disabled={loading || code.length !== 6}>
                  {loading ? "Verifying…" : "Verify & Sign In"}
                </Button>
                <div className="flex justify-between text-sm">
                  <button type="button" onClick={() => setChallenge(null)} className="text-gray-500 hover:underline flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" />Back</button>
                  <button type="button" disabled={loading} onClick={() => signIn(email, password)} className="text-green-600 hover:underline">Send a new code</button>
                </div>
              </form>
            ) : mode === "forgot" ? (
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
