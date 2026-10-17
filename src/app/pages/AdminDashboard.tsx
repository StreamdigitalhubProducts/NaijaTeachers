import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import * as Dialog from "@radix-ui/react-dialog";
import UserProfileModal from "../components/UserProfileModal";
import {
  GraduationCap, CheckCircle, XCircle, Users, BookOpen, DollarSign,
  TrendingUp, AlertCircle, Star, MapPin, Clock, Eye, ChevronRight,
  ArrowUpRight, ArrowDownRight, Wallet, CreditCard, BarChart2,
  UserCheck, UserX, X, Phone, Mail, Calendar, Award, Play,
  ShieldCheck, Ban, Download, Filter, Search, RefreshCw, FileCheck, FileText, Send
} from "lucide-react";
import { useApi } from "../../hooks/useApi";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// ── Isolated chart components (each must be its own component so recharts
//    ChartLayoutContext instances don't share keys across chart siblings) ───────

function RevenueAreaChart() {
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

function RevenuePieChart() {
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

function CommissionBarChart() {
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

// ── Data ─────────────────────────────────────────────────────────────────────

const monthlyRevenue = [
  { month: "Jan", tutoring: 32000, courses: 14000, platform: 9200 },
  { month: "Feb", tutoring: 41000, courses: 18000, platform: 11800 },
  { month: "Mar", tutoring: 38000, courses: 21000, platform: 11800 },
  { month: "Apr", tutoring: 52000, courses: 25000, platform: 15400 },
  { month: "May", tutoring: 61000, courses: 29000, platform: 18000 },
  { month: "Jun", tutoring: 74000, courses: 34000, platform: 21600 },
];

const revenueBreakdown = [
  { name: "Live Tutoring (80/20)", value: 298000, color: "#16a34a" },
  { name: "Course Sales (70/30)", value: 141000, color: "#2563eb" },
  { name: "Late Fees & Other", value: 12000, color: "#d97706" },
];

const transactions = [
  { id: "TXN-8821", date: "25 Jun 2026", type: "Course Purchase", user: "Mrs. Adaobi Okafor", amount: 15000, status: "completed", commission: 4500 },
  { id: "TXN-8820", date: "25 Jun 2026", type: "Session Escrow", user: "Mr. Babatunde Ojo", amount: 8000, status: "held", commission: 1600 },
  { id: "TXN-8819", date: "24 Jun 2026", type: "Teacher Payout", user: "Dr. Ngozi Eze", amount: -22400, status: "completed", commission: 0 },
  { id: "TXN-8818", date: "24 Jun 2026", type: "Course Purchase", user: "Mr. Emeka Nwosu", amount: 12500, status: "completed", commission: 3750 },
  { id: "TXN-8817", date: "23 Jun 2026", type: "Withdrawal", user: "Mrs. Fatima Musa", amount: -18000, status: "completed", commission: 0 },
  { id: "TXN-8816", date: "23 Jun 2026", type: "Session Escrow", user: "Miss Temi Oladele", amount: 6000, status: "released", commission: 1200 },
  { id: "TXN-8815", date: "22 Jun 2026", type: "Refund", user: "Mr. Chidi Obi", amount: -9000, status: "refunded", commission: -2700 },
  { id: "TXN-8814", date: "22 Jun 2026", type: "Course Purchase", user: "Mrs. Grace Adeleke", amount: 18000, status: "completed", commission: 5400 },
];

const pendingWithdrawals = [
  { id: "WD-441", teacher: "Mr. Taiwo Afolabi", subject: "Mathematics", amount: 34600, requestDate: "24 Jun 2026", bank: "GTBank ****4521" },
  { id: "WD-440", teacher: "Mrs. Chinwe Udo", subject: "English", amount: 22000, requestDate: "23 Jun 2026", bank: "Zenith Bank ****7893" },
  { id: "WD-439", teacher: "Dr. Yusuf Salami", subject: "Physics", amount: 51200, requestDate: "22 Jun 2026", bank: "First Bank ****2210" },
  { id: "WD-438", teacher: "Miss Amaka Osei", subject: "Biology", amount: 18400, requestDate: "21 Jun 2026", bank: "Access Bank ****6644" },
];

const allTeachers = [
  { id: 1, name: "Dr. Ngozi Eze", email: "ngozi.eze@example.com", phone: "+234 803 456 7890", subject: "Mathematics", location: "Lagos", rating: 4.9, students: 47, earnings: 284000, sessions: 312, status: "verified", joinDate: "15 Jan 2025", badge: "Expert", courses: 3, bio: "PhD Mathematics from University of Lagos. WAEC chief examiner with 12 years experience.", qualification: "PhD Mathematics, MSc Statistics" },
  { id: 2, name: "Mr. Taiwo Afolabi", email: "taiwo.a@example.com", phone: "+234 806 789 0123", subject: "Physics", location: "Abuja", rating: 4.7, students: 31, earnings: 187000, sessions: 198, status: "verified", joinDate: "3 Mar 2025", badge: "Pro", courses: 2, bio: "BSc Physics (First Class), JAMB subject matter expert.", qualification: "BSc Physics (First Class)" },
  { id: 3, name: "Mrs. Fatima Musa", email: "fatima.musa@example.com", phone: "+234 802 345 6789", subject: "Chemistry", location: "Kano", rating: 4.8, students: 28, earnings: 142000, sessions: 167, status: "verified", joinDate: "8 Feb 2025", badge: "Pro", courses: 1, bio: "Chemistry teacher at Federal Government College with WAEC training.", qualification: "MSc Chemistry, PGDE" },
  { id: 4, name: "Mrs. Folake Adeyemi", email: "folake.adeyemi@example.com", phone: "+234 805 234 5678", subject: "Chemistry", location: "Ibadan", rating: 0, students: 0, earnings: 0, sessions: 0, status: "pending", joinDate: "23 Jun 2026", badge: "None", courses: 0, bio: "Secondary school chemistry teacher seeking to expand online.", qualification: "BSc Chemistry, PGDE" },
  { id: 5, name: "Mr. Ibrahim Hassan", email: "ibrahim.hassan@example.com", phone: "+234 807 890 1234", subject: "Economics", location: "Abuja", rating: 0, students: 0, earnings: 0, sessions: 0, status: "pending", joinDate: "22 Jun 2026", badge: "None", courses: 0, bio: "Economist and secondary school teacher, 8 years experience.", qualification: "BSc Economics, MEd" },
  { id: 6, name: "Miss Amaka Osei", email: "amaka.osei@example.com", phone: "+234 809 012 3456", subject: "Biology", location: "Port Harcourt", rating: 4.6, students: 19, earnings: 97000, sessions: 123, status: "verified", joinDate: "11 Apr 2025", badge: "Rising", courses: 1, bio: "Biology teacher specializing in WAEC/NECO exam preparation.", qualification: "BSc Biology, NCE" },
];

const allCourses = [
  { id: 1, title: "SS3 Mathematics for WAEC & JAMB", teacher: "Dr. Ngozi Eze", subject: "Mathematics", price: 15000, enrolled: 234, rating: 4.9, modules: 8, lessons: 42, revenue: 2145000, status: "live", publishDate: "20 Feb 2025", thumbnail: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=120&h=80&fit=crop" },
  { id: 2, title: "JAMB Physics Complete Prep", teacher: "Mr. Taiwo Afolabi", subject: "Physics", price: 12500, enrolled: 187, rating: 4.7, modules: 6, lessons: 34, revenue: 1487500, status: "live", publishDate: "15 Apr 2025", thumbnail: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=120&h=80&fit=crop" },
  { id: 3, title: "JSS1 Basic Science", teacher: "Mr. Tunde Balogun", subject: "Basic Science", price: 8000, enrolled: 0, rating: 0, modules: 4, lessons: 16, revenue: 0, status: "pending", publishDate: "22 Jun 2026", thumbnail: "https://images.unsplash.com/photo-1532094349884-543559b8bf18?w=120&h=80&fit=crop" },
  { id: 4, title: "SS3 Chemistry for WAEC", teacher: "Mrs. Fatima Musa", subject: "Chemistry", price: 13500, enrolled: 142, rating: 4.8, modules: 5, lessons: 28, revenue: 1196100, status: "live", publishDate: "10 Mar 2025", thumbnail: "https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=120&h=80&fit=crop" },
  { id: 5, title: "English Language Mastery", teacher: "Mrs. Chinwe Udo", subject: "English", price: 10000, enrolled: 198, rating: 4.6, modules: 7, lessons: 38, revenue: 1386000, status: "live", publishDate: "5 Mar 2025", thumbnail: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=120&h=80&fit=crop" },
  { id: 6, title: "WAEC Biology Complete Guide", teacher: "Miss Amaka Osei", subject: "Biology", price: 11000, enrolled: 0, rating: 0, modules: 3, lessons: 12, revenue: 0, status: "pending", publishDate: "23 Jun 2026", thumbnail: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=120&h=80&fit=crop" },
];

const allStudents = [
  { id: 1, name: "Chidi Obi", email: "chidi.obi@example.com", phone: "+234 811 234 5678", age: 16, grade: "SS3", parent: "Mr. Emmanuel Obi", location: "Lagos", joinDate: "10 Feb 2025", coursesEnrolled: 3, sessionsBooked: 24, totalSpent: 67500, progress: 78, lastActive: "Today", subjects: ["Mathematics", "Physics", "Chemistry"] },
  { id: 2, name: "Amira Hassan", email: "amira.h@example.com", phone: "+234 802 345 6789", age: 14, grade: "JSS3", parent: "Mrs. Hauwa Hassan", location: "Abuja", joinDate: "5 Mar 2025", coursesEnrolled: 2, sessionsBooked: 12, totalSpent: 32000, progress: 65, lastActive: "Yesterday", subjects: ["English", "Basic Science"] },
  { id: 3, name: "Temi Oladele", email: "temi.o@example.com", phone: "+234 806 789 0123", age: 17, grade: "SS3", parent: "Dr. Bolaji Oladele", location: "Ibadan", joinDate: "20 Jan 2025", coursesEnrolled: 4, sessionsBooked: 38, totalSpent: 124000, progress: 91, lastActive: "Today", subjects: ["Mathematics", "Physics", "Chemistry", "Biology"] },
  { id: 4, name: "Fatimah Abdullahi", email: "fatimah.a@example.com", phone: "+234 808 901 2345", age: 15, grade: "SS2", parent: "Alhaji Usman Abdullahi", location: "Kano", joinDate: "14 Apr 2025", coursesEnrolled: 2, sessionsBooked: 8, totalSpent: 28500, progress: 42, lastActive: "3 days ago", subjects: ["English", "Economics"] },
  { id: 5, name: "Emeka Nwosu", email: "emeka.n@example.com", phone: "+234 803 456 7890", age: 13, grade: "JSS2", parent: "Mrs. Ngozi Nwosu", location: "Port Harcourt", joinDate: "1 May 2025", coursesEnrolled: 1, sessionsBooked: 6, totalSpent: 14500, progress: 55, lastActive: "2 days ago", subjects: ["Basic Science"] },
];

const allParents = [
  { id: 1, name: "Mr. Emmanuel Obi", email: "emmanuel.obi@example.com", phone: "+234 811 234 5678", location: "Lagos", joinDate: "10 Feb 2025", children: ["Chidi Obi"], totalSpent: 67500, activeSubscriptions: 2, lastPayment: "20 Jun 2026", paymentMethod: "Paystack Card ****4421", status: "active" },
  { id: 2, name: "Mrs. Hauwa Hassan", email: "hauwa.hassan@example.com", phone: "+234 802 345 6789", location: "Abuja", joinDate: "5 Mar 2025", children: ["Amira Hassan"], totalSpent: 32000, activeSubscriptions: 1, lastPayment: "18 Jun 2026", paymentMethod: "Paystack Card ****7732", status: "active" },
  { id: 3, name: "Dr. Bolaji Oladele", email: "bolaji.oladele@example.com", phone: "+234 806 789 0123", location: "Ibadan", joinDate: "20 Jan 2025", children: ["Temi Oladele"], totalSpent: 124000, activeSubscriptions: 3, lastPayment: "24 Jun 2026", paymentMethod: "Bank Transfer", status: "active" },
  { id: 4, name: "Alhaji Usman Abdullahi", email: "usman.a@example.com", phone: "+234 808 901 2345", location: "Kano", joinDate: "14 Apr 2025", children: ["Fatimah Abdullahi"], totalSpent: 28500, activeSubscriptions: 1, lastPayment: "15 Jun 2026", paymentMethod: "Paystack Card ****9901", status: "active" },
  { id: 5, name: "Mrs. Ngozi Nwosu", email: "ngozi.nwosu@example.com", phone: "+234 803 456 7890", location: "Port Harcourt", joinDate: "1 May 2025", children: ["Emeka Nwosu"], totalSpent: 14500, activeSubscriptions: 1, lastPayment: "10 Jun 2026", paymentMethod: "Paystack Card ****3312", status: "inactive" },
];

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
  teacher: typeof allTeachers[0] | null;
  onClose: () => void;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onSuspend: (id: number) => void;
  onReactivate: (id: number) => void;
  onPreviewDoc: (doc: { title: string; fileName: string; size: string; status: string }) => void;
  onSendMessage: (name: string) => void;
}) {
  if (!teacher) return null;

  const docs = [
    {
      title: "Government Identification (NIN)",
      fileName: `NIN_Slip_${teacher.name.replace(/[^a-zA-Z]/g, "")}.pdf`,
      size: "1.4 MB",
      status: teacher.status === "verified" ? "verified" : "pending",
    },
    {
      title: "Academic Degree Certificate",
      fileName: `${teacher.qualification.split(",")[0].replace(/\s+/g, "_")}_Cert.pdf`,
      size: "2.8 MB",
      status: teacher.status === "verified" ? "verified" : "pending",
    },
    {
      title: "TRCN Teaching Accreditation License",
      fileName: "TRCN_License_Registration.pdf",
      size: "950 KB",
      status: teacher.status === "verified" ? "verified" : "pending",
    },
    {
      title: "Teaching Curriculum Vitae (CV)",
      fileName: `CV_${teacher.name.replace(/[^a-zA-Z]/g, "")}_2026.pdf`,
      size: "620 KB",
      status: teacher.status === "verified" ? "verified" : "pending",
    },
  ];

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
                  <h3 className="font-semibold text-gray-900 text-sm">Submitted Verification Documents (4 of 4)</h3>
                </div>
                <Badge variant="outline" className={`text-xs ${teacher.status === "verified" ? "bg-green-50 text-green-700 border-green-200" : "bg-yellow-50 text-yellow-700 border-yellow-200"}`}>
                  {teacher.status === "verified" ? "All Verified ✅" : "Pending Admin Review ⏳"}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {docs.map(doc => (
                  <div key={doc.title} className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between gap-2 hover:border-gray-300 transition-colors">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">{doc.title}</p>
                        <p className="text-[11px] font-mono text-gray-500 truncate">{doc.fileName} • {doc.size}</p>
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
              {teacher.status === "pending" && (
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
                    onClick={() => onSendMessage(teacher.name)}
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
  course: typeof allCourses[0] | null;
  onClose: () => void;
  onApprove: (id: number) => void;
  onRequestRevision: (id: number) => void;
  onUnpublish: (id: number) => void;
}) {
  if (!course) return null;
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl">
          <div className="relative h-40 bg-gray-800 rounded-t-xl overflow-hidden">
            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover opacity-70" />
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
              <span className="text-sm text-gray-500">Published {course.publishDate}</span>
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
              {course.revenue > 0 && (
                <div className="flex items-center gap-2 text-gray-700">
                  <DollarSign className="h-4 w-4 text-gray-400" />
                  Platform commission: {fmt(Math.round(course.revenue * 0.3))}
                </div>
              )}
            </div>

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
}: {
  student: typeof allStudents[0] | null;
  onClose: () => void;
  onResetPassword: (name: string, email: string) => void;
  onSendMessage: (name: string) => void;
  onToggleSuspend: (id: number, name: string) => void;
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
                  <p className="text-blue-100 text-sm">{student.grade} · {student.location} · Age {student.age}</p>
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
              <div className="flex items-center gap-2 text-gray-700"><Mail className="h-4 w-4 text-gray-400" />{student.email}</div>
              <div className="flex items-center gap-2 text-gray-700"><Phone className="h-4 w-4 text-gray-400" />{student.phone}</div>
              <div className="flex items-center gap-2 text-gray-700"><Users className="h-4 w-4 text-gray-400" />Parent: {student.parent}</div>
              <div className="flex items-center gap-2 text-gray-700"><Clock className="h-4 w-4 text-gray-400" />Last active: {student.lastActive}</div>
              <div className="flex items-center gap-2 text-gray-700"><Calendar className="h-4 w-4 text-gray-400" />Joined {student.joinDate}</div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Subjects</p>
              <div className="flex flex-wrap gap-2">
                {student.subjects.map(s => (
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
                  onClick={() => onResetPassword(student.name, student.email)}
                >
                  <UserCheck className="h-3.5 w-3.5 mr-1.5" />Reset Password
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-purple-600 border-purple-200 hover:bg-purple-50 justify-start"
                  onClick={() => onSendMessage(student.name)}
                >
                  <Mail className="h-3.5 w-3.5 mr-1.5" />Send Message
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-orange-600 border-orange-200 hover:bg-orange-50 justify-start"
                  onClick={() => toast.info(`Viewing live session & course progress for ${student.name}`)}
                >
                  <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />View Activity
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 border-red-200 hover:bg-red-50 justify-start"
                  onClick={() => onToggleSuspend(student.id, student.name)}
                >
                  <Ban className="h-3.5 w-3.5 mr-1.5" />Suspend Account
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
}: {
  parent: typeof allParents[0] | null;
  onClose: () => void;
  onResetPassword: (name: string, email: string) => void;
  onSendMessage: (name: string) => void;
  onToggleSuspend: (id: number, name: string) => void;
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
                { label: "Active Plans", value: parent.activeSubscriptions },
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
              <div className="flex items-center gap-2 text-gray-700"><CreditCard className="h-4 w-4 text-gray-400" />{parent.paymentMethod}</div>
              <div className="flex items-center gap-2 text-gray-700"><Clock className="h-4 w-4 text-gray-400" />Last payment: {parent.lastPayment}</div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Children</p>
              <div className="flex flex-wrap gap-2">
                {parent.children.map(c => (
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
                  onClick={() => onResetPassword(parent.name, parent.email)}
                >
                  <UserCheck className="h-3.5 w-3.5 mr-1.5" />Reset Password
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-purple-600 border-purple-200 hover:bg-purple-50 justify-start"
                  onClick={() => onSendMessage(parent.name)}
                >
                  <Mail className="h-3.5 w-3.5 mr-1.5" />Send Message
                </Button>
                {parent.status === "active" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50 justify-start"
                    onClick={() => onToggleSuspend(parent.id, parent.name)}
                  >
                    <Ban className="h-3.5 w-3.5 mr-1.5" />Suspend Account
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-green-600 border-green-200 hover:bg-green-50 justify-start"
                    onClick={() => onToggleSuspend(parent.id, parent.name)}
                  >
                    <CheckCircle className="h-3.5 w-3.5 mr-1.5" />Activate Account
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="text-orange-600 border-orange-200 hover:bg-orange-50 justify-start"
                  onClick={() => toast.info(`Viewing Paystack escrow transactions for ${parent.name}`)}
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

function DocumentPreviewModal({
  doc,
  onClose,
  onApprove,
}: {
  doc: { title: string; fileName: string; size: string; status: string } | null;
  onClose: () => void;
  onApprove?: () => void;
}) {
  if (!doc) return null;
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[70] backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl border">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <Dialog.Title className="text-base font-bold text-gray-900">{doc.title}</Dialog.Title>
              <p className="text-xs text-gray-500 mt-0.5 font-mono">{doc.fileName} • {doc.size}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="my-6 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-700 mb-3 shadow-inner">
              <FileCheck className="h-8 w-8" />
            </div>
            <p className="font-bold text-gray-800 text-sm">Official Credential Verification View</p>
            <p className="text-xs text-gray-500 max-w-xs mt-1">Authentic government or institutional record uploaded by applicant.</p>
            <div className="mt-4 flex items-center gap-2">
              <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                File Size: {doc.size}
              </Badge>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
                Status: {doc.status === "verified" ? "Verified ✅" : "Pending Admin Review ⏳"}
              </Badge>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t">
            <Button variant="outline" size="sm" onClick={() => toast.success(`Downloading ${doc.fileName}...`)}>
              <Download className="h-4 w-4 mr-1.5" /> Download File
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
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

function MessageComposerModal({
  recipient,
  onClose,
}: {
  recipient: string | null;
  onClose: () => void;
}) {
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState("all");

  if (!recipient) return null;

  const handleSend = () => {
    if (!message.trim()) {
      toast.error("Please enter a message to send");
      return;
    }
    toast.success(`Notification dispatched to ${recipient} via ${channel === "all" ? "SMS (Termii) & In-App alert" : channel.toUpperCase()}!`);
    onClose();
  };

  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-[70] backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl border">
          <div className="flex items-center justify-between pb-3 border-b">
            <div>
              <Dialog.Title className="text-base font-bold text-gray-900">Send Direct Notification</Dialog.Title>
              <p className="text-xs text-gray-500 mt-0.5">Recipient: <span className="font-semibold text-gray-800">{recipient}</span></p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="my-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Delivery Channels</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {["all", "sms", "email"].map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setChannel(c)}
                    className={`py-1.5 px-3 rounded-lg border font-medium capitalize ${channel === c ? "bg-green-50 border-green-600 text-green-700" : "border-gray-200 text-gray-600"}`}
                  >
                    {c === "all" ? "SMS + Email" : c.toUpperCase()}
                  </button>
                ))}
              </div>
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
            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={handleSend}>
              <Send className="h-4 w-4 mr-1.5" /> Send Notification
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { data: dashboardData, isLoading } = useApi<any>('/admin/dashboard');

  const [teachers, setTeachers] = useState<any[]>(dashboardData?.teachers || allTeachers);
  const [courses, setCourses] = useState<any[]>(dashboardData?.courses || allCourses);
  const [students, setStudents] = useState<any[]>(dashboardData?.students || allStudents);
  const [parents, setParents] = useState<any[]>(dashboardData?.parents || allParents);
  const [withdrawals, setWithdrawals] = useState<any[]>(pendingWithdrawals);
  const [disputes, setDisputes] = useState<any[]>([
    { id: "DSP-021", type: "Session Quality", student: "Chidi Obi", teacher: "Mr. Taiwo Afolabi", amount: 8000, filed: "23 Jun 2026", priority: "high", status: "open" },
    { id: "DSP-020", type: "Refund Request", student: "Fatimah Abdullahi", teacher: "Mrs. Chinwe Udo", amount: 10000, filed: "21 Jun 2026", priority: "medium", status: "open" },
    { id: "DSP-019", type: "No-show", student: "Amira Hassan", teacher: "Dr. Yusuf Salami", amount: 12500, filed: "19 Jun 2026", priority: "low", status: "open" },
  ]);

  const [selectedTeacher, setSelectedTeacher] = useState<any | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [selectedParent, setSelectedParent] = useState<any | null>(null);
  const [selectedPreviewDoc, setSelectedPreviewDoc] = useState<any | null>(null);
  const [selectedMessageRecipient, setSelectedMessageRecipient] = useState<string | null>(null);
  const [showAdminProfile, setShowAdminProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Handler functions for actions
  const handleApproveTeacher = (id: number) => {
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, status: "verified", badge: t.badge === "None" ? "Rising" : t.badge } : t));
    setSelectedTeacher((prev: any) => prev && prev.id === id ? { ...prev, status: "verified" } : prev);
    toast.success("Teacher approved & verified! Full tutoring and course publishing privileges granted.");
  };

  const handleRejectTeacher = (id: number) => {
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, status: "rejected" } : t));
    setSelectedTeacher((prev: any) => prev && prev.id === id ? { ...prev, status: "rejected" } : prev);
    toast.error("Teacher application rejected.");
  };

  const handleSuspendTeacher = (id: number) => {
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, status: "suspended" } : t));
    setSelectedTeacher((prev: any) => prev && prev.id === id ? { ...prev, status: "suspended" } : prev);
    toast.warning("Teacher account has been suspended.");
  };

  const handleReactivateTeacher = (id: number) => {
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, status: "verified" } : t));
    setSelectedTeacher((prev: any) => prev && prev.id === id ? { ...prev, status: "verified" } : prev);
    toast.success("Teacher account has been re-activated.");
  };

  const handleApproveDoc = (doc: any) => {
    toast.success(`${doc.title} marked as officially verified ✅`);
    setSelectedPreviewDoc(null);
  };

  const handleApproveCourse = (id: number) => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, status: "live" } : c));
    setSelectedCourse((prev: any) => prev && prev.id === id ? { ...prev, status: "live" } : prev);
    toast.success("Course approved and published to live marketplace!");
  };

  const handleRequestRevision = (id: number) => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, status: "revision_needed" } : c));
    setSelectedCourse((prev: any) => prev && prev.id === id ? { ...prev, status: "revision_needed" } : prev);
    toast.info("Course flagged for curriculum revision. Notification sent to teacher.");
  };

  const handleUnpublishCourse = (id: number) => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, status: "draft" } : c));
    setSelectedCourse((prev: any) => prev && prev.id === id ? { ...prev, status: "draft" } : prev);
    toast.warning("Course unpublished from live marketplace.");
  };

  const handleResetPassword = (name: string, email: string) => {
    toast.success(`Secure password reset link dispatched to ${name} (${email}) via email & SMS.`);
  };

  const handleToggleSuspendStudent = (id: number) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status: s.status === "suspended" ? "active" : "suspended" } : s));
    setSelectedStudent((prev: any) => prev && prev.id === id ? { ...prev, status: prev.status === "suspended" ? "active" : "suspended" } : prev);
    toast.info("Student account status updated.");
  };

  const handleToggleSuspendParent = (id: number) => {
    setParents(prev => prev.map(p => p.id === id ? { ...p, status: p.status === "suspended" ? "active" : "suspended" } : p));
    setSelectedParent((prev: any) => prev && prev.id === id ? { ...prev, status: prev.status === "suspended" ? "active" : "suspended" } : prev);
    toast.info("Parent account status updated.");
  };

  const handleApproveWithdrawal = (id: string, amount: number, teacher: string) => {
    setWithdrawals(prev => prev.filter(w => w.id !== id));
    toast.success(`Payout of ₦${amount.toLocaleString()} approved for ${teacher}. Instant bank transfer queued.`);
  };

  const handleHoldWithdrawal = (id: string, teacher: string) => {
    setWithdrawals(prev => prev.map(w => w.id === id ? { ...w, onHold: true } : w));
    toast.warning(`Withdrawal ${id} for ${teacher} placed on compliance hold for bank verification.`);
  };

  const handleResolveDispute = (id: string, student: string, teacher: string) => {
    setDisputes(prev => prev.filter(d => d.id !== id));
    toast.success(`Dispute ${id} (${student} vs ${teacher}) marked resolved. Escrow released.`);
  };

  const handleReviewDispute = (id: string) => {
    toast.info(`Reviewing live session logs, transcript, and chat evidence for dispute ${id}.`);
  };

  const stats = dashboardData?.stats || {
    totalRevenue: 648000,
    platformCommission: 124800,
    teacherPayouts: 412000,
    pendingWithdrawals: withdrawals.reduce((a, b) => a + b.amount, 0),
    pendingTeachers: teachers.filter((t: any) => t.status === "pending").length,
    pendingCourses: courses.filter((c: any) => c.status === "pending").length,
    activeDisputes: disputes.length,
    totalStudents: students.length,
    totalTeachers: teachers.filter((t: any) => t.status === "verified").length,
    totalParents: parents.length,
  };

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
                onClick={() => toast.success("Dashboard data refreshed")}
              >
                <RefreshCw className="h-4 w-4 mr-1" />Refresh
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/login">Logout</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Platform overview — 25 June 2026</p>
          </div>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Revenue", value: fmt(stats.totalRevenue), icon: <DollarSign className="h-5 w-5" />, color: "text-green-600 bg-green-50", trend: "+18%" },
            { label: "Platform Commission", value: fmt(stats.platformCommission), icon: <TrendingUp className="h-5 w-5" />, color: "text-blue-600 bg-blue-50", trend: "+12%" },
            { label: "Teacher Payouts", value: fmt(stats.teacherPayouts), icon: <Wallet className="h-5 w-5" />, color: "text-purple-600 bg-purple-50", trend: null },
            { label: "Pending Withdrawals", value: fmt(stats.pendingWithdrawals), icon: <CreditCard className="h-5 w-5" />, color: "text-orange-600 bg-orange-50", trend: null },
            { label: "Active Disputes", value: stats.activeDisputes, icon: <AlertCircle className="h-5 w-5" />, color: "text-red-600 bg-red-50", trend: null },
          ].map(s => (
            <Card key={s.label} className="border border-gray-200 shadow-sm">
              <CardContent className="pt-5 pb-4 px-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                    <p className="text-xl font-bold text-gray-900">{s.value}</p>
                    {s.trend && (
                      <p className="text-xs text-green-600 flex items-center gap-0.5 mt-1">
                        <ArrowUpRight className="h-3 w-3" />{s.trend} this month
                      </p>
                    )}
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
                <span className="ml-1.5 bg-green-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">New</span>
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
                <span className="ml-1.5 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{stats.activeDisputes}</span>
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
                  <RevenueAreaChart />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Revenue Sources</CardTitle>
                  <CardDescription>Breakdown by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <RevenuePieChart />
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base">Platform Commission Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <CommissionBarChart />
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
                  { label: "This Month Revenue", value: fmt(108000), change: "+18%", up: true },
                  { label: "Platform Earnings", value: fmt(21600), change: "+15%", up: true },
                  { label: "Escrow Balance", value: fmt(48000), change: null, up: null },
                  { label: "Pending Payouts", value: fmt(126200), change: null, up: null },
                ].map(k => (
                  <Card key={k.label} className="border border-gray-200 shadow-sm">
                    <CardContent className="pt-4 px-4 pb-4">
                      <p className="text-xs text-gray-500">{k.label}</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{k.value}</p>
                      {k.change && (
                        <p className={`text-xs flex items-center gap-0.5 mt-1 ${k.up ? "text-green-600" : "text-red-600"}`}>
                          {k.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                          {k.change} vs last month
                        </p>
                      )}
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
                  <Button variant="outline" size="sm">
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
                    <CardDescription>Process bi-weekly payouts — minimum ₦2,000</CardDescription>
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
                              No pending withdrawals. All payouts processed! 🎉
                            </td>
                          </tr>
                        ) : (
                          withdrawals.map(w => (
                            <tr key={w.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-4 py-3 font-mono text-xs text-gray-400">{w.id}</td>
                              <td className="px-4 py-3">
                                <p className="font-medium text-gray-900">{w.teacher}</p>
                                <p className="text-xs text-gray-500">{w.subject}</p>
                              </td>
                              <td className="px-4 py-3 text-gray-600">{w.bank}</td>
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
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-1" />Filter</Button>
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
                          .filter(t => !searchQuery || t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.subject.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map(t => (
                          <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 text-xs font-bold flex-shrink-0">
                                  {t.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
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
                              <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => setSelectedTeacher(t)}>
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
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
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
                          .filter(c => !searchQuery || c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.teacher.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map(c => (
                          <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <img src={c.thumbnail} alt={c.title} className="w-12 h-8 object-cover rounded flex-shrink-0 bg-gray-100" />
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
                              <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => setSelectedCourse(c)}>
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
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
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
                          .filter(s => !searchQuery || s.name.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map(s => (
                          <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">
                                  {s.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{s.name}</p>
                                  <p className="text-xs text-gray-400">Age {s.age}</p>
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
                              <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => setSelectedStudent(s)}>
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
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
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
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Active Plans</th>
                          <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Total Spent</th>
                          <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Last Payment</th>
                          <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                          <th className="px-4 py-3" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {parents
                          .filter(p => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map(p => (
                          <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 text-xs font-bold flex-shrink-0">
                                  {p.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{p.name}</p>
                                  <p className="text-xs text-gray-400">{p.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-600">{p.location}</td>
                            <td className="px-4 py-3 text-center text-gray-700">{p.children.length}</td>
                            <td className="px-4 py-3 text-center text-gray-700">{p.activeSubscriptions}</td>
                            <td className="px-4 py-3 text-right font-medium">{fmt(p.totalSpent)}</td>
                            <td className="px-4 py-3 text-gray-500">{p.lastPayment}</td>
                            <td className="px-4 py-3 text-center"><StatusBadge status={p.status} /></td>
                            <td className="px-4 py-3 text-right">
                              <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => setSelectedParent(p)}>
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
                      <p className="font-semibold text-gray-800">No active disputes!</p>
                      <p className="text-xs text-gray-400 mt-1">All live sessions and tutor payments are settled and in good standing.</p>
                    </div>
                  ) : (
                    disputes.map(d => (
                      <div key={d.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-mono text-xs text-gray-400">{d.id}</span>
                              <Badge variant="outline" className={d.priority === "high" ? "text-red-600 border-red-200" : d.priority === "medium" ? "text-orange-600 border-orange-200" : "text-gray-600"}>
                                {d.priority} priority
                              </Badge>
                              <span className="text-xs text-gray-400">{d.type}</span>
                            </div>
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">{d.student}</span> vs <span className="font-medium">{d.teacher}</span>
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Amount in dispute: <span className="font-medium text-gray-700">{fmt(d.amount)}</span> · Filed {d.filed}</p>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <Button
                              size="sm"
                              className="h-7 px-3 text-xs bg-green-600 hover:bg-green-700 text-white"
                              onClick={() => handleResolveDispute(d.id, d.student, d.teacher)}
                            >
                              Resolve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-3 text-xs"
                              onClick={() => handleReviewDispute(d.id)}
                            >
                              Review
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
          onClose={() => setSelectedTeacher(null)}
          onApprove={handleApproveTeacher}
          onReject={handleRejectTeacher}
          onSuspend={handleSuspendTeacher}
          onReactivate={handleReactivateTeacher}
          onSendMessage={(name) => setSelectedMessageRecipient(name)}
          onPreviewDoc={(doc) => setSelectedPreviewDoc(doc)}
        />
      )}
      {selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
          onApprove={handleApproveCourse}
          onRequestRevision={handleRequestRevision}
          onUnpublish={handleUnpublishCourse}
        />
      )}
      {selectedStudent && (
        <StudentDetailModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onResetPassword={handleResetPassword}
          onSendMessage={(name) => setSelectedMessageRecipient(name)}
          onToggleSuspend={handleToggleSuspendStudent}
        />
      )}
      {selectedParent && (
        <ParentDetailModal
          parent={selectedParent}
          onClose={() => setSelectedParent(null)}
          onResetPassword={handleResetPassword}
          onSendMessage={(name) => setSelectedMessageRecipient(name)}
          onToggleSuspend={handleToggleSuspendParent}
        />
      )}

      {/* Document Inspector Modal */}
      {selectedPreviewDoc && (
        <DocumentPreviewModal
          doc={selectedPreviewDoc}
          onClose={() => setSelectedPreviewDoc(null)}
          onApprove={() => handleApproveDoc(selectedPreviewDoc)}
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
