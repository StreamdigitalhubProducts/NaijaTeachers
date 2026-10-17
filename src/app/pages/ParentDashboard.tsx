import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import UserProfileModal from "../components/UserProfileModal";
import {
  GraduationCap, Search, BookOpen, Video, Clock, Star, User, LogOut,
  Calendar, TrendingUp, CheckCircle2, Plus, Eye, EyeOff, X, AlertCircle,
  UserPlus, Key, Copy, Trash2,
} from "lucide-react";
import { useApi } from "../../hooks/useApi";

// ── Types ─────────────────────────────────────────────────────────────────────

type Child = {
  id: number;
  name: string;
  grade: string;
  username: string;
  password: string;
  activeCourses: number;
  upcomingSessions: number;
  progress: number;
};

// ── Add Child Modal ───────────────────────────────────────────────────────────

function AddChildModal({ onClose, onAdd }: { onClose: () => void; onAdd: (c: Child) => void }) {
  const [form, setForm] = useState({ name: "", grade: "", username: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const GRADES = ["Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6",
    "JSS 1", "JSS 2", "JSS 3", "SS 1", "SS 2", "SS 3"];

  function generateUsername() {
    if (!form.name) return;
    const base = form.name.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "");
    setForm(p => ({ ...p, username: `${base}${Math.floor(Math.random() * 900) + 100}` }));
  }

  function generatePassword() {
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    setForm(p => ({ ...p, password: Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("") }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Child's name is required";
    if (!form.grade) e.grade = "Select a grade level";
    if (!form.username.trim() || form.username.length < 4) e.username = "Username must be at least 4 characters";
    if (!form.password || form.password.length < 6) e.password = "Password must be at least 6 characters";
    return e;
  }

  function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onAdd({ id: Date.now(), name: form.name, grade: form.grade, username: form.username, password: form.password, activeCourses: 0, upcomingSessions: 0, progress: 0 });
  }

  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg bg-white rounded-2xl shadow-2xl"
        >
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <Dialog.Title className="text-xl font-bold">Add a Child</Dialog.Title>
              <p className="text-sm text-gray-500 mt-0.5">Create a student account your child can use to log in</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="h-5 w-5" /></button>
          </div>

          <div className="p-6 space-y-4">
            {/* Name */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Child's Full Name *</label>
              <input
                className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.name ? "border-red-400 bg-red-50" : "border-gray-200"}`}
                placeholder="e.g. Chidera Adebayo"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              />
              {errors.name && <p className="text-xs text-red-500 mt-0.5">{errors.name}</p>}
            </div>

            {/* Grade */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Grade / Class *</label>
              <select
                className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white ${errors.grade ? "border-red-400" : "border-gray-200"}`}
                value={form.grade}
                onChange={e => setForm(p => ({ ...p, grade: e.target.value }))}
              >
                <option value="">Select grade level</option>
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
              {errors.grade && <p className="text-xs text-red-500 mt-0.5">{errors.grade}</p>}
            </div>

            {/* Username */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Student Login Username *</label>
              <div className="flex gap-2">
                <input
                  className={`flex-1 px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-mono ${errors.username ? "border-red-400 bg-red-50" : "border-gray-200"}`}
                  placeholder="e.g. chidera123"
                  value={form.username}
                  onChange={e => setForm(p => ({ ...p, username: e.target.value.toLowerCase().replace(/\s/g, "") }))}
                />
                <Button variant="outline" size="sm" onClick={generateUsername} className="flex-shrink-0">
                  Auto-generate
                </Button>
              </div>
              {errors.username && <p className="text-xs text-red-500 mt-0.5">{errors.username}</p>}
              <p className="text-xs text-gray-400 mt-0.5">Your child will use this to log in</p>
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Password *</label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    type={showPass ? "text" : "password"}
                    className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-mono ${errors.password ? "border-red-400 bg-red-50" : "border-gray-200"}`}
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <Button variant="outline" size="sm" onClick={generatePassword} className="flex-shrink-0">
                  <Key className="h-4 w-4 mr-1" />Generate
                </Button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-0.5">{errors.password}</p>}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 flex gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700">Save these credentials — your child will need them to log in. You can reset the password at any time from the dashboard.</p>
            </div>

            <div className="flex gap-3 pt-1">
              <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
              <Button onClick={handleSubmit} className="flex-1 bg-green-600 hover:bg-green-700">
                <UserPlus className="h-4 w-4 mr-2" />Create Account
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ── Child Card ────────────────────────────────────────────────────────────────

function ChildCard({ child, onRemove }: { child: Child; onRemove: (id: number) => void }) {
  const [showCreds, setShowCreds] = useState(false);
  const [copied, setCopied] = useState("");

  function copy(text: string, field: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(field);
    setTimeout(() => setCopied(""), 1500);
  }

  return (
    <Card className="border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold">
              {child.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </div>
            <div>
              <CardTitle className="text-base">{child.name}</CardTitle>
              <CardDescription>{child.grade}</CardDescription>
            </div>
          </div>
          <Button size="sm" variant="outline" asChild>
            <Link to="/student-dashboard">View Dashboard</Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-gray-500 text-xs">Active Courses</p><p className="text-xl font-bold">{child.activeCourses}</p></div>
          <div><p className="text-gray-500 text-xs">Upcoming Sessions</p><p className="text-xl font-bold">{child.upcomingSessions}</p></div>
        </div>

        {child.progress > 0 && (
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-500">Overall Progress</span>
              <span className="font-semibold">{child.progress}%</span>
            </div>
            <Progress value={child.progress} className="h-2" />
          </div>
        )}

        {/* Login credentials */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <button
            className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            onClick={() => setShowCreds(p => !p)}
          >
            <span className="flex items-center gap-1.5"><Key className="h-3.5 w-3.5" />Login Credentials</span>
            {showCreds ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
          {showCreds && (
            <div className="px-3 py-3 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Username</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-gray-800">{child.username}</span>
                  <button onClick={() => copy(child.username, "user")} className="text-gray-400 hover:text-green-600">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {copied === "user" && <span className="text-xs text-green-600">Copied!</span>}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Password</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-gray-800">{child.password}</span>
                  <button onClick={() => copy(child.password, "pass")} className="text-gray-400 hover:text-green-600">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {copied === "pass" && <span className="text-xs text-green-600">Copied!</span>}
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-1">Your child uses these to log in at naijaTeachers.com/login</p>
            </div>
          )}
        </div>

        <button
          onClick={() => onRemove(child.id)}
          className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
        >
          <Trash2 className="h-3 w-3" />Remove child
        </button>
      </CardContent>
    </Card>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function ParentDashboard() {
  const [showAddChild, setShowAddChild] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  const { data: dashboardData, isLoading } = useApi<any>('/parent/dashboard');

  const _children = dashboardData?.children || [];
  const [children, setChildren] = useState<Child[]>(_children);

  useEffect(() => {
    if (_children.length > 0 && children.length === 0) setChildren(_children);
  }, [_children]);

  const upcomingSessions = dashboardData?.upcomingSessions || [];
  const enrolledCourses = dashboardData?.enrolledCourses || [];
  const recentTransactions = dashboardData?.recentTransactions || [];

  function handleAddChild(c: Child) {
    setChildren(prev => [...prev, c]);
    setShowAddChild(false);
    toast.success(`${c.name}'s student account has been created`);
  }

  function handleRemoveChild(id: number) {
    const child = children.find(c => c.id === id);
    setChildren(prev => prev.filter(c => c.id !== id));
    toast.success(`${child?.name}'s account has been removed`);
  }

  const parentName = dashboardData?.parentInfo?.name || "Mrs. Adaobi Okafor";
  const parentFirstName = parentName.split(' ')[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-green-600" />
              <span className="font-bold text-lg">NaijaTeachers</span>
            </Link>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2.5 text-left hover:bg-gray-100 p-1.5 px-2.5 rounded-lg transition-colors border border-gray-200"
              >
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center">
                  {parentFirstName.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">{parentName}</p>
                  <p className="text-[11px] text-purple-600 font-medium">My Profile</p>
                </div>
              </button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/login"><LogOut className="h-4 w-4 mr-1.5" />Logout</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Welcome back, {parentFirstName}!</h1>
          <p className="text-gray-500">Monitor your children's learning progress</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 text-white cursor-pointer hover:shadow-lg transition-shadow" asChild>
            <Link to="/find-teachers">
              <CardContent className="pt-6">
                <Search className="h-8 w-8 mb-3" />
                <p className="font-semibold mb-0.5">Find Teachers</p>
                <p className="text-sm opacity-80">Book live sessions</p>
              </CardContent>
            </Link>
          </Card>
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 text-white cursor-pointer hover:shadow-lg transition-shadow" asChild>
            <Link to="/courses">
              <CardContent className="pt-6">
                <BookOpen className="h-8 w-8 mb-3" />
                <p className="font-semibold mb-0.5">Browse Courses</p>
                <p className="text-sm opacity-80">Enroll in courses</p>
              </CardContent>
            </Link>
          </Card>
          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div><p className="text-xs text-gray-500 mb-0.5">Active Courses</p><p className="text-2xl font-bold">{enrolledCourses.length}</p></div>
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div><p className="text-xs text-gray-500 mb-0.5">Sessions Booked</p><p className="text-2xl font-bold">{upcomingSessions.length}</p></div>
                <Video className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Children Overview */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Your Children</h2>
            <Button className="bg-green-600 hover:bg-green-700" size="sm" onClick={() => setShowAddChild(true)}>
              <UserPlus className="h-4 w-4 mr-2" />Add a Child
            </Button>
          </div>

          {children.length === 0 ? (
            <Card className="border-2 border-dashed border-gray-200">
              <CardContent className="py-12 text-center">
                <User className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="font-semibold text-gray-600 mb-1">No children added yet</p>
                <p className="text-sm text-gray-400 mb-4">Add your child to create their student login account</p>
                <Button className="bg-green-600 hover:bg-green-700" onClick={() => setShowAddChild(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />Add a Child
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {children.map(c => (
                <ChildCard key={c.id} child={c} onRemove={handleRemoveChild} />
              ))}
              {/* Add another child card */}
              <button
                onClick={() => setShowAddChild(true)}
                className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center py-10 text-gray-400 hover:border-green-400 hover:text-green-600 transition-colors gap-2"
              >
                <Plus className="h-8 w-8" />
                <span className="text-sm font-medium">Add another child</span>
              </button>
            </div>
          )}
        </div>

        <Tabs defaultValue="sessions" className="space-y-6">
          <TabsList>
            <TabsTrigger value="sessions">Upcoming Sessions</TabsTrigger>
            <TabsTrigger value="courses">Enrolled Courses</TabsTrigger>
            <TabsTrigger value="payments">Payment History</TabsTrigger>
          </TabsList>

          <TabsContent value="sessions">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Upcoming Live Sessions</CardTitle>
                    <CardDescription>Scheduled tutoring sessions for your children</CardDescription>
                  </div>
                  <Button className="bg-green-600 hover:bg-green-700" size="sm" asChild>
                    <Link to="/find-teachers"><Search className="h-4 w-4 mr-2" />Book New Session</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {upcomingSessions.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingSessions.map(s => (
                      <div key={s.id} className="border rounded-lg p-5">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="bg-green-50 text-green-700">{s.child}</Badge>
                              <Badge variant="outline">{s.subject}</Badge>
                            </div>
                            <p className="font-semibold">{s.teacher}</p>
                            <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
                              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{s.date}, {s.time}</span>
                              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{s.duration}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500 mb-1">Amount Paid</p>
                            <p className="text-xl font-bold text-green-600">₦{s.amount.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Button className="bg-green-600 hover:bg-green-700" size="sm" asChild>
                            <Link to={`/session/${s.id}?role=parent`}><Video className="h-4 w-4 mr-2" />Join & Supervise</Link>
                          </Button>
                          <Button variant="outline" size="sm">Reschedule</Button>
                          <Button variant="outline" size="sm" className="text-red-600">Cancel</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Video className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No upcoming sessions scheduled</p>
                    <Button className="bg-green-600 hover:bg-green-700" asChild><Link to="/find-teachers">Find a Teacher</Link></Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Enrolled Courses</CardTitle>
                    <CardDescription>Track your children's course progress</CardDescription>
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700" size="sm" asChild>
                    <Link to="/courses"><BookOpen className="h-4 w-4 mr-2" />Browse Courses</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {enrolledCourses.map(c => (
                    <div key={c.id} className="border rounded-lg p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <Badge variant="outline" className="mb-2 text-xs">{c.child}</Badge>
                          <h3 className="font-semibold mb-0.5">{c.title}</h3>
                          <p className="text-sm text-gray-500">{c.teacher}</p>
                          <p className="text-sm text-gray-600 mt-1">{c.completed} / {c.lessons} lessons · {c.progress}% complete</p>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/learn/${c.id}`}>Continue</Link>
                        </Button>
                      </div>
                      <Progress value={c.progress} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>Your transaction history and receipts</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" asChild><Link to="/payments">View All</Link></Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentTransactions.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${t.type === "Session" ? "bg-green-100" : "bg-blue-100"}`}>
                          {t.type === "Session" ? <Video className="h-5 w-5 text-green-600" /> : <BookOpen className="h-5 w-5 text-blue-600" />}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{t.description}</p>
                          <p className="text-xs text-gray-500">{t.teacher} · {t.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₦{t.amount.toLocaleString()}</p>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <CheckCircle2 className="h-3 w-3" />Paid
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {showAddChild && <AddChildModal onClose={() => setShowAddChild(false)} onAdd={handleAddChild} />}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        role="parent"
      />
    </div>
  );
}
