import { useState, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  User, Mail, Phone, MapPin, Upload, FileText, CheckCircle,
  Clock, AlertCircle, X, Lock, Shield, Eye, Trash2, Camera,
  FileCheck, Download, Sparkles, Building, GraduationCap
} from "lucide-react";

export type UserRole = "teacher" | "parent" | "student" | "admin";

export interface UserProfileData {
  id?: string | number;
  name: string;
  email: string;
  phone: string;
  location: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  subject?: string;
  subjects?: string[];
  hourlyRate?: number;
  grade?: string;
  qualifications?: string[];
  verificationStatus?: "verified" | "pending" | "unverified" | "rejected";
  documents?: {
    id: string;
    type: "government_id" | "trcn_license" | "degree_cert" | "cv";
    name: string;
    fileName: string;
    fileSize: string;
    uploadDate: string;
    status: "verified" | "pending" | "rejected";
    previewUrl?: string;
  }[];
}

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  role: UserRole;
  initialData?: Partial<UserProfileData>;
  onSave?: (updated: UserProfileData) => void;
  defaultTab?: "info" | "documents" | "security";
}

export default function UserProfileModal({
  isOpen,
  onClose,
  role,
  initialData,
  onSave,
  defaultTab = "info",
}: UserProfileModalProps) {
  // Initial profile data based on role
  const getDefaults = (): UserProfileData => {
    if (role === "teacher") {
      return {
        name: "Mr. Ade Olawale",
        email: "ade.olawale@example.com",
        phone: "+234 803 123 4567",
        location: "Lagos, Nigeria",
        role: "teacher",
        bio: "Passionate mathematics and physics educator with over 10 years of experience helping Nigerian students conquer WAEC, NECO, and JAMB exams.",
        subject: "Mathematics",
        subjects: ["Mathematics", "Physics", "Further Mathematics"],
        hourlyRate: 5000,
        qualifications: ["B.Ed Mathematics (UNILAG)", "M.Sc Physics (UI)", "TRCN Certified (2015)"],
        verificationStatus: "verified",
        documents: [
          {
            id: "doc-1",
            type: "government_id",
            name: "National Identity Number (NIN) Slip",
            fileName: "NIN_Slip_Ade_Olawale.pdf",
            fileSize: "1.4 MB",
            uploadDate: "12 Jan 2026",
            status: "verified",
          },
          {
            id: "doc-2",
            type: "degree_cert",
            name: "B.Ed Mathematics Certificate — University of Lagos",
            fileName: "UNILAG_BEd_Certificate.pdf",
            fileSize: "2.8 MB",
            uploadDate: "12 Jan 2026",
            status: "verified",
          },
          {
            id: "doc-3",
            type: "trcn_license",
            name: "Teachers Registration Council of Nigeria (TRCN) License",
            fileName: "TRCN_License_2024.pdf",
            fileSize: "980 KB",
            uploadDate: "14 Jan 2026",
            status: "verified",
          },
          {
            id: "doc-4",
            type: "cv",
            name: "Curriculum Vitae & Teaching History",
            fileName: "CV_Ade_Olawale_2026.pdf",
            fileSize: "620 KB",
            uploadDate: "15 Jan 2026",
            status: "verified",
          },
        ],
      };
    } else if (role === "parent") {
      return {
        name: "Mrs. Adaobi Okafor",
        email: "adaobi.okafor@example.com",
        phone: "+234 802 987 6543",
        location: "Abuja, Nigeria",
        role: "parent",
        bio: "Dedicated parent of two learners (Primary 5 and JSS 2). Focusing on strong foundational mathematics and sciences.",
        verificationStatus: "verified",
        documents: [
          {
            id: "doc-p1",
            type: "government_id",
            name: "National ID / Voter's Card (Guarantor Verification)",
            fileName: "NIN_Adaobi_Okafor.pdf",
            fileSize: "1.1 MB",
            uploadDate: "05 Feb 2026",
            status: "verified",
          },
        ],
      };
    } else if (role === "student") {
      return {
        name: "Chidera Adebayo",
        email: "chidera.adebayo@student.naijateachers.com",
        phone: "+234 814 555 0192",
        location: "Lagos, Nigeria",
        role: "student",
        grade: "JSS 2",
        bio: "Aspiring software engineer preparing for junior secondary checkpoint and national exams. Learning Maths and Computer Science.",
        subjects: ["Mathematics", "Basic Science", "Computer Studies"],
        verificationStatus: "verified",
      };
    } else {
      return {
        name: "Admin User",
        email: "admin@streamdigitalhub.com",
        phone: "+234 800 123 9999",
        location: "Lagos, Nigeria",
        role: "admin",
        bio: "Lead Platform Operations & Verification Administrator at StreamDigitalHub.",
        verificationStatus: "verified",
      };
    }
  };

  const [profile, setProfile] = useState<UserProfileData>({
    ...getDefaults(),
    ...initialData,
  });

  const [activeTab, setActiveTab] = useState<string>(defaultTab);
  const [selectedDocType, setSelectedDocType] = useState<UserProfileData["documents"][0]["type"]>("government_id");
  const [isUploading, setIsUploading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<UserProfileData["documents"][0] | null>(null);

  // Password fields
  const [passwords, setPasswords] = useState({
    current: "",
    newPass: "",
    confirmPass: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (field: keyof UserProfileData, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = () => {
    if (!profile.name.trim()) {
      toast.error("Full name cannot be blank");
      return;
    }
    if (!profile.email.trim()) {
      toast.error("Email address cannot be blank");
      return;
    }
    onSave?.(profile);
    toast.success("Profile updated successfully!");
    onClose();
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwords.current) {
      toast.error("Please enter your current password");
      return;
    }
    if (passwords.newPass.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (passwords.newPass !== passwords.confirmPass) {
      toast.error("New passwords do not match");
      return;
    }
    toast.success("Password changed successfully!");
    setPasswords({ current: "", newPass: "", confirmPass: "" });
  };

  const triggerUpload = (type: UserProfileData["documents"][0]["type"]) => {
    setSelectedDocType(type);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const docNames: Record<UserProfileData["documents"][0]["type"], string> = {
      government_id: "Government Identity (NIN / Voter's Card / Passport)",
      trcn_license: "TRCN Teaching License / Certification",
      degree_cert: "Highest Academic Degree Certificate",
      cv: "Curriculum Vitae / Teaching Resume",
    };

    setTimeout(() => {
      const newDoc: UserProfileData["documents"][0] = {
        id: `doc-${Date.now()}`,
        type: selectedDocType,
        name: docNames[selectedDocType],
        fileName: file.name,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        uploadDate: "Just now",
        status: "pending",
      };

      setProfile(prev => {
        const existing = prev.documents || [];
        // Replace if same type already exists or append
        const filtered = existing.filter(d => d.type !== selectedDocType);
        return {
          ...prev,
          documents: [newDoc, ...filtered],
          verificationStatus: "pending",
        };
      });

      setIsUploading(false);
      toast.success(`${docNames[selectedDocType]} uploaded! Admin verification takes 12–24 hours.`);
    }, 1000);
  };

  const handleRemoveDoc = (docId: string) => {
    setProfile(prev => ({
      ...prev,
      documents: (prev.documents || []).filter(d => d.id !== docId),
    }));
    toast.info("Document removed");
  };

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case "government_id": return "Identity Verification (NIN/Passport)";
      case "trcn_license": return "TRCN Teaching License";
      case "degree_cert": return "Academic Degree";
      case "cv": return "CV / Teaching Resume";
      default: return "Verification Document";
    }
  };

  return (
    <>
      <Dialog.Root open={isOpen} onOpenChange={open => !open && onClose()}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-green-700 via-green-600 to-emerald-700 text-white p-6 relative rounded-t-2xl">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/20 hover:bg-black/40 rounded-full p-1.5 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-white text-green-700 flex items-center justify-center font-bold text-2xl shadow-md border-2 border-white/60">
                    {profile.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <button
                    onClick={() => toast.info("Profile picture upload available in next release")}
                    className="absolute -bottom-1 -right-1 bg-green-900 text-white p-1 rounded-full shadow hover:bg-black transition-colors"
                    title="Change Avatar"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <Dialog.Title className="text-xl font-bold">{profile.name}</Dialog.Title>
                    {profile.verificationStatus === "verified" && (
                      <Badge className="bg-white/20 text-white border-0 text-xs px-2 py-0.5 flex items-center gap-1 font-semibold">
                        <CheckCircle className="h-3 w-3 text-green-300" /> Verified
                      </Badge>
                    )}
                    {profile.verificationStatus === "pending" && (
                      <Badge className="bg-yellow-400 text-yellow-950 border-0 text-xs px-2 py-0.5 flex items-center gap-1 font-semibold">
                        <Clock className="h-3 w-3" /> Under Review
                      </Badge>
                    )}
                  </div>
                  <p className="text-green-100 text-sm mt-0.5 capitalize flex items-center gap-2">
                    <span>{role} Account</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{profile.location}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Hidden native file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelected}
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
            />

            {/* Tabs */}
            <div className="p-6 flex-1 flex flex-col">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-3 mb-6 bg-gray-100 p-1 rounded-xl">
                  <TabsTrigger value="info" className="text-xs sm:text-sm font-medium">Profile Info</TabsTrigger>
                  <TabsTrigger value="documents" className="text-xs sm:text-sm font-medium relative">
                    Documents & Verification
                    {role === "teacher" && profile.verificationStatus !== "verified" && (
                      <span className="w-2 h-2 rounded-full bg-red-500 absolute top-1 right-1" />
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="security" className="text-xs sm:text-sm font-medium">Security & Password</TabsTrigger>
                </TabsList>

                {/* ── Tab 1: Profile Info ── */}
                <TabsContent value="info" className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Full Name</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        value={profile.name}
                        onChange={e => handleInputChange("name", e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Email Address</label>
                      <input
                        type="email"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        value={profile.email}
                        onChange={e => handleInputChange("email", e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Phone Number</label>
                      <input
                        type="tel"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        value={profile.phone}
                        onChange={e => handleInputChange("phone", e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">State & Location</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        value={profile.location}
                        onChange={e => handleInputChange("location", e.target.value)}
                      />
                    </div>
                  </div>

                  {role === "teacher" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">Primary Subject</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                          value={profile.subject || ""}
                          onChange={e => handleInputChange("subject", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">Hourly Tutoring Rate (₦)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-mono"
                          value={profile.hourlyRate || 5000}
                          onChange={e => handleInputChange("hourlyRate", Number(e.target.value))}
                        />
                      </div>
                    </div>
                  )}

                  {role === "student" && (
                    <div className="pt-2 border-t border-gray-100">
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Current Grade / Class</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        value={profile.grade || ""}
                        onChange={e => handleInputChange("grade", e.target.value)}
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1 block">Bio & Educational Background</label>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      value={profile.bio || ""}
                      onChange={e => handleInputChange("bio", e.target.value)}
                    />
                  </div>

                  <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSaveProfile} className="bg-green-600 hover:bg-green-700">Save Changes</Button>
                  </div>
                </TabsContent>

                {/* ── Tab 2: Documents & Verification ── */}
                <TabsContent value="documents" className="space-y-5">
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                    <Shield className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-900 leading-relaxed">
                      <p className="font-semibold text-sm mb-0.5">Trust & Verification Policy</p>
                      {role === "teacher"
                        ? "To maintain high educational standards and protect families, all teachers must submit valid government identification, academic credentials, and teaching certifications before conducting live sessions."
                        : "Verified account credentials enhance platform security and ensure escrow payments process securely."}
                    </div>
                  </div>

                  {/* Document upload cards */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-gray-800">Required Verification Credentials</h4>
                      {isUploading && (
                        <span className="text-xs text-green-600 font-medium flex items-center gap-1 animate-pulse">
                          <Clock className="h-3 w-3" /> Uploading file...
                        </span>
                      )}
                    </div>

                    {[
                      {
                        type: "government_id" as const,
                        title: "1. Government Identification (NIN / Voter's Card / Passport)",
                        desc: "Valid proof of identity issued by the Federal Republic of Nigeria.",
                        required: true,
                      },
                      {
                        type: "degree_cert" as const,
                        title: "2. Highest Academic Degree Certificate",
                        desc: "B.Ed, B.Sc, M.Sc, or NCE certificate in your primary subject area.",
                        required: true,
                      },
                      {
                        type: "trcn_license" as const,
                        title: "3. TRCN License or Teaching Accreditation",
                        desc: "Registration with the Teachers Registration Council of Nigeria or institutional proof.",
                        required: role === "teacher",
                      },
                      {
                        type: "cv" as const,
                        title: "4. Detailed Teaching Curriculum Vitae (CV)",
                        desc: "Summary of teaching experience, exam marking background, and references.",
                        required: role === "teacher",
                      },
                    ].map(req => {
                      const doc = (profile.documents || []).find(d => d.type === req.type);

                      return (
                        <div key={req.type} className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-gray-300 transition-colors">
                          <div className="flex items-start gap-3">
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${doc ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                              {doc ? <FileCheck className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-semibold text-gray-900">{req.title}</p>
                                {req.required && <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.2 rounded font-medium">Required</span>}
                              </div>
                              {doc ? (
                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                  <span className="font-mono text-gray-700 font-medium">{doc.fileName}</span>
                                  <span>•</span>
                                  <span>{doc.fileSize}</span>
                                  <span>•</span>
                                  <Badge className={`text-[10px] px-1.5 py-0 ${doc.status === "verified" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                                    {doc.status === "verified" ? "Verified ✅" : "Pending Review ⏳"}
                                  </Badge>
                                </div>
                              ) : (
                                <p className="text-xs text-gray-500 mt-0.5">{req.desc}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {doc ? (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 text-xs text-gray-700"
                                  onClick={() => setPreviewDoc(doc)}
                                >
                                  <Eye className="h-3.5 w-3.5 mr-1" /> View
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 text-xs text-red-600 border-red-200 hover:bg-red-50"
                                  onClick={() => handleRemoveDoc(doc.id)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </>
                            ) : (
                              <Button
                                size="sm"
                                className="h-8 text-xs bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => triggerUpload(req.type)}
                              >
                                <Upload className="h-3.5 w-3.5 mr-1.5" /> Upload File
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </TabsContent>

                {/* ── Tab 3: Security & Password ── */}
                <TabsContent value="security" className="space-y-5">
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <h4 className="text-sm font-bold text-gray-800">Change Account Password</h4>
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Current Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        value={passwords.current}
                        onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">New Password</label>
                        <input
                          type="password"
                          placeholder="Min 6 characters"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                          value={passwords.newPass}
                          onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))}
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">Confirm New Password</label>
                        <input
                          type="password"
                          placeholder="Repeat new password"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                          value={passwords.confirmPass}
                          onChange={e => setPasswords(p => ({ ...p, confirmPass: e.target.value }))}
                        />
                      </div>
                    </div>

                    <Button type="submit" variant="outline" className="border-green-600 text-green-700 hover:bg-green-50">
                      <Lock className="h-4 w-4 mr-1.5" /> Update Password
                    </Button>
                  </form>

                  <div className="pt-4 border-t border-gray-100 space-y-3">
                    <h4 className="text-sm font-bold text-gray-800">Two-Factor Security (SMS/Email)</h4>
                    <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-200">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">SMS Verification on Login</p>
                        <p className="text-xs text-gray-500">Send an OTP code via Termii SMS whenever logging in from a new device.</p>
                      </div>
                      <input
                        type="checkbox"
                        defaultChecked
                        className="accent-green-600 w-4 h-4 rounded cursor-pointer"
                        onChange={e => toast.success(e.target.checked ? "2FA enabled" : "2FA disabled")}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Document Preview Dialog */}
      {previewDoc && (
        <Dialog.Root open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl border"
            >
              <div className="flex items-center justify-between pb-3 border-b">
                <div>
                  <Dialog.Title className="text-base font-bold text-gray-900">{previewDoc.name}</Dialog.Title>
                  <p className="text-xs text-gray-500 mt-0.5 font-mono">{previewDoc.fileName} • {previewDoc.fileSize}</p>
                </div>
                <button onClick={() => setPreviewDoc(null)} className="text-gray-400 hover:text-gray-700">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Simulated document visual */}
              <div className="my-6 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center text-center">
                <FileCheck className="h-14 w-14 text-green-600 mb-2" />
                <p className="font-semibold text-gray-800 text-sm">Official Verification Document</p>
                <p className="text-xs text-gray-500 max-w-xs mt-1">Uploaded securely to NaijaTeachers verified credential vault.</p>
                <Badge className="mt-3 bg-green-100 text-green-800 text-xs font-semibold">
                  Status: {previewDoc.status === "verified" ? "Verified by Admin" : "Awaiting Compliance Review"}
                </Badge>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setPreviewDoc(null)}>Close</Button>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => toast.success("Document downloaded")}>
                  <Download className="h-4 w-4 mr-1.5" /> Download
                </Button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </>
  );
}
