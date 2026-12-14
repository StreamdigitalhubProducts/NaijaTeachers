import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { authClient, authErrorMessage } from "../../lib/auth";

/**
 * Landing page for the reset link Neon Auth emails. Neon Auth sends people back to
 * `/?token=…#/reset-password` (or `?error=INVALID_TOKEN` for a used or expired link): the code sits
 * before the `#`, outside the hash router's own query, so both places are read.
 */
export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const outer = new URLSearchParams(window.location.search);
  const token = params.get("token") ?? outer.get("token") ?? "";
  const linkError = params.get("error") ?? outer.get("error");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { toast.error("Passwords do not match"); return; }
    setLoading(true);
    try {
      if (password.length < 8) throw new Error("Password must be at least 8 characters");
      const { error } = await authClient.resetPassword({ newPassword: password, token });
      if (error) throw new Error(error.code === 'INVALID_TOKEN' ? 'This reset link is invalid or has expired. Request a new one.' : authErrorMessage(error, 'Could not reset your password'));
      toast.success("Password changed. Sign in with your new password.");
      // Drop the used code from the address bar
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      navigate("/login");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <GraduationCap className="h-8 w-8 text-green-600" />
          <span className="text-xl font-bold text-green-700">NaijaTeachers</span>
        </Link>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Choose a new password</h1>
          {!token ? (
            <p className="text-sm text-gray-600 mt-3">
              {linkError ? "This reset link is invalid or has expired." : "This link is incomplete."} <Link to="/login" className="text-green-600 hover:underline">Request a new reset link</Link>.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-4 mt-6">
              <div>
                <Label htmlFor="password">New password</Label>
                <Input id="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5 h-11" placeholder="At least 8 characters" />
              </div>
              <div>
                <Label htmlFor="confirm">Confirm new password</Label>
                <Input id="confirm" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={e => setConfirm(e.target.value)} className="mt-1.5 h-11" />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-700 h-11 text-base font-semibold">
                {loading ? "Saving…" : "Set New Password"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
