import { useState } from "react";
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
  GraduationCap, Wallet, Video, BookOpen, Calendar, TrendingUp,
  DollarSign, Clock, Star, CheckCircle, PlusCircle, LogOut, X,
  Save, ThumbsUp, Upload, ShieldCheck, FileCheck, FileText, User
} from "lucide-react";
import { useApi } from "../../hooks/useApi";

// ── Data ─────────────────────────────────────────────────────────────────────

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TIME_SLOTS = [
  "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM",
];

// Removed static REVIEWS

// ── Availability Modal ────────────────────────────────────────────────────────

function AvailabilityModal({ onClose }: { onClose: () => void }) {
  const [slots, setSlots] = useState<Record<string, string[]>>({
    Monday: ["9:00 AM", "10:00 AM"],
    Wednesday: ["2:00 PM", "3:00 PM", "4:00 PM"],
    Friday: ["9:00 AM", "10:00 AM", "11:00 AM"],
    Saturday: ["10:00 AM", "11:00 AM", "12:00 PM"],
  });

  function toggle(day: string, time: string) {
    setSlots(prev => {
      const current = prev[day] ?? [];
      const has = current.includes(time);
      return { ...prev, [day]: has ? current.filter(t => t !== time) : [...current, time] };
    });
  }

  function handleSave() {
    const total = Object.values(slots).flat().length;
    toast.success(`Availability saved — ${total} time slots across ${Object.keys(slots).filter(d => (slots[d] ?? []).length > 0).length} days`);
    onClose();
  }

  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
        >
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <Dialog.Title className="text-xl font-bold text-gray-900">Set Availability for Live Tutoring</Dialog.Title>
              <p className="text-sm text-gray-500 mt-0.5">Select the time slots when you are available to accept bookings</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="h-5 w-5" /></button>
          </div>

          <div className="p-6 space-y-5">
            {DAYS.map(day => {
              const selected = slots[day] ?? [];
              return (
                <div key={day}>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-semibold text-gray-800 w-24">{day}</span>
                    {selected.length > 0 && (
                      <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">{selected.length} slot{selected.length > 1 ? "s" : ""}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 ml-24">
                    {TIME_SLOTS.map(t => {
                      const active = selected.includes(t);
                      return (
                        <button
                          key={t}
                          onClick={() => toggle(day, t)}
                          className={`text-xs px-3 py-1.5 rounded-lg border transition-all font-medium
                            ${active ? "bg-green-600 border-green-600 text-white shadow-sm" : "border-gray-200 text-gray-600 hover:border-green-400 hover:bg-green-50"}`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-6 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              {Object.values(slots).flat().length} total slots selected
            </p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                <Save className="h-4 w-4 mr-2" />Save Availability
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ── Star display ──────────────────────────────────────────────────────────────

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`h-3.5 w-3.5 ${i <= n ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
      ))}
    </span>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function TeacherDashboard() {
  const [showAvailability, setShowAvailability] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileTab, setProfileTab] = useState<"info" | "documents" | "security">("info");

  const { data: dashboardData, isLoading } = useApi<any>('/teacher/dashboard');
  
  const walletBalance = dashboardData?.walletBalance || { available: 0, pending: 0, totalEarned: 0 };
  const upcomingSessions = dashboardData?.upcomingSessions || [];
  const courses = dashboardData?.courses || [];
  const recentTransactions = dashboardData?.recentTransactions || [];
  const reviews = dashboardData?.reviews || [];

  const avgRating = reviews.length > 0 ? (reviews.reduce((a: any, r: any) => a + r.rating, 0) / reviews.length).toFixed(1) : "0.0";
  const ratingCounts = [5,4,3,2,1].map(n => ({
    n,
    count: reviews.filter((r: any) => r.rating === n).length,
    pct: reviews.length > 0 ? Math.round((reviews.filter((r: any) => r.rating === n).length / reviews.length) * 100) : 0,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-green-600" />
                <span className="font-bold text-lg">NaijaTeachers</span>
              </Link>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 hidden sm:flex">
                <CheckCircle className="h-3 w-3 mr-1" />Verified Teacher
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setProfileTab("info"); setShowProfileModal(true); }}
                className="flex items-center gap-2.5 text-left hover:bg-gray-100 p-1.5 px-2.5 rounded-lg transition-colors border border-gray-200"
              >
                <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 font-bold text-xs flex items-center justify-center">
                  AO
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">Mr. Ade Olawale</p>
                  <p className="text-[11px] text-green-600 font-medium">Profile & Documents</p>
                </div>
              </button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/login"><LogOut className="h-4 w-4 mr-1" />Logout</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Welcome back, Mr. Olawale!</h1>
          <p className="text-gray-500">Here's what's happening with your teaching activities</p>
        </div>

        {/* Wallet */}
        <div className="grid md:grid-cols-3 gap-5 mb-8">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 text-white shadow-sm">
            <CardHeader><CardTitle className="flex items-center justify-between"><span>Available Balance</span><Wallet className="h-5 w-5 opacity-80" /></CardTitle></CardHeader>
            <CardContent>
              <p className="text-3xl font-bold mb-3">₦{walletBalance.available.toLocaleString()}</p>
              <Button size="sm" variant="secondary" className="bg-white text-green-700 hover:bg-gray-100" asChild>
                <Link to="/withdrawals">Withdraw Funds</Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center justify-between text-base"><span>Pending (Escrow)</span><Clock className="h-5 w-5 text-yellow-600" /></CardTitle></CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-yellow-600">₦{walletBalance.pending.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-1">Released after session completion</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center justify-between text-base"><span>Total Earned</span><TrendingUp className="h-5 w-5 text-blue-600" /></CardTitle></CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">₦{walletBalance.totalEarned.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-1">All-time earnings</p>
            </CardContent>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Sessions this month", value: "12", icon: <Video className="h-7 w-7 text-green-600" /> },
            { label: "Published Courses", value: "2", icon: <BookOpen className="h-7 w-7 text-blue-600" /> },
            { label: "Total Enrollments", value: "430", icon: <TrendingUp className="h-7 w-7 text-purple-600" /> },
            { label: "Avg. Rating", value: `${avgRating} ★`, icon: <Star className="h-7 w-7 text-yellow-400" /> },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">{s.label}</p>
                    <p className="text-2xl font-bold">{s.value}</p>
                  </div>
                  {s.icon}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="overview">
          <TabsList className="mb-6 flex flex-wrap gap-1">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="verification" className="relative">
              Verification & Documents
              <span className="ml-1.5 w-2 h-2 rounded-full bg-green-500 inline-block"></span>
            </TabsTrigger>
            <TabsTrigger value="sessions">Live Sessions</TabsTrigger>
            <TabsTrigger value="courses">My Courses</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
          </TabsList>

          {/* ── OVERVIEW ── */}
          <TabsContent value="overview" className="space-y-6">
            {/* Teacher Verification Status Card */}
            <Card className="border-green-200 bg-gradient-to-r from-green-50 via-emerald-50 to-teal-50 shadow-sm">
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-green-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-900 text-base">Teacher Verification & Documents</h3>
                        <Badge className="bg-green-600 text-white text-xs">Verified Educator ✅</Badge>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 max-w-xl">
                        Your National ID/NIN, TRCN Teaching License, Degree Certificate, and CV are on file. Keep your credentials updated to maintain top ranking in tutor searches.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto">
                    <Button
                      onClick={() => { setProfileTab("documents"); setShowProfileModal(true); }}
                      className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold shadow-sm"
                    >
                      <Upload className="h-3.5 w-3.5 mr-1.5" />
                      Upload / Manage Documents
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => { setProfileTab("info"); setShowProfileModal(true); }}
                      className="text-xs bg-white hover:bg-gray-50 text-gray-700 border-gray-300"
                    >
                      Edit Profile
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Upcoming Sessions</CardTitle>
                    <Button size="sm" variant="outline" onClick={() => setShowAvailability(true)}>
                      <Calendar className="h-4 w-4 mr-1" />Set Availability
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {upcomingSessions.map(s => (
                    <div key={s.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold">{s.student}</p>
                        <p className="text-sm text-gray-600">{s.subject}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{s.time} · {s.duration}</p>
                      </div>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700" asChild>
                        <Link to={`/session/${s.id}?role=teacher`}>Join</Link>
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  <Button className="w-full justify-start bg-green-600 hover:bg-green-700" asChild>
                    <Link to="/create-course"><PlusCircle className="h-4 w-4 mr-2" />Create New Course</Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setShowAvailability(true)}>
                    <Calendar className="h-4 w-4 mr-2" />Set Availability
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/withdrawals"><Wallet className="h-4 w-4 mr-2" />Withdraw Earnings</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Recent Transactions</CardTitle>
                  <Button size="sm" variant="outline" asChild><Link to="/payments">View All</Link></Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentTransactions.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`h-9 w-9 rounded-full flex items-center justify-center ${t.amount > 0 ? "bg-green-100" : "bg-blue-100"}`}>
                          <DollarSign className={`h-4 w-4 ${t.amount > 0 ? "text-green-600" : "text-blue-600"}`} />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{t.description}</p>
                          <p className="text-xs text-gray-500">{t.date}</p>
                        </div>
                      </div>
                      <p className={`font-semibold text-sm ${t.amount > 0 ? "text-green-600" : "text-blue-600"}`}>
                        {t.amount > 0 ? "+" : ""}₦{Math.abs(t.amount).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── LIVE SESSIONS ── */}
          <TabsContent value="sessions">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Live Tutoring Availability</CardTitle>
                      <CardDescription>Set the days and times you are available to accept student bookings</CardDescription>
                    </div>
                    <Button className="bg-green-600 hover:bg-green-700" onClick={() => setShowAvailability(true)}>
                      <Calendar className="h-4 w-4 mr-2" />Set Availability
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                    {[
                      { day: "Monday", slots: ["9:00 AM", "10:00 AM"] },
                      { day: "Wednesday", slots: ["2:00 PM", "3:00 PM", "4:00 PM"] },
                      { day: "Friday", slots: ["9:00 AM", "10:00 AM", "11:00 AM"] },
                      { day: "Saturday", slots: ["10:00 AM", "11:00 AM", "12:00 PM"] },
                    ].map(d => (
                      <div key={d.day} className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="font-semibold text-green-700 text-sm mb-2">{d.day}</p>
                        <div className="space-y-1">
                          {d.slots.map(t => (
                            <p key={t} className="text-xs text-green-600 bg-white rounded px-2 py-0.5 border border-green-200">{t}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" onClick={() => setShowAvailability(true)}>
                    Edit Availability
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Upcoming Sessions</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {upcomingSessions.map(s => (
                    <div key={s.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold">{s.student}</p>
                        <p className="text-sm text-gray-600">{s.subject} · {s.time}</p>
                        <p className="text-xs text-gray-500">{s.duration}</p>
                      </div>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700" asChild>
                        <Link to={`/session/${s.id}?role=teacher`}>Join</Link>
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── MY COURSES ── */}
          <TabsContent value="courses" className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">My Courses</h2>
                <p className="text-gray-500 text-sm">Self-paced, pre-recorded courses for students</p>
              </div>
              <Button className="bg-green-600 hover:bg-green-700" asChild>
                <Link to="/create-course"><PlusCircle className="h-4 w-4 mr-2" />Create Course</Link>
              </Button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map(c => (
                <Card key={c.id} className="border border-gray-200">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-snug">{c.title}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant={c.status === "Published" ? "default" : "secondary"}
                        className={c.status === "Published" ? "bg-blue-600 text-xs" : "text-xs"}
                      >
                        {c.status === "Published" ? "Published" : "Draft"}
                      </Badge>
                      <span className="text-xs text-gray-500">Self-paced</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {c.status === "Published" && (
                      <>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div><p className="text-gray-500 text-xs">Enrollments</p><p className="font-semibold">{c.enrollments}</p></div>
                          <div><p className="text-gray-500 text-xs">Revenue</p><p className="font-semibold text-green-600">₦{c.revenue.toLocaleString()}</p></div>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <Stars n={Math.round(c.rating)} />
                          <span className="font-medium text-gray-700">{c.rating}</span>
                        </div>
                      </>
                    )}
                    <Button variant="outline" className="w-full" size="sm">
                      {c.status === "Published" ? "View Analytics" : "Continue Editing"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ── EARNINGS ── */}
          <TabsContent value="earnings">
            <Card>
              <CardHeader>
                <CardTitle>Earnings Overview</CardTitle>
                <CardDescription>Income from tutoring sessions (80%) and course sales (70%)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1.5"><span className="text-gray-600">Session Income (80%)</span><span className="font-semibold">₦48,000</span></div>
                      <Progress value={65} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1.5"><span className="text-gray-600">Course Revenue (70%)</span><span className="font-semibold">₦23,200</span></div>
                      <Progress value={35} className="h-2" />
                    </div>
                  </div>
                  <Card className="bg-gray-50 border">
                    <CardContent className="pt-5 space-y-3">
                      <div className="flex justify-between text-sm"><span className="text-gray-600">Next Withdrawal</span><Badge variant="outline">Thursday 10:00 AM</Badge></div>
                      <div className="flex justify-between text-sm"><span className="text-gray-600">Minimum Amount</span><span className="font-semibold">₦2,000</span></div>
                      <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                        <Link to="/withdrawals">Request Withdrawal</Link>
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── REVIEWS ── */}
          <TabsContent value="reviews">
            <Card>
              <CardContent className="p-6">
                {/* Summary */}
                <div className="flex gap-8 items-center mb-6 pb-6 border-b border-gray-100">
                  <div className="text-center flex-shrink-0">
                    <p className="text-6xl font-bold text-gray-900">{avgRating}</p>
                    <div className="flex justify-center mt-1"><Stars n={Math.round(parseFloat(avgRating))} /></div>
                    <p className="text-sm text-gray-500 mt-1">{reviews.length} reviews</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {ratingCounts.map(r => (
                      <div key={r.n} className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 w-3">{r.n}</span>
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                          <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: `${r.pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-500 w-4">{r.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review list */}
                <div className="space-y-5">
                  {reviews.map((r: any) => (
                    <div key={r.id} className="border-b border-gray-100 pb-5 last:border-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {r.student.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-0.5">
                            <span className="font-semibold text-sm">{r.student}</span>
                            <span className="text-xs text-gray-400">via {r.parent}</span>
                            <Stars n={r.rating} />
                            <span className="text-xs text-gray-400">{r.date}</span>
                          </div>
                          <p className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                            <Video className="h-3 w-3" />Session: {r.session}
                          </p>
                          <p className="text-sm text-gray-700 leading-relaxed">{r.text}</p>
                          <button className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mt-1.5">
                            <ThumbsUp className="h-3 w-3" />Helpful
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── VERIFICATION & DOCUMENTS TAB ── */}
          <TabsContent value="verification">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Teacher Verification Documents</CardTitle>
                  <CardDescription>Government ID, teaching credentials, and degrees required for compliance</CardDescription>
                </div>
                <Button
                  onClick={() => { setProfileTab("documents"); setShowProfileModal(true); }}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload & Manage Documents
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { title: "National Identity (NIN) Slip", status: "Verified", fileName: "NIN_Slip_Ade_Olawale.pdf", size: "1.4 MB" },
                    { title: "B.Ed Mathematics Certificate", status: "Verified", fileName: "UNILAG_BEd_Certificate.pdf", size: "2.8 MB" },
                    { title: "TRCN Teaching License", status: "Verified", fileName: "TRCN_License_2024.pdf", size: "980 KB" },
                    { title: "Curriculum Vitae (CV)", status: "Verified", fileName: "CV_Ade_Olawale_2026.pdf", size: "620 KB" },
                  ].map(doc => (
                    <div key={doc.title} className="p-4 border rounded-xl bg-gray-50 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileCheck className="h-8 w-8 text-green-600 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-sm text-gray-900">{doc.title}</p>
                          <p className="text-xs text-gray-500 font-mono">{doc.fileName} • {doc.size}</p>
                          <Badge className="bg-green-100 text-green-800 text-[10px] mt-1 border-green-200">
                            {doc.status} ✅
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => { setProfileTab("documents"); setShowProfileModal(true); }}
                      >
                        Manage
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {showAvailability && <AvailabilityModal onClose={() => setShowAvailability(false)} />}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        role="teacher"
        defaultTab={profileTab}
      />
    </div>
  );
}
