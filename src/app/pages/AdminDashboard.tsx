import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import * as Dialog from "@radix-ui/react-dialog";
import UserProfileModal from "../components/UserProfileModal";
import {
  GraduationCap, CheckCircle, XCircle, Users, BookOpen, DollarSign,
  TrendingUp, AlertCircle, Star, MapPin, Clock, Eye, ChevronRight,
  Wallet, CreditCard, BarChart2,
  UserCheck, UserX, X, Phone, Mail, Calendar, Award, Play,
  ShieldCheck, Ban, Download, Filter, Search, RefreshCw, FileCheck, FileText, Send
} from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api, getToken, openProtectedFile } from "../../lib/apiClient";
import { usePlatformConfig } from "../../lib/platform";
import CourseCover from "../components/CourseCover";
import LogoutButton from "../components/LogoutButton";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// ── Isolated chart components (each must be its own component so recharts
//    ChartLayoutContext instances don't share keys across chart siblings) ───────

/** Shown in place of a chart when there is nothing to plot yet */
function NoChartData({ height, text }: { height: number; text: string }) {
  return <div style={{ height }} className="flex items-center justify-center text-sm text-gray-400 border border-dashed border-gray-200 rounded-lg">{text}</div>;
}

const hasValues = (rows: any[], keys: string[]) => rows.some(r => keys.some(k => Number(r[k]) > 0));

