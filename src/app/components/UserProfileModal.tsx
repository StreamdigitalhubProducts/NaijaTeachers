import { useState, useRef, useEffect } from "react";
import { api, getSessionUser, getToken, openProtectedFile, saveSession } from "../../lib/apiClient";
import { useReference } from "../../lib/platform";

const fileSizeLabel = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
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
  avatarUrl?: string | null;
  twoFactorEnabled?: boolean;
  bio?: string;
  subject?: string;
  subjects?: string[];
  hourlyRate?: number;
  grade?: string;
  grades?: string[];
  qualifications?: string[];
  username?: string | null;
  verificationStatus?: "verified" | "pending" | "unverified" | "rejected";
  documents?: {
    id: string;
    type: "government_id" | "trcn_license" | "degree_cert" | "cv";
    name: string;
    fileName: string;
    fileSize: string;
    uploadDate: string;
    status: "verified" | "pending" | "rejected";
    url?: string;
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

const DOC_NAMES: Record<string, string> = {
  government_id: "Government Identity (NIN / Voter's Card / Passport)",
  trcn_license: "TRCN Teaching License / Certification",
  degree_cert: "Highest Academic Degree Certificate",
  cv: "Curriculum Vitae / Teaching Resume",
};

const inputClass = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white";

/** Toggleable chips for picking several items from a fixed list */
function ChipPicker({ options, value, onChange, max, markPrimary }: { options: string[]; value: string[]; onChange: (v: string[]) => void; max?: number; markPrimary?: boolean }) {
  const toggle = (o: string) => {
    if (value.includes(o)) onChange(value.filter(v => v !== o));
    else if (!max || value.length < max) onChange([...value, o]);
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(o => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" onClick={() => toggle(o)}
            className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${on ? "bg-green-600 border-green-600 text-white" : "bg-white border-gray-200 text-gray-700 hover:border-green-400"}`}>
            {o}{markPrimary && on && value[0] === o && value.length > 1 ? " · primary" : ""}
          </button>
        );
      })}
    </div>
  );
}

/** Loads a private document with the user's token and shows it inline (images and PDFs) */
function DocumentPreview({ url, title }: { url?: string; title: string }) {
  const [state, setState] = useState<{ src: string | null; type: string; error: string | null }>({ src: null, type: "", error: null });
  useEffect(() => {
    if (!url) return;
    let objectUrl: string | null = null;
    fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(async res => {
        if (!res.ok) throw new Error("This document could not be loaded");
        const blob = await res.blob();
        objectUrl = URL.createObjectURL(blob);
        setState({ src: objectUrl, type: blob.type, error: null });
      })
      .catch(e => setState({ src: null, type: "", error: e.message }));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url]);
  return (
    <div className="bg-gray-50 border rounded-xl overflow-hidden h-[50vh] flex items-center justify-center">
      {state.error ? <p className="text-sm text-red-600 px-6 text-center">{state.error}</p>
        : !state.src ? <p className="text-sm text-gray-500">Loading document…</p>
        : state.type.startsWith("image/") ? <img src={state.src} alt={title} className="max-w-full max-h-full object-contain" />
        : state.type === "application/pdf" ? <iframe title={title} src={state.src} className="w-full h-full border-0" />
        : <p className="text-sm text-gray-500 px-6 text-center">This file type can't be previewed here. Use "Open" to view it.</p>}
    </div>
  );
}

const EMPTY_PROFILE = (role: UserRole): UserProfileData => ({ name: "", email: "", phone: "", location: "", role, documents: [] });

export default function UserProfileModal({
  isOpen,
  onClose,
  role,
  initialData,
  onSave,
  defaultTab = "info",
}: UserProfileModalProps) {
  const [profile, setProfile] = useState<UserProfileData>({ ...EMPTY_PROFILE(role), ...initialData });
  const reference = useReference();
  const [newQualification, setNewQualification] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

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
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  // Two-factor sign-in: a pending enrolment challenge, the code typed, and the password to turn it off
  const [tfa, setTfa] = useState<{ challengeId: string; destination: string } | null>(null);
  const [tfaCode, setTfaCode] = useState("");
  const [tfaBusy, setTfaBusy] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");

  const toProfile = (me: any): UserProfileData => ({
    ...me,
    role,
    documents: (me.documents || []).map((d: any) => ({
      id: d.id, type: d.type, name: DOC_NAMES[d.type] ?? d.type, fileName: d.fileName, url: d.url,
      fileSize: fileSizeLabel(d.sizeBytes), uploadDate: new Date(d.uploadDate).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }), status: d.status,
    })),
  });

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(defaultTab);
    setLoading(true);
    api.get("/users/me").then(me => setProfile(toProfile(me))).catch(e => toast.error(e.message)).finally(() => setLoading(false));
  }, [isOpen, defaultTab]);

  const handleInputChange = (field: keyof UserProfileData, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    if (!profile.name.trim()) {
      toast.error("Full name cannot be blank");
      return;
    }
    if (role !== "student" && !profile.email.trim()) {
      toast.error("Email address cannot be blank");
      return;
    }
    if (role === "teacher" && !(Number(profile.hourlyRate) > 0)) {
      toast.error("Set your hourly tutoring rate");
      return;
    }
    if (role === "teacher" && !(profile.subjects || []).length) {
      toast.error("Pick at least one subject you teach");
      return;
    }
    setSaving(true);
    try {
      const me = await api.patch("/users/me", {
        name: profile.name, email: profile.email || undefined, phone: profile.phone, location: profile.location, bio: profile.bio,
        ...(role === "teacher" ? { subjects: profile.subjects, grades: profile.grades || [], qualifications: profile.qualifications || [], hourlyRate: Number(profile.hourlyRate) } : {}),
        ...(role === "student" ? { grade: profile.grade } : {}),
      });
      const updated = toProfile(me);
      setProfile(updated);
      const session = getSessionUser();
      if (session) saveSession(getToken()!, { ...session, name: updated.name });
      onSave?.(updated);
      toast.success("Profile updated successfully!");
      onClose();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatar = async (file?: File) => {
    if (!file) return;
    setAvatarUploading(true);
    try {
      const me = await api.upload("/users/me/avatar", file);
      setProfile(toProfile(me));
      onSave?.(toProfile(me));
      toast.success("Profile photo updated");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setAvatarUploading(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const startTwoFactor = async () => {
    setTfaBusy(true);
    try {
      setTfa(await api.post("/users/me/two-factor/start"));
      setTfaCode("");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setTfaBusy(false);
    }
  };

  const confirmTwoFactor = async () => {
    if (!tfa) return;
    setTfaBusy(true);
    try {
      setProfile(toProfile(await api.post("/users/me/two-factor/enable", { challengeId: tfa.challengeId, code: tfaCode })));
      setTfa(null);
      toast.success("Two-factor sign-in is on. You'll be asked for a code each time you sign in.");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setTfaBusy(false);
    }
  };

  const disableTwoFactor = async () => {
    setTfaBusy(true);
    try {
      setProfile(toProfile(await api.post("/users/me/two-factor/disable", { password: disablePassword })));
      setDisablePassword("");
      toast.success("Two-factor sign-in is off");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setTfaBusy(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwords.current) {
      toast.error("Please enter your current password");
      return;
    }
    if (passwords.newPass.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    if (passwords.newPass !== passwords.confirmPass) {
      toast.error("New passwords do not match");
      return;
    }
    try {
      await api.post("/users/me/password", { current: passwords.current, newPassword: passwords.newPass });
      toast.success("Password changed successfully!");
      setPasswords({ current: "", newPass: "", confirmPass: "" });
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const triggerUpload = (type: UserProfileData["documents"][0]["type"]) => {
    setSelectedDocType(type);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error("Files must be 10 MB or smaller"); return; }

    setIsUploading(true);
    try {
      await api.upload("/teachers/me/documents", file, { type: selectedDocType });
      const me = await api.get("/users/me");
      setProfile(toProfile(me));
      onSave?.(toProfile(me));
      toast.success(`${DOC_NAMES[selectedDocType]} uploaded. You'll get a notification once our team has reviewed it.`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveDoc = async (docId: string) => {
    try {
      await api.delete(`/teachers/me/documents/${docId}`);
      setProfile(prev => ({ ...prev, documents: (prev.documents || []).filter(d => d.id !== docId) }));
      toast.info("Document removed");
    } catch (err: any) {
      toast.error(err.message);
    }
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
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt={profile.name} className="w-16 h-16 rounded-full object-cover shadow-md border-2 border-white/60 bg-white" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white text-green-700 flex items-center justify-center font-bold text-2xl shadow-md border-2 border-white/60">
                      {(profile.name || "··").split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                  )}
                  {avatarUploading && <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center"><span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /></div>}
                  <input ref={avatarInputRef} type="file" accept=".png,.jpg,.jpeg,.webp" className="hidden" onChange={e => handleAvatar(e.target.files?.[0])} />
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={avatarUploading}
                    className="absolute -bottom-1 -right-1 bg-green-900 text-white p-1 rounded-full shadow hover:bg-black transition-colors"
                    title="Change profile photo (PNG, JPG or WebP, max 5 MB)"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <Dialog.Title className="text-xl font-bold">{profile.name}</Dialog.Title>
                    {role === "teacher" && profile.verificationStatus === "verified" && (
                      <Badge className="bg-white/20 text-white border-0 text-xs px-2 py-0.5 flex items-center gap-1 font-semibold">
                        <CheckCircle className="h-3 w-3 text-green-300" /> Verified
                      </Badge>
                    )}
                    {role === "teacher" && profile.verificationStatus === "pending" && (
                      <Badge className="bg-yellow-400 text-yellow-950 border-0 text-xs px-2 py-0.5 flex items-center gap-1 font-semibold">
                        <Clock className="h-3 w-3" /> Under Review
                      </Badge>
                    )}
                  </div>
                  <p className="text-green-100 text-sm mt-0.5 capitalize flex items-center gap-2">
                    <span>{role} Account{profile.username ? ` · @${profile.username}` : ""}</span>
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
                <TabsList className={`grid ${role === "teacher" ? "grid-cols-3" : "grid-cols-2"} mb-6 bg-gray-100 p-1 rounded-xl`}>
                  <TabsTrigger value="info" className="text-xs sm:text-sm font-medium">Profile Info</TabsTrigger>
                  {role === "teacher" && (
                    <TabsTrigger value="documents" className="text-xs sm:text-sm font-medium relative">
                      Documents & Verification
                      {profile.verificationStatus !== "verified" && (
                        <span className="w-2 h-2 rounded-full bg-red-500 absolute top-1 right-1" />
                      )}
                    </TabsTrigger>
                  )}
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
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">State</label>
                      <select className={inputClass} value={profile.location || ""} onChange={e => handleInputChange("location", e.target.value)}>
                        <option value="">Select your state</option>
                        {profile.location && !reference?.states.includes(profile.location) && <option value={profile.location}>{profile.location}</option>}
                        {reference?.states.map(st => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </div>
                  </div>

                  {role === "teacher" && (
                    <div className="space-y-4 pt-3 border-t border-gray-100">
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">Hourly Tutoring Rate (₦)</label>
                        <input
                          type="number"
                          min={0}
                          placeholder="e.g. 6000"
                          className={`${inputClass} font-mono sm:max-w-xs`}
                          value={profile.hourlyRate || ""}
                          onChange={e => handleInputChange("hourlyRate", e.target.value === "" ? undefined : Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">Subjects you teach <span className="font-normal text-gray-400">(the first one you pick is shown as your main subject)</span></label>
                        <ChipPicker options={[...new Set([...(profile.subjects || []), ...(reference?.subjects || [])])]} value={profile.subjects || []} onChange={v => handleInputChange("subjects", v)} max={8} markPrimary />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">Classes you teach</label>
                        <ChipPicker options={reference?.grades || []} value={profile.grades || []} onChange={v => handleInputChange("grades", v)} />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">Qualifications</label>
                        <div className="space-y-1.5">
                          {(profile.qualifications || []).map((q, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
                              <GraduationCap className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
                              <span className="flex-1">{q}</span>
                              <button type="button" onClick={() => handleInputChange("qualifications", (profile.qualifications || []).filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-600" title="Remove">
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                          <div className="flex gap-2">
                            <input
                              className={inputClass}
                              placeholder="e.g. B.Sc. Mathematics, University of Lagos"
                              value={newQualification}
                              maxLength={120}
                              onChange={e => setNewQualification(e.target.value)}
                              onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); (e.currentTarget.nextSibling as HTMLButtonElement)?.click(); } }}
                            />
                            <Button type="button" variant="outline" size="sm" disabled={!newQualification.trim()} onClick={() => {
                              handleInputChange("qualifications", [...(profile.qualifications || []), newQualification.trim()]);
                              setNewQualification("");
                            }}>Add</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {role === "student" && (
                    <div className="pt-2 border-t border-gray-100">
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Current Class</label>
                      <select className={inputClass} value={profile.grade || ""} onChange={e => handleInputChange("grade", e.target.value)}>
                        <option value="">Select your class</option>
                        {reference?.grades.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1 block">{role === "teacher" ? "Bio & Educational Background" : "About"}</label>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      value={profile.bio || ""}
                      onChange={e => handleInputChange("bio", e.target.value)}
                    />
                  </div>

                  <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSaveProfile} disabled={saving || loading} className="bg-green-600 hover:bg-green-700">{saving ? "Saving…" : "Save Changes"}</Button>
                  </div>
                </TabsContent>

                {/* ── Tab 2: Documents & Verification ── */}
                <TabsContent value="documents" className="space-y-5">
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                    <Shield className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-900 leading-relaxed">
                      <p className="font-semibold text-sm mb-0.5">Trust & Verification Policy</p>
                      Our team reviews these four documents before you can appear in search, take bookings or publish courses. You'll get a notification when each one is checked.
                    </div>
                  </div>

                  {role !== "teacher" ? (
                    <div className="text-center py-8 text-sm text-gray-500 bg-gray-50 rounded-xl">
                      <FileCheck className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                      No documents are required for {role} accounts.
                    </div>
                  ) : (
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
                                  <Badge className={`text-[10px] px-1.5 py-0 ${doc.status === "verified" ? "bg-green-100 text-green-800" : doc.status === "rejected" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}`}>
                                    {doc.status === "verified" ? "Verified ✅" : doc.status === "rejected" ? "Rejected — re-upload" : "Pending Review ⏳"}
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
                                  className="h-8 text-xs text-gray-700"
                                  disabled={isUploading}
                                  onClick={() => triggerUpload(req.type)}
                                >
                                  <Upload className="h-3.5 w-3.5 mr-1" /> Replace
                                </Button>
                                {doc.status !== "verified" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 text-xs text-red-600 border-red-200 hover:bg-red-50"
                                    onClick={() => handleRemoveDoc(doc.id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                )}
                              </>
                            ) : (
                              <Button
                                size="sm"
                                className="h-8 text-xs bg-green-600 hover:bg-green-700 text-white"
                                disabled={isUploading}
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
                  )}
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
                          placeholder="At least 8 characters"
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
                    <h4 className="text-sm font-bold text-gray-800">Two-Factor Sign-In</h4>
                    <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            One-time code on every sign-in {profile.twoFactorEnabled && <Badge className="ml-1 bg-green-600 text-[10px]">On</Badge>}
                          </p>
                          <p className="text-xs text-gray-500">
                            {profile.phone ? `Codes are sent by SMS to ${profile.phone}.` : profile.email ? `Codes are emailed to ${profile.email}. Add a phone number to get them by SMS instead.` : "Add a phone number to your profile first."}
                          </p>
                        </div>
                        {!profile.twoFactorEnabled && !tfa && (
                          <Button size="sm" variant="outline" disabled={tfaBusy || (!profile.phone && !profile.email)} onClick={startTwoFactor} className="border-green-600 text-green-700 hover:bg-green-50 flex-shrink-0">
                            Turn On
                          </Button>
                        )}
                      </div>

                      {tfa && (
                        <div className="space-y-2">
                          <p className="text-xs text-gray-600">Enter the 6-digit code we sent by {tfa.destination}.</p>
                          <div className="flex gap-2">
                            <input inputMode="numeric" maxLength={6} value={tfaCode} onChange={e => setTfaCode(e.target.value.replace(/\D/g, ""))} placeholder="123456"
                              className="w-32 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-green-500" />
                            <Button size="sm" className="bg-green-600 hover:bg-green-700" disabled={tfaBusy || tfaCode.length !== 6} onClick={confirmTwoFactor}>Confirm</Button>
                            <Button size="sm" variant="ghost" onClick={() => setTfa(null)}>Cancel</Button>
                          </div>
                        </div>
                      )}

                      {profile.twoFactorEnabled && (
                        <div className="flex gap-2 items-center">
                          <input type="password" value={disablePassword} onChange={e => setDisablePassword(e.target.value)} placeholder="Your password"
                            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                          <Button size="sm" variant="outline" disabled={tfaBusy || !disablePassword} onClick={disableTwoFactor} className="text-red-600 border-red-200 hover:bg-red-50">Turn Off</Button>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Document Preview Dialog: shows the actual uploaded file */}
      {previewDoc && (
        <Dialog.Root open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] w-[calc(100%-2rem)] max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl p-6 shadow-2xl border"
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

              <div className="my-4 space-y-2">
                <Badge className={`text-xs font-semibold ${previewDoc.status === "verified" ? "bg-green-100 text-green-800" : previewDoc.status === "rejected" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}`}>
                  {previewDoc.status === "verified" ? "Verified by our team" : previewDoc.status === "rejected" ? "Rejected — please upload a clearer or updated copy" : "Waiting for review"}
                </Badge>
                <DocumentPreview url={previewDoc.url} title={previewDoc.name} />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setPreviewDoc(null)}>Close</Button>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => previewDoc.url && openProtectedFile(previewDoc.url).catch(e => toast.error(e.message))}>
                  <Download className="h-4 w-4 mr-1.5" /> Open
                </Button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </>
  );
}
