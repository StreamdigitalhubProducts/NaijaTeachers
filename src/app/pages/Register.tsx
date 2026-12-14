import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { GraduationCap, User, Users, Info } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { apiClient, dashboardPath, saveSession, SessionUser } from "../../lib/apiClient";
import { authClient, authErrorMessage, getAccessToken } from "../../lib/auth";
import { useReference } from "../../lib/platform";

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("parent");
  const [submitting, setSubmitting] = useState(false);
  const reference = useReference();
  const states = reference?.states ?? [];
  const subjects = reference?.subjects ?? [];

  useEffect(() => {
    const role = searchParams.get("role");
    if (role === "teacher" || role === "parent") setActiveTab(role);
  }, [searchParams]);

  const handleRegister = async (e: React.FormEvent, userType: string) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const password = String(data.get(`${userType}-password`) || '');
    const confirm = String(data.get(`${userType}-confirm`) || '');
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    if (password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    const field = (name: string) => String(data.get(`${userType}-${name}`) || '') || undefined;
    setSubmitting(true);
    try {
      // 1. The sign-in itself lives in Neon Auth
      const email = String(field('email') ?? '').trim().toLowerCase();
      const name = `${field('firstname') ?? ''} ${field('lastname') ?? ''}`.trim();
      const signUp = await authClient.signUp.email({ email, password, name });
      if (signUp.error) {
        // A retry after the profile step failed: the Neon Auth user exists, so sign in and carry on
        const retry = signUp.error.code?.startsWith('USER_ALREADY_EXISTS') ? await authClient.signIn.email({ email, password }) : signUp;
        if (retry.error) throw new Error(authErrorMessage(signUp.error, 'Unable to create your account'));
      }
      const token = await getAccessToken();
      if (!token) throw new Error('Unable to start your session. Please sign in.');
      // 2. The parent or teacher profile lives in the API, linked to that Neon Auth user
      const result = await apiClient<{ user: SessionUser }>('/auth/register/' + userType, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        data: { firstName: field('firstname'), lastName: field('lastname'), phone: field('phone'), state: field('state'), subject: field('subject'), qualification: field('qualification') },
      });
      saveSession(result.user);
      toast.success(userType === 'teacher' ? "Account created! Upload your documents to get verified." : "Account created! Add your child to get started.");
      navigate(dashboardPath(result.user.role));
    } catch (error: any) { toast.error(error?.message || 'Unable to register'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4 py-12">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-center gap-2">
            <GraduationCap className="h-8 w-8 text-green-600" />
            <span className="text-2xl font-bold text-green-700">NaijaTeachers</span>
          </div>
          <CardTitle className="text-2xl text-center">Create Your Account</CardTitle>
          <CardDescription className="text-center">
            Register as a parent to enrol your child, or as a teacher to start earning
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="parent" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Parent / Guardian
              </TabsTrigger>
              <TabsTrigger value="teacher" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Teacher
              </TabsTrigger>
            </TabsList>

            {/* ── Parent Tab ── */}
            <TabsContent value="parent" className="mt-6">
              {/* Guarantor notice */}
              <div className="flex gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4 mb-5 text-sm text-blue-800">
                <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-blue-600" />
                <div>
                  <p className="font-semibold mb-0.5">You are the guarantor for your child's learning</p>
                  <p className="text-blue-700 text-xs">
                    After registering, you will create a login account for your child inside your dashboard.
                    Students do not register separately — this keeps your child safe and gives you full oversight of every session and course.
                  </p>
                </div>
              </div>

              <form onSubmit={(e) => handleRegister(e, "parent")} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent-firstname">First Name</Label>
                    <Input id="parent-firstname" name="parent-firstname" placeholder="Chioma" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="parent-lastname">Last Name</Label>
                    <Input id="parent-lastname" name="parent-lastname" placeholder="Adebayo" required />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parent-email">Email Address</Label>
                  <Input id="parent-email" name="parent-email" type="email" placeholder="chioma.adebayo@example.com" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parent-phone">Phone Number</Label>
                  <Input id="parent-phone" name="parent-phone" type="tel" placeholder="+234 XXX XXX XXXX" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parent-state">State of Residence</Label>
                  <Select required name="parent-state">
                    <SelectTrigger id="parent-state">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {states.map(st => <SelectItem key={st} value={st}>{st}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parent-password">Password</Label>
                  <Input id="parent-password" name="parent-password" type="password" placeholder="Minimum 8 characters" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parent-confirm">Confirm Password</Label>
                  <Input id="parent-confirm" name="parent-confirm" type="password" placeholder="Re-enter password" required />
                </div>

                <div className="flex items-start gap-2 text-sm">
                  <input type="checkbox" id="parent-terms" required className="mt-1" />
                  <label htmlFor="parent-terms" className="text-gray-600">
                    I agree to the{" "}
                    <Link to="/terms" target="_blank" className="text-green-600 hover:underline">Terms of Service</Link> and{" "}
                    <Link to="/privacy" target="_blank" className="text-green-600 hover:underline">Privacy Policy</Link>. I understand
                    that I am responsible for managing my child's account.
                  </label>
                </div>

                <Button type="submit" disabled={submitting} className="w-full bg-green-600 hover:bg-green-700 font-semibold">
                  {submitting ? "Creating account…" : "Create Parent Account"}
                </Button>
              </form>
            </TabsContent>

            {/* ── Teacher Tab ── */}
            <TabsContent value="teacher" className="mt-6">
              <div className="flex gap-3 bg-green-50 border border-green-200 rounded-lg p-4 mb-5 text-sm text-green-800">
                <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-green-600" />
                <div>
                  <p className="font-semibold mb-0.5">Credential verification required</p>
                  <p className="text-green-700 text-xs">
                    After registration, you will upload your academic certificates and government ID for admin review.
                    You can only accept bookings and publish courses once verified — this protects both you and your students.
                  </p>
                </div>
              </div>

              <form onSubmit={(e) => handleRegister(e, "teacher")} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="teacher-firstname">First Name</Label>
                    <Input id="teacher-firstname" name="teacher-firstname" placeholder="Ade" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="teacher-lastname">Last Name</Label>
                    <Input id="teacher-lastname" name="teacher-lastname" placeholder="Olawale" required />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="teacher-email">Email Address</Label>
                  <Input id="teacher-email" name="teacher-email" type="email" placeholder="ade.olawale@example.com" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="teacher-phone">Phone Number</Label>
                  <Input id="teacher-phone" name="teacher-phone" type="tel" placeholder="+234 XXX XXX XXXX" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="teacher-state">State of Residence</Label>
                  <Select required name="teacher-state">
                    <SelectTrigger id="teacher-state">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {states.map(st => <SelectItem key={st} value={st}>{st}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="teacher-subject">Primary Subject</Label>
                    <Select required name="teacher-subject">
                      <SelectTrigger id="teacher-subject">
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.map(sub => <SelectItem key={sub} value={sub}>{sub}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="teacher-level">Highest Qualification</Label>
                    <Select required name="teacher-qualification">
                      <SelectTrigger id="teacher-level">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="B.Sc / B.Ed / B.A">B.Sc / B.Ed / B.A</SelectItem>
                        <SelectItem value="PGD">PGD</SelectItem>
                        <SelectItem value="M.Sc / M.Ed / M.A">M.Sc / M.Ed / M.A</SelectItem>
                        <SelectItem value="Ph.D">Ph.D</SelectItem>
                        <SelectItem value="NCE">NCE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="teacher-password">Password</Label>
                  <Input id="teacher-password" name="teacher-password" type="password" placeholder="Minimum 8 characters" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="teacher-confirm">Confirm Password</Label>
                  <Input id="teacher-confirm" name="teacher-confirm" type="password" placeholder="Re-enter password" required />
                </div>

                <div className="flex items-start gap-2 text-sm">
                  <input type="checkbox" id="teacher-terms" required className="mt-1" />
                  <label htmlFor="teacher-terms" className="text-gray-600">
                    I agree to submit genuine credentials for verification and to uphold
                    NaijaTeachers' quality standards. I accept the{" "}
                    <Link to="/terms" target="_blank" className="text-green-600 hover:underline">Terms of Service</Link> and{" "}
                    <Link to="/privacy" target="_blank" className="text-green-600 hover:underline">Privacy Policy</Link>.
                  </label>
                </div>

                <Button type="submit" disabled={submitting} className="w-full bg-green-600 hover:bg-green-700 font-semibold">
                  {submitting ? "Creating account…" : "Create Teacher Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/login" className="text-green-600 hover:underline font-semibold">
              Log in here
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