function RevenueAreaChart({ monthlyRevenue }: { monthlyRevenue: any[] }) {
  if (!hasValues(monthlyRevenue, ["tutoring", "courses"])) return <NoChartData height={220} text="No payments in the last 6 months yet" />;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={monthlyRevenue}>
        <defs>
          <linearGradient id="adminGradTutoring" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="adminGradCourses" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `₦${(v / 1000).toFixed(0)}k`} />
        <Tooltip formatter={(v: number) => fmt(v)} />
        <Legend />
        <Area type="monotone" dataKey="tutoring" name="Live Tutoring" stroke="#16a34a" fill="url(#adminGradTutoring)" strokeWidth={2} />
        <Area type="monotone" dataKey="courses" name="Course Sales" stroke="#2563eb" fill="url(#adminGradCourses)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function RevenuePieChart({ revenueBreakdown }: { revenueBreakdown: any[] }) {
  if (!hasValues(revenueBreakdown, ["value"])) return <NoChartData height={220} text="Revenue sources appear after the first payment" />;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={revenueBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
          {revenueBreakdown.map((entry) => (
            <Cell key={`cell-${entry.name}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(v: number) => fmt(v)} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

function CommissionBarChart({ monthlyRevenue }: { monthlyRevenue: any[] }) {
  if (!hasValues(monthlyRevenue, ["platform"])) return <NoChartData height={180} text="No commission earned yet" />;
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={monthlyRevenue}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `₦${(v / 1000).toFixed(0)}k`} />
        <Tooltip formatter={(v: number) => fmt(v)} />
        <Bar dataKey="platform" name="Platform Commission" fill="#16a34a" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return `₦${Math.abs(n).toLocaleString()}`;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    verified: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    rejected: "bg-red-100 text-red-700",
    live: "bg-green-100 text-green-700",
    completed: "bg-green-100 text-green-700",
    held: "bg-blue-100 text-blue-700",
    released: "bg-indigo-100 text-indigo-700",
    refunded: "bg-red-100 text-red-700",
    active: "bg-green-100 text-green-700",
    inactive: "bg-gray-100 text-gray-700",
    rising: "bg-purple-100 text-purple-700",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${map[status.toLowerCase()] ?? "bg-gray-100 text-gray-600"}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

// ── Detail Modals ─────────────────────────────────────────────────────────────

function TeacherDetailModal({
  teacher,
  onClose,
  onApprove,
  onReject,
  onSuspend,
  onReactivate,
  onPreviewDoc,
  onSendMessage,
}: {
  teacher: any;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onSuspend: (id: string) => void;
  onReactivate: (id: string) => void;
  onPreviewDoc: (doc: any) => void;
  onSendMessage: (recipient: { name: string; userId: string }) => void;
}) {
  if (!teacher) return null;

  const docs: any[] = teacher.documents || [];

  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl">
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-6 rounded-t-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {teacher.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <Dialog.Title className="text-xl font-bold text-white">{teacher.name}</Dialog.Title>
                  <p className="text-green-100 text-sm">{teacher.subject} · {teacher.location}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge status={teacher.status} />
                    {teacher.badge !== "None" && (
                      <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded flex items-center gap-1">
                        <Award className="h-3 w-3" />{teacher.badge}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="text-white/80 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Students", value: teacher.students, icon: <Users className="h-4 w-4 text-blue-600" /> },
                { label: "Sessions", value: teacher.sessions, icon: <Play className="h-4 w-4 text-purple-600" /> },
                { label: "Total Earnings", value: fmt(teacher.earnings), icon: <Wallet className="h-4 w-4 text-green-600" /> },
                { label: "Rating", value: teacher.rating > 0 ? `${teacher.rating} ★` : "N/A", icon: <Star className="h-4 w-4 text-yellow-500" /> },
              ].map(s => (
                <div key={s.label} className="bg-gray-50 rounded-lg p-3 text-center">
                  <div className="flex justify-center mb-1">{s.icon}</div>
                  <p className="text-lg font-bold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Contact & Profile</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2 text-gray-700"><Mail className="h-4 w-4 text-gray-400" />{teacher.email}</div>
                <div className="flex items-center gap-2 text-gray-700"><Phone className="h-4 w-4 text-gray-400" />{teacher.phone}</div>
                <div className="flex items-center gap-2 text-gray-700"><MapPin className="h-4 w-4 text-gray-400" />{teacher.location}</div>
                <div className="flex items-center gap-2 text-gray-700"><Calendar className="h-4 w-4 text-gray-400" />Joined {teacher.joinDate}</div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-gray-900">Qualifications</h3>
              <p className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded">{teacher.qualification}</p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-gray-900">Bio</h3>
              <p className="text-sm text-gray-700">{teacher.bio}</p>
            </div>

            {/* Submitted Verification Documents Section */}
            <div className="space-y-3 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  <h3 className="font-semibold text-gray-900 text-sm">Submitted Verification Documents ({docs.length} of 4)</h3>
                </div>
                {(() => {
                  const awaiting = docs.filter(d => d.status === "pending").length;
                  const allVerified = docs.length === 4 && docs.every(d => d.status === "verified");
                  return (
                    <Badge variant="outline" className={`text-xs ${allVerified ? "bg-green-50 text-green-700 border-green-200" : "bg-yellow-50 text-yellow-700 border-yellow-200"}`}>
                      {allVerified ? "All Verified ✅" : awaiting ? `${awaiting} awaiting review ⏳` : teacher.status === "rejected" ? "Rejected" : "Incomplete"}
                    </Badge>
                  );
                })()}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {docs.length === 0 && <p className="text-xs text-gray-500">No documents uploaded yet.</p>}
                {docs.map(doc => (
                  <div key={doc.id} className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between gap-2 hover:border-gray-300 transition-colors">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">{doc.title}</p>
                        <p className="text-[11px] font-mono text-gray-500 truncate">{doc.fileName} • {doc.size} • {doc.status}</p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 px-2.5 text-xs text-blue-600 border-blue-200 hover:bg-blue-50 flex-shrink-0"
                      onClick={() => onPreviewDoc(doc)}
                    >
                      <Eye className="h-3 w-3 mr-1" /> View
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 border-t border-gray-100">
              {(teacher.status === "pending" || teacher.status === "rejected") && (
                <div className="flex gap-3">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold"
                    onClick={() => onApprove(teacher.id)}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />Approve & Verify Credentials
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 text-red-600 border-red-200 hover:bg-red-50 font-semibold"
                    onClick={() => onReject(teacher.id)}
                  >
                    <XCircle className="h-4 w-4 mr-2" />Reject Application
                  </Button>
                </div>
              )}
              {teacher.status === "verified" && (
                <div className="flex gap-3 items-center">
                  <Button
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => onSuspend(teacher.id)}
                  >
                    <Ban className="h-4 w-4 mr-2" />Suspend Teacher
                  </Button>
                  <Button
                    variant="outline"
                    className="text-blue-600 border-blue-200 hover:bg-blue-50 ml-auto"
                    onClick={() => onSendMessage({ name: teacher.name, userId: teacher.userId })}
                  >
                    <Mail className="h-4 w-4 mr-1.5" />Send Message
                  </Button>
                </div>
              )}
              {teacher.status === "suspended" && (
                <div className="flex gap-3">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold"
                    onClick={() => onReactivate(teacher.id)}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />Re-activate Teacher Account
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CourseDetailModal({
  course,
  onClose,
  onApprove,
  onRequestRevision,
  onUnpublish,
}: {
  course: any;
  onClose: () => void;
  onApprove: (id: string) => void;
  onRequestRevision: (id: string) => void;
  onUnpublish: (id: string) => void;
}) {
  const config = usePlatformConfig();
  if (!course) return null;
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl">
          <div className="relative h-40 bg-gray-800 rounded-t-xl overflow-hidden">
            <CourseCover src={course.thumbnail} title={course.title} subject={course.subject} compact className="w-full h-full opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <button onClick={onClose} className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/30 rounded-full p-1">
              <X className="h-5 w-5" />
            </button>
            <div className="absolute bottom-4 left-4 right-16">
              <Dialog.Title className="text-lg font-bold text-white leading-tight">{course.title}</Dialog.Title>
              <p className="text-gray-300 text-sm mt-0.5">{course.teacher} · {course.subject}</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex items-center gap-3">
              <StatusBadge status={course.status} />
              <span className="text-sm text-gray-500">{course.status === "live" ? "Published" : "Updated"} {course.publishDate}</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Price", value: fmt(course.price) },
                { label: "Enrolled", value: course.enrolled },
                { label: "Total Revenue", value: fmt(course.revenue) },
                { label: "Rating", value: course.rating > 0 ? `${course.rating} ★` : "N/A" },
              ].map(s => (
                <div key={s.label} className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-gray-700"><BookOpen className="h-4 w-4 text-gray-400" />{course.modules} Modules</div>
              <div className="flex items-center gap-2 text-gray-700"><Play className="h-4 w-4 text-gray-400" />{course.lessons} Lessons</div>
              {course.revenue > 0 && config && (
                <div className="flex items-center gap-2 text-gray-700">
                  <DollarSign className="h-4 w-4 text-gray-400" />
                  Platform commission ({100 - config.courseSharePercent}%): {fmt(Math.round(course.revenue * (100 - config.courseSharePercent) / 100))}
                </div>
              )}
            </div>

            <Button variant="outline" className="w-full" asChild>
              <Link to={`/learn/${course.id}`} target="_blank"><Eye className="h-4 w-4 mr-2" />Preview Course Content</Link>
            </Button>

            {course.revisionNote && course.status === "revision_needed" && (
              <p className="text-sm bg-red-50 border border-red-100 text-red-700 rounded p-3">Revision requested: {course.revisionNote}</p>
            )}
            {course.status === "pending" && (
              <div className="flex gap-3 pt-2">
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold"
                  onClick={() => onApprove(course.id)}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />Approve & Publish Live
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50 font-semibold"
                  onClick={() => onRequestRevision(course.id)}
                >
                  <XCircle className="h-4 w-4 mr-2" />Request Revision
                </Button>
              </div>
            )}
            {course.status === "live" && (
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="text-red-600 border-red-200 hover:bg-red-50"
                  onClick={() => onUnpublish(course.id)}
                >
                  <Ban className="h-4 w-4 mr-2" />Unpublish Course
                </Button>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function StudentDetailModal({
  student,
  onClose,
  onResetPassword,
  onSendMessage,
  onToggleSuspend,
  onViewActivity,
}: {
  student: any;
  onViewActivity: () => void;
  onClose: () => void;
  onResetPassword: (userId: string, name: string) => void;
  onSendMessage: (recipient: { name: string; userId: string }) => void;
  onToggleSuspend: (id: string, name: string) => void;
}) {
  if (!student) return null;
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 rounded-t-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {student.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <Dialog.Title className="text-xl font-bold text-white">{student.name}</Dialog.Title>
                  <p className="text-blue-100 text-sm">{student.grade} · {student.location}{student.username ? ` · @${student.username}` : ""}</p>
                </div>
              </div>
              <button onClick={onClose} className="text-white/80 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Courses", value: student.coursesEnrolled },
                { label: "Sessions", value: student.sessionsBooked },
                { label: "Total Spent", value: fmt(student.totalSpent) },
                { label: "Progress", value: `${student.progress}%` },
              ].map(s => (
                <div key={s.label} className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-700"><Mail className="h-4 w-4 text-gray-400" />{student.email || "—"}</div>
              <div className="flex items-center gap-2 text-gray-700"><Phone className="h-4 w-4 text-gray-400" />{student.phone}</div>
              <div className="flex items-center gap-2 text-gray-700"><Users className="h-4 w-4 text-gray-400" />Parent: {student.parent}</div>
              <div className="flex items-center gap-2 text-gray-700"><Clock className="h-4 w-4 text-gray-400" />Last active: {student.lastActive}</div>
              <div className="flex items-center gap-2 text-gray-700"><Calendar className="h-4 w-4 text-gray-400" />Joined {student.joinDate}</div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Subjects</p>
              <div className="flex flex-wrap gap-2">
                {student.subjects.length === 0 && <span className="text-xs text-gray-400">None yet</span>}
                {student.subjects.map((s: string) => (
                  <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-600">Overall Progress</span>
                <span className="font-medium">{student.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${student.progress}%` }} />
              </div>
            </div>

            {/* Manage actions */}
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <p className="text-sm font-semibold text-gray-700">Account Management</p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-blue-600 border-blue-200 hover:bg-blue-50 justify-start"
                  onClick={() => onResetPassword(student.userId, student.name)}
                >
                  <UserCheck className="h-3.5 w-3.5 mr-1.5" />Reset Password
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-purple-600 border-purple-200 hover:bg-purple-50 justify-start"
                  onClick={() => onSendMessage({ name: student.name, userId: student.userId })}
                >
                  <Mail className="h-3.5 w-3.5 mr-1.5" />Send Message
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-orange-600 border-orange-200 hover:bg-orange-50 justify-start"
                  onClick={onViewActivity}
                >
                  <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />View Activity
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className={`justify-start ${student.status === "suspended" ? "text-green-600 border-green-200 hover:bg-green-50" : "text-red-600 border-red-200 hover:bg-red-50"}`}
                  onClick={() => onToggleSuspend(student.userId, student.name)}
                >
                  <Ban className="h-3.5 w-3.5 mr-1.5" />{student.status === "suspended" ? "Re-activate Account" : "Suspend Account"}
                </Button>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ParentDetailModal({
  parent,
  onClose,
  onResetPassword,
  onSendMessage,
  onToggleSuspend,
  onViewPayments,
}: {
  parent: any;
  onViewPayments: () => void;
  onClose: () => void;
  onResetPassword: (userId: string, name: string) => void;
  onSendMessage: (recipient: { name: string; userId: string }) => void;
  onToggleSuspend: (id: string, name: string) => void;
}) {
  if (!parent) return null;
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-6 rounded-t-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {parent.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <Dialog.Title className="text-xl font-bold text-white">{parent.name}</Dialog.Title>
                  <p className="text-purple-100 text-sm">{parent.location}</p>
                  <StatusBadge status={parent.status} />
                </div>
              </div>
              <button onClick={onClose} className="text-white/80 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Children", value: parent.children.length },
                { label: "Total Spent", value: fmt(parent.totalSpent) },
                { label: "Course Enrolments", value: parent.enrolments },
              ].map(s => (
                <div key={s.label} className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-700"><Mail className="h-4 w-4 text-gray-400" />{parent.email}</div>
              <div className="flex items-center gap-2 text-gray-700"><Phone className="h-4 w-4 text-gray-400" />{parent.phone}</div>
              <div className="flex items-center gap-2 text-gray-700"><MapPin className="h-4 w-4 text-gray-400" />{parent.location}</div>
              <div className="flex items-center gap-2 text-gray-700"><Calendar className="h-4 w-4 text-gray-400" />Joined {parent.joinDate}</div>
              <div className="flex items-center gap-2 text-gray-700"><Clock className="h-4 w-4 text-gray-400" />Last payment: {parent.lastPayment}</div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Children</p>
              <div className="flex flex-wrap gap-2">
                {parent.children.map((c: string) => (
                  <span key={c} className="bg-purple-50 text-purple-700 text-xs px-3 py-1 rounded-full">{c}</span>
                ))}
              </div>
            </div>

            {/* Manage actions */}
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <p className="text-sm font-semibold text-gray-700">Account Management</p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-blue-600 border-blue-200 hover:bg-blue-50 justify-start"
                  onClick={() => onResetPassword(parent.userId, parent.name)}
                >
                  <UserCheck className="h-3.5 w-3.5 mr-1.5" />Reset Password
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-purple-600 border-purple-200 hover:bg-purple-50 justify-start"
                  onClick={() => onSendMessage({ name: parent.name, userId: parent.userId })}
                >
                  <Mail className="h-3.5 w-3.5 mr-1.5" />Send Message
                </Button>
                {parent.status === "active" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50 justify-start"
                    onClick={() => onToggleSuspend(parent.userId, parent.name)}
                  >
                    <Ban className="h-3.5 w-3.5 mr-1.5" />Suspend Account
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-green-600 border-green-200 hover:bg-green-50 justify-start"
                    onClick={() => onToggleSuspend(parent.userId, parent.name)}
                  >
                    <CheckCircle className="h-3.5 w-3.5 mr-1.5" />Activate Account
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="text-orange-600 border-orange-200 hover:bg-orange-50 justify-start"
                  onClick={onViewPayments}
                >
                  <CreditCard className="h-3.5 w-3.5 mr-1.5" />View Payments
                </Button>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ── Document Preview Modal (Admin Verification) ──────────────────────────────

/** Loads a private document with the admin's token so it can be shown inline */
function useProtectedPreview(url?: string) {
  const [state, setState] = useState<{ url: string | null; type: string; error: string | null }>({ url: null, type: "", error: null });
  useEffect(() => {
    if (!url) return;
    let objectUrl: string | null = null;
    setState({ url: null, type: "", error: null });
    fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(async res => {
        if (!res.ok) throw new Error("This document could not be loaded");
        const blob = await res.blob();
        objectUrl = URL.createObjectURL(blob);
        setState({ url: objectUrl, type: blob.type, error: null });
      })
      .catch(e => setState({ url: null, type: "", error: e.message }));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url]);
  return state;
}

function DocumentPreviewModal({
  doc,
  onClose,
  onApprove,
  onReject,
}: {
  doc: any;
  onClose: () => void;
  onReject?: () => void;
  onApprove?: () => void;
}) {
  const preview = useProtectedPreview(doc?.url);
  if (!doc) return null;
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[70] backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-[calc(100%-2rem)] max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl p-6 shadow-2xl border">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <Dialog.Title className="text-base font-bold text-gray-900">{doc.title}</Dialog.Title>
              <p className="text-xs text-gray-500 mt-0.5 font-mono">{doc.fileName} • {doc.size}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="my-4">
            <div className="flex items-center gap-2 mb-2">
              <StatusBadge status={doc.status === "verified" ? "verified" : doc.status === "rejected" ? "rejected" : "pending"} />
              <span className="text-xs text-gray-500">Check the name, photo and details match the teacher's profile before verifying.</span>
            </div>
            <div className="bg-slate-50 border rounded-xl overflow-hidden h-[55vh] flex items-center justify-center">
              {preview.error ? (
                <p className="text-sm text-red-600 px-6 text-center">{preview.error}</p>
              ) : !preview.url ? (
                <p className="text-sm text-gray-500">Loading document…</p>
              ) : preview.type.startsWith("image/") ? (
                <img src={preview.url} alt={doc.title} className="max-w-full max-h-full object-contain" />
              ) : preview.type === "application/pdf" ? (
                <iframe title={doc.title} src={preview.url} className="w-full h-full border-0" />
              ) : (
                <p className="text-sm text-gray-500 px-6 text-center">This file type can't be previewed here. Use "Open File" to view it.</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t">
            <Button variant="outline" size="sm" onClick={() => openProtectedFile(doc.url).catch(e => toast.error(e.message))}>
              <Download className="h-4 w-4 mr-1.5" /> Open File
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
              {doc.status === "pending" && onReject && (
                <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50" onClick={onReject}>
                  <XCircle className="h-4 w-4 mr-1.5" /> Reject
                </Button>
              )}
              {doc.status !== "verified" && onApprove && (
                <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={onApprove}>
                  <CheckCircle className="h-4 w-4 mr-1.5" /> Mark Document Verified
                </Button>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ── Message Composer Modal ───────────────────────────────────────────────────

const CHANNEL_LABEL: Record<string, string> = { in_app: "In-app", email: "Email", sms: "SMS" };

function MessageComposerModal({
  recipient,
  onClose,
}: {
  recipient: { name: string; userId: string } | null;
  onClose: () => void;
}) {
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState<"in_app" | "email" | "sms" | "all">("in_app");
  const [sending, setSending] = useState(false);

  if (!recipient) return null;

  const handleSend = async () => {
    if (!message.trim()) {
      toast.error("Please enter a message to send");
      return;
    }
    setSending(true);
    try {
      const res = await api.post<{ delivered: string[] }>("/admin/messages", { userId: recipient.userId, message, channel });
      toast.success(`Message sent to ${recipient.name} by ${res.delivered.map(k => CHANNEL_LABEL[k]).join(", ")}`);
      onClose();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-[70] backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl border">
          <div className="flex items-center justify-between pb-3 border-b">
            <div>
              <Dialog.Title className="text-base font-bold text-gray-900">Send Direct Notification</Dialog.Title>
              <p className="text-xs text-gray-500 mt-0.5">Recipient: <span className="font-semibold text-gray-800">{recipient.name}</span></p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="my-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Delivery Channel</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["in_app", "email", "sms", "all"] as const).map(c => (
                  <button key={c} type="button" onClick={() => setChannel(c)}
                    className={`text-xs py-2 rounded-lg border font-medium ${channel === c ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}>
                    {c === "all" ? "All channels" : CHANNEL_LABEL[c]}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-gray-500 mt-1.5">Every message also appears under the bell on their dashboard. Students' email/SMS go to their parent.</p>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Message Content</label>
              <textarea
                rows={4}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Type official notification, verification feedback, or administrative message..."
                className="w-full p-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={handleSend} disabled={sending}>
              <Send className="h-4 w-4 mr-1.5" /> {sending ? "Sending…" : "Send Notification"}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ── Student activity & parent payments ──────────────────────────────────────

function RecordsShell({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] w-[calc(100%-2rem)] max-w-2xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl p-6 shadow-2xl border">
          <div className="flex items-start justify-between pb-3 border-b mb-4">
            <div>
              <Dialog.Title className="text-base font-bold text-gray-900">{title}</Dialog.Title>
              {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="h-5 w-5" /></button>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function StudentActivityModal({ studentId, onClose }: { studentId: string; onClose: () => void }) {
  const { data, isLoading, error } = useApi<any>(`/admin/students/${studentId}/activity`);
  return (
    <RecordsShell title={data ? `${data.name} — Activity` : "Student Activity"} subtitle={data ? `Last active: ${data.lastActive}` : undefined} onClose={onClose}>
      {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error.message}</p>}
      {data && (
        <div className="space-y-5 text-sm">
          <section>
            <h4 className="font-semibold text-gray-800 mb-2">Courses ({data.courses.length})</h4>
            {data.courses.length === 0 && <p className="text-gray-500 text-xs">Not enrolled in any course.</p>}
            {data.courses.map((c: any) => (
              <div key={c.title} className="border rounded-lg p-3 mb-2">
                <div className="flex justify-between gap-2"><span className="font-medium">{c.title}</span>{c.completed && <Badge className="bg-green-600 text-[10px]">Completed</Badge>}</div>
                <p className="text-xs text-gray-500 mt-0.5">{c.lessonsDone}/{c.lessonsTotal} lessons · enrolled {c.enrolled} · last opened {c.lastAccessed}</p>
                <Progress value={c.progress} className="h-1.5 mt-2" />
              </div>
            ))}
          </section>
          <section>
            <h4 className="font-semibold text-gray-800 mb-2">Live Sessions ({data.sessions.length})</h4>
            {data.sessions.length === 0 && <p className="text-gray-500 text-xs">No sessions booked.</p>}
            {data.sessions.map((x: any) => (
              <div key={x.id} className="flex justify-between items-center py-2 border-b last:border-0">
                <span>{x.subject} <span className="text-gray-500">with {x.teacher}</span></span>
                <span className="flex items-center gap-2 text-xs text-gray-500">{x.date}<StatusBadge status={x.status} /></span>
              </div>
            ))}
          </section>
          <section>
            <h4 className="font-semibold text-gray-800 mb-2">Recently Completed Lessons</h4>
            {data.recentLessons.length === 0 && <p className="text-gray-500 text-xs">No lessons completed yet.</p>}
            {data.recentLessons.map((l: any, i: number) => (
              <div key={i} className="flex justify-between py-1.5 text-xs border-b last:border-0"><span>{l.lesson} <span className="text-gray-400">· {l.course}</span></span><span className="text-gray-500">{l.at}</span></div>
            ))}
          </section>
        </div>
      )}
    </RecordsShell>
  );
}

function ParentPaymentsModal({ parentId, onClose }: { parentId: string; onClose: () => void }) {
  const { data, isLoading, error } = useApi<any>(`/admin/parents/${parentId}/payments`);
  return (
    <RecordsShell title={data ? `${data.name} — Payments` : "Payments"} subtitle={data ? `Paid ${fmt(data.totalSpent)} · Refunded ${fmt(data.refunded)}` : undefined} onClose={onClose}>
      {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error.message}</p>}
      {data?.payments.length === 0 && <p className="text-sm text-gray-500">No payments yet.</p>}
      <div className="space-y-2">
        {data?.payments.map((p: any) => (
          <div key={p.id} className="flex items-center justify-between gap-3 p-3 border rounded-lg text-sm">
            <div className="min-w-0">
              <p className="font-medium truncate">{p.description}</p>
              <p className="text-xs text-gray-500">{p.type} · {p.date} · <span className="font-mono">{p.reference}</span></p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-semibold">{fmt(p.amount)}</p>
              <StatusBadge status={p.status} />
            </div>
          </div>
        ))}
      </div>
    </RecordsShell>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { data: dashboardData, isLoading, refetch } = useApi<any>('/admin/dashboard');

  const teachers: any[] = dashboardData?.teachers || [];
  const courses: any[] = dashboardData?.courses || [];
  const students: any[] = dashboardData?.students || [];
  const parents: any[] = dashboardData?.parents || [];
  const withdrawals: any[] = dashboardData?.withdrawals || [];
  const disputes: any[] = dashboardData?.disputes || [];
  const transactions: any[] = dashboardData?.transactions || [];
  const finance = dashboardData?.finance || { thisMonthRevenue: 0, platformEarnings: 0, escrowBalance: 0, pendingPayouts: 0 };

  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [selectedPreviewDoc, setSelectedPreviewDoc] = useState<any | null>(null);
  const [selectedMessageRecipient, setSelectedMessageRecipient] = useState<{ name: string; userId: string } | null>(null);
  const [activityStudentId, setActivityStudentId] = useState<string | null>(null);
  const [paymentsParentId, setPaymentsParentId] = useState<string | null>(null);
  const [showAdminProfile, setShowAdminProfile] = useState(false);
  // Each list tab keeps its own search, so typing on one tab doesn't silently filter another
  const [search, setSearch] = useState({ teachers: "", courses: "", students: "", parents: "" });
  const [teacherStatus, setTeacherStatus] = useState("all");
  const matches = (q: string, ...fields: (string | undefined)[]) => !q || fields.some(f => f?.toLowerCase().includes(q.toLowerCase()));
  const [expandedDispute, setExpandedDispute] = useState<string | null>(null);

  // Modals read from the latest dashboard data so they reflect changes after each action
  const selectedTeacher = teachers.find(t => t.id === selectedTeacherId) ?? null;
  const selectedCourse = courses.find(c => c.id === selectedCourseId) ?? null;
  const selectedStudent = students.find(s => s.id === selectedStudentId) ?? null;
  const selectedParent = parents.find(p => p.id === selectedParentId) ?? null;

  /** Runs an admin action, reports the outcome and reloads the dashboard */
  async function act(call: () => Promise<any>, success: string, kind: "success" | "info" | "warning" | "error" = "success") {
    try {
      const res = await call();
      toast[kind](success);
      await refetch();
      return res;
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  const handleApproveTeacher = (id: string) => act(() => api.post(`/admin/teachers/${id}/approve`), "Teacher approved & verified! Full tutoring and course publishing privileges granted.");
  const handleRejectTeacher = (id: string) => act(() => api.post(`/admin/teachers/${id}/reject`), "Teacher application rejected.", "error");
  const handleSuspendTeacher = (id: string) => act(() => api.post(`/admin/users/${teachers.find(t => t.id === id)?.userId}/suspend`), "Teacher account has been suspended.", "warning");
  const handleReactivateTeacher = (id: string) => act(() => api.post(`/admin/users/${teachers.find(t => t.id === id)?.userId}/activate`), "Teacher account has been re-activated.");

  const handleApproveDoc = async (doc: any) => {
    await act(() => api.post(`/admin/documents/${doc.id}/verify`), `${doc.title} marked as officially verified ✅`);
    setSelectedPreviewDoc(null);
  };

  const handleRejectDoc = async (doc: any) => {
    await act(() => api.post(`/admin/documents/${doc.id}/reject`), `${doc.title} rejected — the teacher will be asked to re-upload`, "warning");
    setSelectedPreviewDoc(null);
  };

  const handleApproveCourse = (id: string) => act(() => api.post(`/admin/courses/${id}/approve`), "Course approved and published to live marketplace!");
  const handleRequestRevision = (id: string) => {
    const note = prompt("What should the teacher change? This is sent to them word for word.")?.trim();
    if (note === undefined) return;
    if (!note) { toast.error("Write the changes the teacher needs to make"); return; }
    act(() => api.post(`/admin/courses/${id}/request-revision`, { note }), "Course flagged for revision. Notification sent to teacher.", "info");
  };
  const handleUnpublishCourse = (id: string) => act(() => api.post(`/admin/courses/${id}/unpublish`), "Course unpublished from live marketplace.", "warning");

  const handleResetPassword = async (userId: string, name: string) => {
    if (!confirm(`Reset ${name}'s password?`)) return;
    try {
      const res = await api.post(`/admin/users/${userId}/reset-password`);
      toast.success(`Temporary password for ${name} (${res.login}): ${res.temporaryPassword}${res.emailed ? " — also emailed to them" : ""}`, {
        duration: Infinity,
        closeButton: true,
        action: { label: "Copy", onClick: () => navigator.clipboard.writeText(res.temporaryPassword) },
      });
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const toggleSuspend = (userId: string, currentlySuspended: boolean) =>
    act(() => api.post(`/admin/users/${userId}/${currentlySuspended ? "activate" : "suspend"}`), currentlySuspended ? "Account re-activated." : "Account suspended.", "info");
  const handleToggleSuspendStudent = (userId: string) => toggleSuspend(userId, students.find(s => s.userId === userId)?.status === "suspended");
  const handleToggleSuspendParent = (userId: string) => toggleSuspend(userId, parents.find(p => p.userId === userId)?.status === "suspended");

  const handleApproveWithdrawal = async (id: string, amount: number, teacher: string) => {
    if (!confirm(`Send ₦${amount.toLocaleString()} to ${teacher}'s bank account?`)) return;
    const res = await act(() => api.post(`/admin/withdrawals/${id}/approve`), `Payout of ₦${amount.toLocaleString()} to ${teacher} sent to Paystack.`);
    if (res?.status === "processing") toast.info("Paystack is sending the transfer. The teacher is notified when it lands.");
  };
  const handleHoldWithdrawal = (id: string, teacher: string) => act(() => api.post(`/admin/withdrawals/${id}/hold`), `Hold status updated for ${teacher}'s withdrawal.`, "warning");
  const handleRejectWithdrawal = (id: string, teacher: string) => {
    const reason = prompt(`Why are you rejecting ${teacher}'s withdrawal? The teacher will see this reason.`)?.trim();
    if (reason === undefined) return;
    if (!reason) { toast.error("Give the teacher a reason"); return; }
    act(() => api.post(`/admin/withdrawals/${id}/reject`, { reason }), "Withdrawal rejected and funds returned to the teacher's balance.", "warning");
  };

  const handleResolveDispute = (id: string, outcome: "release" | "refund", d: any) => {
    const msg = outcome === "refund" ? `Refund ${fmt(d.amount)} to the parent of ${d.student}?` : `Release ${fmt(d.amount)} escrow to ${d.teacher}?`;
    if (!confirm(msg)) return;
    act(() => api.post(`/admin/disputes/${id}/resolve`, { outcome }), outcome === "refund" ? "Dispute resolved — parent refunded." : "Dispute resolved — escrow released to teacher.");
  };

  const stats = dashboardData?.stats || { totalRevenue: 0, platformCommission: 0, teacherPayouts: 0, pendingWithdrawals: 0, pendingTeachers: 0, pendingCourses: 0, activeDisputes: 0, totalStudents: 0, totalTeachers: 0, totalParents: 0 };

  if (isLoading && !dashboardData) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading admin dashboard…</div>;

  const pendingTeachers = teachers.filter((t: any) => t.status === "pending");
  const pendingCourses = courses.filter((c: any) => c.status === "pending");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-green-600" />
              <span className="font-bold text-lg">NaijaTeachers Admin</span>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAdminProfile(true)}
                className="flex items-center gap-1.5 border-green-200 hover:bg-green-50 text-gray-800"
              >
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span className="hidden sm:inline">Admin Profile</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch().then(() => toast.success("Dashboard data refreshed"))}
              >
                <RefreshCw className="h-4 w-4 mr-1" />Refresh
              </Button>
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Platform overview — {new Date().toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })} · {stats.totalTeachers} verified teachers · {stats.totalParents} parents · {stats.totalStudents} students</p>
          </div>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Revenue", value: fmt(stats.totalRevenue), icon: <DollarSign className="h-5 w-5" />, color: "text-green-600 bg-green-50" },
            { label: "Platform Commission", value: fmt(stats.platformCommission), icon: <TrendingUp className="h-5 w-5" />, color: "text-blue-600 bg-blue-50" },
            { label: "Teacher Payouts", value: fmt(stats.teacherPayouts), icon: <Wallet className="h-5 w-5" />, color: "text-purple-600 bg-purple-50" },
            { label: "Pending Withdrawals", value: fmt(stats.pendingWithdrawals), icon: <CreditCard className="h-5 w-5" />, color: "text-orange-600 bg-orange-50" },
            { label: "Active Disputes", value: stats.activeDisputes, icon: <AlertCircle className="h-5 w-5" />, color: "text-red-600 bg-red-50" },
          ].map(s => (
            <Card key={s.label} className="border border-gray-200 shadow-sm">
              <CardContent className="pt-5 pb-4 px-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                    <p className="text-xl font-bold text-gray-900">{s.value}</p>
                  </div>
                  <div className={`${s.color} p-2 rounded-lg`}>{s.icon}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="overview">
          <div className="overflow-x-auto">
            <TabsList className="mb-6 flex w-max gap-1">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="finance">
                Finance
                {withdrawals.length > 0 && <span className="ml-1.5 bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{withdrawals.length}</span>}
              </TabsTrigger>
              <TabsTrigger value="teachers">
                Teachers
                {stats.pendingTeachers > 0 && <span className="ml-1.5 bg-yellow-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{stats.pendingTeachers}</span>}
              </TabsTrigger>
              <TabsTrigger value="courses">
                Courses
                {stats.pendingCourses > 0 && <span className="ml-1.5 bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{stats.pendingCourses}</span>}
              </TabsTrigger>
              <TabsTrigger value="students">Students</TabsTrigger>
              <TabsTrigger value="parents">Parents</TabsTrigger>
              <TabsTrigger value="disputes">
                Disputes
                {stats.activeDisputes > 0 && <span className="ml-1.5 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{stats.activeDisputes}</span>}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ── OVERVIEW ── */}
          <TabsContent value="overview">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Monthly Revenue</CardTitle>
                  <CardDescription>Tutoring vs. course revenue</CardDescription>
                </CardHeader>
                <CardContent>
                  <RevenueAreaChart monthlyRevenue={dashboardData?.monthlyRevenue || []} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Revenue Sources</CardTitle>
                  <CardDescription>Breakdown by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <RevenuePieChart revenueBreakdown={dashboardData?.revenueBreakdown || []} />
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base">Platform Commission Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <CommissionBarChart monthlyRevenue={dashboardData?.monthlyRevenue || []} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── FINANCE ── */}
          <TabsContent value="finance">
            <div className="space-y-6">
              {/* Finance KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "This Month Revenue", value: fmt(finance.thisMonthRevenue) },
                  { label: "Platform Earnings", value: fmt(finance.platformEarnings) },
                  { label: "Escrow Balance", value: fmt(finance.escrowBalance) },
                  { label: "Pending Payouts", value: fmt(finance.pendingPayouts) },
                ].map(k => (
                  <Card key={k.label} className="border border-gray-200 shadow-sm">
                    <CardContent className="pt-4 px-4 pb-4">
                      <p className="text-xs text-gray-500">{k.label}</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{k.value}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Transactions */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Recent Transactions</CardTitle>
                    <CardDescription>All platform financial activity</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => {
                    const csv = ["Reference,Date,Type,User,Amount,Commission,Status", ...transactions.map(t => [t.id, t.date, t.type, t.user, t.amount, t.commission, t.status].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
                    a.download = `naijateachers-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
                    a.click();
                  }}>
                    <Download className="h-4 w-4 mr-1" />Export
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-y border-gray-100">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Transaction</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">User</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Amount</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Commission</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {transactions.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-500">No transactions yet.</td></tr>}
                        {transactions.map(t => (
                          <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <span className="font-mono text-xs text-gray-400">{t.id}</span>
                              <p className="font-medium text-gray-900">{t.type}</p>
                            </td>
                            <td className="px-4 py-3 text-gray-500">{t.date}</td>
                            <td className="px-4 py-3 text-gray-700">{t.user}</td>
                            <td className={`px-4 py-3 text-right font-semibold ${t.amount < 0 ? "text-red-600" : "text-green-600"}`}>
                              {t.amount < 0 ? "-" : "+"}{fmt(t.amount)}
                            </td>
                            <td className="px-4 py-3 text-right text-gray-600">
                              {t.commission !== 0 ? fmt(t.commission) : "—"}
                            </td>
                            <td className="px-4 py-3 text-center"><StatusBadge status={t.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Pending Withdrawals */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Pending Withdrawal Requests</CardTitle>
                    <CardDescription>Approving sends the money to the teacher's bank by Paystack Transfer</CardDescription>
                  </div>
                  <Badge className="bg-orange-100 text-orange-700 border-orange-200">{withdrawals.length} pending</Badge>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-y border-gray-100">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">ID</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Teacher</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Bank</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Requested</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Amount</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {withdrawals.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-8 text-gray-500">
                              No withdrawal requests waiting for review.
                            </td>
                          </tr>
                        ) : (
                          withdrawals.map(w => (
                            <tr key={w.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-4 py-3 font-mono text-xs text-gray-400">{w.ref}</td>
                              <td className="px-4 py-3">
                                <p className="font-medium text-gray-900">{w.teacher}</p>
                                <p className="text-xs text-gray-500">{w.subject}</p>
                              </td>
                              <td className="px-4 py-3 text-gray-600">{w.bank}<p className="text-xs text-gray-400">{w.accountName}</p></td>
                              <td className="px-4 py-3 text-gray-500">{w.requestDate}</td>
                              <td className="px-4 py-3 text-right font-semibold text-gray-900">{fmt(w.amount)}</td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex gap-2 justify-end">
                                  <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 h-7 px-3 text-xs text-white"
                                    onClick={() => handleApproveWithdrawal(w.id, w.amount, w.teacher)}
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className={`h-7 px-3 text-xs ${w.onHold ? "text-orange-600 border-orange-300 bg-orange-50" : "text-red-600 border-red-200 hover:bg-red-50"}`}
                                    onClick={() => handleHoldWithdrawal(w.id, w.teacher)}
                                  >
                                    {w.onHold ? "On Hold" : "Hold"}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 px-3 text-xs text-red-600 border-red-200 hover:bg-red-50"
                                    onClick={() => handleRejectWithdrawal(w.id, w.teacher)}
                                  >
                                    Reject
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── TEACHERS ── */}
          <TabsContent value="teachers">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Search teachers..."
                    value={search.teachers}
                    onChange={e => setSearch(prev => ({ ...prev, teachers: e.target.value }))}
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <select value={teacherStatus} onChange={e => setTeacherStatus(e.target.value)} aria-label="Filter by status"
                    className="border border-gray-200 rounded-lg text-sm py-2 px-2 focus:outline-none focus:ring-2 focus:ring-green-500">
                    <option value="all">All statuses</option>
                    <option value="pending">Pending review</option>
                    <option value="verified">Verified</option>
                    <option value="rejected">Rejected</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-y border-gray-100">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Teacher</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Subject</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Location</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Rating</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Students</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Earnings</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                          <th className="px-4 py-3" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {teachers
                          .filter(t => (teacherStatus === "all" || t.status === teacherStatus) && matches(search.teachers, t.name, t.subject, t.email, t.location))
                          .map(t => (
                          <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 text-xs font-bold flex-shrink-0">
                                  {t.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{t.name}</p>
                                  <p className="text-xs text-gray-400">{t.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3"><Badge variant="outline" className="text-xs">{t.subject}</Badge></td>
                            <td className="px-4 py-3 text-gray-600">{t.location}</td>
                            <td className="px-4 py-3 text-center">{t.rating > 0 ? <span className="text-yellow-600 font-medium">{t.rating} ★</span> : <span className="text-gray-400">—</span>}</td>
                            <td className="px-4 py-3 text-right text-gray-700">{t.students}</td>
                            <td className="px-4 py-3 text-right font-medium text-gray-900">{t.earnings > 0 ? fmt(t.earnings) : "—"}</td>
                            <td className="px-4 py-3 text-center"><StatusBadge status={t.status} /></td>
                            <td className="px-4 py-3 text-right">
                              <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => setSelectedTeacherId(t.id)}>
                                <Eye className="h-3 w-3 mr-1" />View
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── COURSES ── */}
          <TabsContent value="courses">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Search courses..."
                    value={search.courses}
                    onChange={e => setSearch(prev => ({ ...prev, courses: e.target.value }))}
                  />
                </div>
              </div>

              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-y border-gray-100">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Course</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Teacher</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Price</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Enrolled</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Revenue</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Rating</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                          <th className="px-4 py-3" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {courses
                          .filter(c => matches(search.courses, c.title, c.teacher, c.subject))
                          .map(c => (
                          <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <CourseCover src={c.thumbnail} title={c.title} subject={c.subject} compact className="w-12 h-8 rounded flex-shrink-0 p-1.5" />
                                <div>
                                  <p className="font-medium text-gray-900 line-clamp-1">{c.title}</p>
                                  <p className="text-xs text-gray-400">{c.modules}m · {c.lessons}l</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-600">{c.teacher}</td>
                            <td className="px-4 py-3 text-right font-medium">{fmt(c.price)}</td>
                            <td className="px-4 py-3 text-right text-gray-700">{c.enrolled}</td>
                            <td className="px-4 py-3 text-right font-medium text-green-700">{c.revenue > 0 ? fmt(c.revenue) : "—"}</td>
                            <td className="px-4 py-3 text-center">{c.rating > 0 ? <span className="text-yellow-600">{c.rating} ★</span> : <span className="text-gray-400">—</span>}</td>
                            <td className="px-4 py-3 text-center"><StatusBadge status={c.status} /></td>
                            <td className="px-4 py-3 text-right">
                              <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => setSelectedCourseId(c.id)}>
                                <Eye className="h-3 w-3 mr-1" />View
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── STUDENTS ── */}
          <TabsContent value="students">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Search students..."
                    value={search.students}
                    onChange={e => setSearch(prev => ({ ...prev, students: e.target.value }))}
                  />
                </div>
              </div>

              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-y border-gray-100">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Student</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Grade</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Location</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Courses</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Sessions</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Total Spent</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Progress</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Last Active</th>
                          <th className="px-4 py-3" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {students
                          .filter(s => matches(search.students, s.name, s.username, s.parent))
                          .map(s => (
                          <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">
                                  {s.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{s.name}</p>
                                  <p className="text-xs text-gray-400">{s.username ? `@${s.username}` : ""} · {s.parent}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3"><Badge variant="outline" className="text-xs">{s.grade}</Badge></td>
                            <td className="px-4 py-3 text-gray-600">{s.location}</td>
                            <td className="px-4 py-3 text-right text-gray-700">{s.coursesEnrolled}</td>
                            <td className="px-4 py-3 text-right text-gray-700">{s.sessionsBooked}</td>
                            <td className="px-4 py-3 text-right font-medium">{fmt(s.totalSpent)}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2 justify-center">
                                <div className="w-16 bg-gray-200 rounded-full h-1.5">
                                  <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${s.progress}%` }} />
                                </div>
                                <span className="text-xs text-gray-600 w-8">{s.progress}%</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-500">{s.lastActive}</td>
                            <td className="px-4 py-3 text-right">
                              <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => setSelectedStudentId(s.id)}>
                                <Eye className="h-3 w-3 mr-1" />View
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── PARENTS ── */}
          <TabsContent value="parents">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Search parents..."
                    value={search.parents}
                    onChange={e => setSearch(prev => ({ ...prev, parents: e.target.value }))}
                  />
                </div>
              </div>

              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-y border-gray-100">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Parent</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Location</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Children</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Enrolments</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Total Spent</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Last Payment</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                          <th className="px-4 py-3" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {parents
                          .filter(p => matches(search.parents, p.name, p.email, p.phone))
                          .map(p => (
                          <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 text-xs font-bold flex-shrink-0">
                                  {p.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{p.name}</p>
                                  <p className="text-xs text-gray-400">{p.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-600">{p.location}</td>
                            <td className="px-4 py-3 text-center text-gray-700">{p.children.length}</td>
                            <td className="px-4 py-3 text-center text-gray-700">{p.enrolments}</td>
                            <td className="px-4 py-3 text-right font-medium">{fmt(p.totalSpent)}</td>
                            <td className="px-4 py-3 text-gray-500">{p.lastPayment}</td>
                            <td className="px-4 py-3 text-center"><StatusBadge status={p.status} /></td>
                            <td className="px-4 py-3 text-right">
                              <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => setSelectedParentId(p.id)}>
                                <Eye className="h-3 w-3 mr-1" />View
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── DISPUTES ── */}
          <TabsContent value="disputes">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Active Disputes</CardTitle>
                  <CardDescription>Resolve payment and session disputes</CardDescription>
                </div>
                <Badge variant="outline" className="border-red-200 text-red-700 bg-red-50">
                  {disputes.length} active
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {disputes.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-xl">
                      <CheckCircle className="h-10 w-10 text-green-600 mx-auto mb-2 opacity-80" />
                      <p className="font-semibold text-gray-800">No open disputes</p>
                      <p className="text-xs text-gray-400 mt-1">Disputes parents raise about a session appear here.</p>
                    </div>
                  ) : (
                    disputes.map(d => (
                      <div key={d.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-mono text-xs text-gray-400">{d.ref}</span>
                              <Badge variant="outline" className={d.priority === "high" ? "text-red-600 border-red-200" : d.priority === "medium" ? "text-orange-600 border-orange-200" : "text-gray-600"}>
                                {d.priority} priority
                              </Badge>
                              <span className="text-xs text-gray-400">{d.type}</span>
                            </div>
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">{d.student}</span> vs <span className="font-medium">{d.teacher}</span>
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Amount in dispute: <span className="font-medium text-gray-700">{fmt(d.amount)}</span> · Filed {d.filed}</p>
                            {expandedDispute === d.id && <p className="text-sm text-gray-700 bg-gray-50 border rounded p-2 mt-2">“{d.reason}”</p>}
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <Button
                              size="sm"
                              className="h-7 px-3 text-xs bg-green-600 hover:bg-green-700 text-white"
                              onClick={() => handleResolveDispute(d.id, "release", d)}
                            >
                              Release to Teacher
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-3 text-xs text-red-600 border-red-200"
                              onClick={() => handleResolveDispute(d.id, "refund", d)}
                            >
                              Refund Parent
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-3 text-xs"
                              onClick={() => setExpandedDispute(expandedDispute === d.id ? null : d.id)}
                            >
                              {expandedDispute === d.id ? "Hide" : "Review"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Detail Modals */}
      {selectedTeacher && (
        <TeacherDetailModal
          teacher={selectedTeacher}
          onClose={() => setSelectedTeacherId(null)}
          onApprove={handleApproveTeacher}
          onReject={handleRejectTeacher}
          onSuspend={handleSuspendTeacher}
          onReactivate={handleReactivateTeacher}
          onSendMessage={(r) => setSelectedMessageRecipient(r)}
          onPreviewDoc={(doc) => setSelectedPreviewDoc(doc)}
        />
      )}
      {selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          onClose={() => setSelectedCourseId(null)}
          onApprove={handleApproveCourse}
          onRequestRevision={handleRequestRevision}
          onUnpublish={handleUnpublishCourse}
        />
      )}
      {selectedStudent && (
        <StudentDetailModal
          student={selectedStudent}
          onClose={() => setSelectedStudentId(null)}
          onResetPassword={handleResetPassword}
          onSendMessage={(r) => setSelectedMessageRecipient(r)}
          onToggleSuspend={handleToggleSuspendStudent}
          onViewActivity={() => setActivityStudentId(selectedStudent.id)}
        />
      )}
      {activityStudentId && <StudentActivityModal studentId={activityStudentId} onClose={() => setActivityStudentId(null)} />}
      {selectedParent && (
        <ParentDetailModal
          parent={selectedParent}
          onClose={() => setSelectedParentId(null)}
          onResetPassword={handleResetPassword}
          onSendMessage={(r) => setSelectedMessageRecipient(r)}
          onToggleSuspend={handleToggleSuspendParent}
          onViewPayments={() => setPaymentsParentId(selectedParent.id)}
        />
      )}
      {paymentsParentId && <ParentPaymentsModal parentId={paymentsParentId} onClose={() => setPaymentsParentId(null)} />}

      {/* Document Inspector Modal */}
      {selectedPreviewDoc && (
        <DocumentPreviewModal
          doc={selectedPreviewDoc}
          onClose={() => setSelectedPreviewDoc(null)}
          onApprove={() => handleApproveDoc(selectedPreviewDoc)}
          onReject={() => handleRejectDoc(selectedPreviewDoc)}
        />
      )}

      {/* Direct Messaging Composer */}
      {selectedMessageRecipient && (
        <MessageComposerModal
          recipient={selectedMessageRecipient}
          onClose={() => setSelectedMessageRecipient(null)}
        />
      )}

      {/* Admin User Profile */}
      <UserProfileModal
        isOpen={showAdminProfile}
        onClose={() => setShowAdminProfile(false)}
        role="admin"
      />
    </div>
  );
}
