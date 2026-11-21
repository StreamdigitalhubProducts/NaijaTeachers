import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { GraduationCap, Upload, Plus, Trash2, Save, FileText, BookOpen, FileSpreadsheet, X, Loader2, CheckCircle2, Video, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../lib/apiClient";
import { usePlatformConfig, useReference } from "../../lib/platform";

type Lesson = { key: string; id?: string; title: string; description: string; videoUrl: string; durationSeconds: number; isPreview: boolean; uploading?: boolean };
type Module = { key: string; id?: string; title: string; lessons: Lesson[] };
type Material = { id: string; name: string; url: string; size: string; type?: string };


const MATERIAL_ICONS: Record<string, JSX.Element> = {
  pdf: <FileText className="h-5 w-5 text-red-500" />,
  doc: <FileText className="h-5 w-5 text-blue-500" />,
  xls: <FileSpreadsheet className="h-5 w-5 text-green-600" />,
  other: <BookOpen className="h-5 w-5 text-gray-500" />,
};

function getMaterialIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return MATERIAL_ICONS.pdf;
  if (["doc", "docx"].includes(ext)) return MATERIAL_ICONS.doc;
  if (["xls", "xlsx"].includes(ext)) return MATERIAL_ICONS.xls;
  return MATERIAL_ICONS.other;
}

let keySeq = 0;
const key = () => `k${++keySeq}`;
const newLesson = (): Lesson => ({ key: key(), title: "", description: "", videoUrl: "", durationSeconds: 0, isPreview: false });
const newModule = (): Module => ({ key: key(), title: "", lessons: [newLesson()] });

/** Reads a local video file's duration before upload */
function videoDuration(file: File) {
  return new Promise<number>(resolve => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); resolve(Math.round(v.duration || 0)); };
    v.onerror = () => resolve(0);
    v.src = URL.createObjectURL(file);
  });
}

export default function CourseBuilder() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [courseId, setCourseId] = useState<string | null>(searchParams.get("id"));
  const [loading, setLoading] = useState(!!courseId);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ label: string; editable: boolean; revisionNote?: string | null }>({ label: "New", editable: true });

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [thumbUploading, setThumbUploading] = useState(false);
  const [price, setPrice] = useState("");
  const config = usePlatformConfig();
  const reference = useReference();
  const minPrice = config?.minCoursePrice ?? 0;
  const sharePercent = config?.courseSharePercent;
  // Keep a course's existing subject selectable even if it predates the reference list
  const subjectOptions = [...(reference?.subjects ?? []), ...(subject && !reference?.subjects.includes(subject) ? [subject] : [])];
  const [isFree, setIsFree] = useState(false);
  const [modules, setModules] = useState<Module[]>([newModule()]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialUploading, setMaterialUploading] = useState(false);

  const thumbInput = useRef<HTMLInputElement>(null);
  const materialInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const videoTarget = useRef<{ m: string; l: string } | null>(null);

  useEffect(() => {
    if (!courseId) return;
    api.get(`/teachers/me/courses/${courseId}`)
      .then(c => {
        setTitle(c.title); setSubject(c.subject); setGrade(c.grade); setDescription(c.description); setThumbnailUrl(c.thumbnailUrl);
        setPrice(String(c.price)); setIsFree(c.price === 0); setMaterials(c.materials);
        setModules(c.modules.length ? c.modules.map((m: any) => ({ key: key(), id: m.id, title: m.title, lessons: m.lessons.map((l: any) => ({ key: key(), ...l })) })) : [newModule()]);
        setStatus({ label: c.statusLabel, editable: c.editable, revisionNote: c.revisionNote });
      })
      .catch(e => { toast.error(e.message); navigate("/teacher-dashboard"); })
      .finally(() => setLoading(false));
  }, []);

  const priceNum = isFree ? 0 : Number(price) || 0;
  const lessonCount = modules.reduce((a, m) => a + m.lessons.length, 0);
  const allLessons = modules.flatMap((m, mi) => m.lessons.map((l, li) => ({ ...l, label: `Module ${mi + 1} - Lesson ${li + 1}${l.title ? `: ${l.title}` : ""}` })));
  const checks = [
    { ok: modules.length >= 3, label: `Minimum 3 modules (${modules.length})` },
    { ok: lessonCount >= 9, label: `Minimum 9 lessons (${lessonCount})` },
    { ok: allLessons.length > 0 && allLessons.every(l => l.videoUrl), label: "Every lesson has a video" },
    { ok: description.trim().length >= 30, label: "Description of at least 30 characters" },
    { ok: allLessons.every(l => !l.durationSeconds || l.durationSeconds >= 180), label: "Minimum 3 minutes per lesson video", warn: true },
  ];

  // ── module / lesson editing ────────────────────────────────────────────────
  const updateModule = (mk: string, patch: Partial<Module>) => setModules(prev => prev.map(m => (m.key === mk ? { ...m, ...patch } : m)));
  const updateLesson = (mk: string, lk: string, patch: Partial<Lesson>) =>
    setModules(prev => prev.map(m => (m.key === mk ? { ...m, lessons: m.lessons.map(l => (l.key === lk ? { ...l, ...patch } : l)) } : m)));
  const setPreview = (lk: string) => setModules(prev => prev.map(m => ({ ...m, lessons: m.lessons.map(l => ({ ...l, isPreview: l.key === lk })) })));

  function pickVideo(mk: string, lk: string) {
    videoTarget.current = { m: mk, l: lk };
    if (videoInput.current) { videoInput.current.value = ""; videoInput.current.click(); }
  }

  async function onVideoSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const target = videoTarget.current;
    if (!file || !target) return;
    updateLesson(target.m, target.l, { uploading: true });
    try {
      const [duration, uploaded] = await Promise.all([videoDuration(file), api.upload("/uploads/video", file)]);
      updateLesson(target.m, target.l, { videoUrl: uploaded.url, durationSeconds: duration, uploading: false });
      toast.success(`Video uploaded (${uploaded.size})`);
    } catch (err: any) {
      updateLesson(target.m, target.l, { uploading: false });
      toast.error(err.message);
    }
  }

  async function onThumbSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbUploading(true);
    try {
      setThumbnailUrl((await api.upload("/uploads/image", file)).url);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setThumbUploading(false);
    }
  }

  // ── saving ─────────────────────────────────────────────────────────────────
  function validateBasics() {
    if (!title.trim()) return "Course title is required";
    if (!subject) return "Select a subject";
    if (!grade) return "Select a grade level";
    if (!isFree && !priceNum) return "Set a price (or make the course free)";
    if (!isFree && priceNum < minPrice) return `Minimum price is ₦${minPrice.toLocaleString()} (or make the course free)`;
    if (modules.some(m => !m.title.trim())) return "Every module needs a title";
    if (modules.some(m => m.lessons.some(l => !l.title.trim()))) return "Every lesson needs a title";
    if (modules.some(m => m.lessons.some(l => l.uploading))) return "Wait for video uploads to finish";
    return null;
  }

  async function save(quiet = false): Promise<string | null> {
    const problem = validateBasics();
    if (problem) { toast.error(problem); return null; }
    const body = {
      title, subject, grade, description, thumbnailUrl: thumbnailUrl || undefined, price: priceNum,
      modules: modules.map(m => ({ id: m.id, title: m.title, lessons: m.lessons.map(l => ({ id: l.id, title: l.title, description: l.description || undefined, videoUrl: l.videoUrl || undefined, durationSeconds: l.durationSeconds, isPreview: l.isPreview })) })),
    };
    setSaving(true);
    try {
      const saved = courseId ? await api.put(`/teachers/me/courses/${courseId}`, body) : await api.post("/teachers/me/courses", body);
      // Adopt server ids so later saves update rather than recreate
      setModules(prev => prev.map((m, mi) => ({ ...m, id: saved.modules[mi].id, lessons: m.lessons.map((l, li) => ({ ...l, id: saved.modules[mi].lessons[li].id })) })));
      if (!courseId) { setCourseId(saved.id); setSearchParams({ id: saved.id }, { replace: true }); }
      if (!quiet) toast.success("Course saved as draft");
      return saved.id;
    } catch (e: any) {
      toast.error(e.message);
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    const id = await save(true);
    if (!id) return;
    setSaving(true);
    try {
      await api.post(`/teachers/me/courses/${id}/submit`);
      toast.success("Course submitted for admin review");
      navigate("/teacher-dashboard");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function onMaterialSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const id = courseId ?? (await save(true));
    if (!id) return;
    setMaterialUploading(true);
    try {
      const m = await api.upload(`/teachers/me/courses/${id}/materials`, file);
      setMaterials(prev => [...prev, m]);
      toast.success("Material uploaded successfully");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setMaterialUploading(false);
    }
  }

  async function removeMaterial(id: string) {
    try {
      await api.delete(`/teachers/me/courses/${courseId}/materials/${id}`);
      setMaterials(prev => prev.filter(m => m.id !== id));
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  function pickMaterial() {
    if (materialInput.current) { materialInput.current.value = ""; materialInput.current.click(); }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading course…</div>;
  const readOnly = !status.editable;

  return (
    <div className="min-h-screen bg-gray-50">
      <input ref={thumbInput} type="file" accept=".png,.jpg,.jpeg,.webp" className="hidden" onChange={onThumbSelected} />
      <input ref={videoInput} type="file" accept="video/mp4,video/webm,video/quicktime,.m4v" className="hidden" onChange={onVideoSelected} />
      <input ref={materialInput} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" className="hidden" onChange={onMaterialSelected} />

      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/teacher-dashboard" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-green-600" />
              <span className="font-bold text-lg">NaijaTeachers</span>
            </Link>

            <div className="flex gap-3">
              {!readOnly && (
                <Button variant="outline" onClick={() => save()} disabled={saving}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Draft
                </Button>
              )}
              <Button variant="outline" asChild>
                <Link to="/teacher-dashboard">{readOnly ? "Back" : "Cancel"}</Link>
              </Button>
              {!readOnly && (
                <Button className="bg-green-600 hover:bg-green-700" onClick={handleSubmitForReview} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit for Review"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{courseId ? "Edit Course" : "Create New Course"}</h1>
            <Badge variant="outline">{status.label}</Badge>
          </div>
          <p className="text-gray-600">
            Build your course step by step. Courses must be approved before going live.
          </p>
          {status.revisionNote && (
            <div className="mt-3 flex gap-2 text-sm bg-red-50 border border-red-200 text-red-800 rounded-lg p-3">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />Admin requested changes: {status.revisionNote}
            </div>
          )}
          {readOnly && (
            <div className="mt-3 text-sm bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-3">
              This course is {status.label.toLowerCase()} and can't be edited right now.
            </div>
          )}
        </div>

        <fieldset disabled={readOnly} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>1. Basic Information</CardTitle>
              <CardDescription>Tell students what your course is about</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Course Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g., JSS2 Mathematics - Complete Course"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="subject">Subject *</Label>
                  <Select value={subject} onValueChange={setSubject} disabled={readOnly}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjectOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="grade">Grade Level *</Label>
                  <Select value={grade} onValueChange={setGrade} disabled={readOnly}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {(reference?.grades ?? []).map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Course Description *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Describe what students will learn in this course..."
                  className="mt-1 min-h-32"
                />
              </div>

              <div>
                <Label htmlFor="thumbnail">Course Thumbnail</Label>
                <div className="mt-1 border-2 border-dashed rounded-lg p-6 text-center">
                  {thumbnailUrl ? (
                    <img src={thumbnailUrl} alt="Thumbnail" className="mx-auto mb-3 max-h-40 rounded-lg object-cover" />
                  ) : (
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  )}
                  <p className="text-sm text-gray-600 mb-2">
                    {thumbnailUrl ? "Thumbnail uploaded" : "Upload a course thumbnail image"}
                  </p>
                  <Button type="button" variant="outline" size="sm" disabled={thumbUploading} onClick={() => thumbInput.current?.click()}>
                    {thumbUploading ? "Uploading…" : thumbnailUrl ? "Replace Image" : "Choose File"}
                  </Button>
                  <p className="text-xs text-gray-500 mt-2">
                    Recommended: 1280x720px, JPG or PNG (max 5 MB)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>2. Pricing</CardTitle>
              <CardDescription>Set your course price{sharePercent ? ` (you earn ${sharePercent}% of every sale)` : ""}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Course Price (NGN) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min={minPrice || undefined}
                    value={isFree ? "0" : price}
                    disabled={isFree || readOnly}
                    onChange={e => setPrice(e.target.value)}
                    placeholder={minPrice ? `At least ${minPrice.toLocaleString()}` : "Price in naira"}
                    className="mt-1"
                  />
                  {minPrice > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      Minimum: ₦{minPrice.toLocaleString()}
                    </p>
                  )}
                </div>

                <div>
                  <Label>Your Earnings</Label>
                  <div className="mt-1 p-3 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm text-gray-600">You will earn:</p>
                    <p className="text-2xl font-bold text-green-600">₦{sharePercent ? Math.round((priceNum * sharePercent) / 100).toLocaleString() : "—"}</p>
                    <p className="text-xs text-gray-500">{sharePercent ?? "—"}% of ₦{priceNum.toLocaleString()} per enrolment</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="free" checked={isFree} onChange={e => setIsFree(e.target.checked)} />
                <Label htmlFor="free" className="font-normal">
                  Make this course free (for visibility and reviews)
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Course Content */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>3. Course Content</CardTitle>
                  <CardDescription>
                    Add modules and lessons (Minimum: 3 modules, 9 lessons)
                  </CardDescription>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => setModules(prev => [...prev, newModule()])}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Module
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {modules.map((m, mi) => (
                <div key={m.key} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4 gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <Badge>Module {mi + 1}</Badge>
                      <Input
                        value={m.title}
                        onChange={e => updateModule(m.key, { title: e.target.value })}
                        placeholder="Module Title (e.g., Introduction to Algebra)"
                        className="flex-1"
                      />
                    </div>
                    <Button type="button" variant="ghost" size="sm" className="text-red-600" disabled={modules.length === 1} onClick={() => setModules(prev => prev.filter(x => x.key !== m.key))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-3 ml-6">
                    {m.lessons.map((l, li) => (
                      <div key={l.key} className="p-3 bg-gray-50 rounded space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-gray-600 w-16 flex-shrink-0">Lesson {li + 1}</span>
                          <Input value={l.title} onChange={e => updateLesson(m.key, l.key, { title: e.target.value })} placeholder="Lesson Title" className="flex-1" />
                          <Button type="button" variant="outline" size="sm" disabled={l.uploading} onClick={() => pickVideo(m.key, l.key)}>
                            {l.uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Upload className="h-4 w-4 mr-2" />{l.videoUrl ? "Replace" : "Upload Video"}</>}
                          </Button>
                          <Button type="button" variant="ghost" size="sm" disabled={m.lessons.length === 1} onClick={() => updateModule(m.key, { lessons: m.lessons.filter(x => x.key !== l.key) })}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 ml-[76px] text-xs">
                          <Video className={`h-3.5 w-3.5 flex-shrink-0 ${l.videoUrl ? "text-green-600" : "text-gray-300"}`} />
                          <input
                            className="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-xs"
                            placeholder="…or paste a video link (YouTube, Vimeo, MP4)"
                            value={l.videoUrl}
                            onChange={e => updateLesson(m.key, l.key, { videoUrl: e.target.value })}
                          />
                          <input
                            type="number"
                            min={0}
                            className="w-20 bg-white border border-gray-200 rounded px-2 py-1 text-xs"
                            title="Duration in minutes"
                            value={l.durationSeconds ? Math.round(l.durationSeconds / 60) : ""}
                            placeholder="mins"
                            onChange={e => updateLesson(m.key, l.key, { durationSeconds: Number(e.target.value) * 60 })}
                          />
                          <span className="text-gray-400">min</span>
                        </div>
                      </div>
                    ))}

                    <Button type="button" variant="outline" size="sm" className="ml-20" onClick={() => updateModule(m.key, { lessons: [...m.lessons, newLesson()] })}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Lesson
                    </Button>
                  </div>
                </div>
              ))}

              {/* Free Preview Selection */}
              <div className="border-t pt-4">
                <Label>Free Preview Lesson</Label>
                <p className="text-sm text-gray-600 mb-2">
                  Choose one lesson to be publicly visible before purchase
                </p>
                <Select value={allLessons.find(l => l.isPreview)?.key ?? ""} onValueChange={setPreview} disabled={readOnly}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a lesson" />
                  </SelectTrigger>
                  <SelectContent>
                    {allLessons.map(l => <SelectItem key={l.key} value={l.key}>{l.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Learning Materials */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>4. Learning Materials</CardTitle>
                  <CardDescription>Attach PDFs, notes, worksheets, or documents students can download</CardDescription>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={pickMaterial} disabled={materialUploading}>
                  <Plus className="h-4 w-4 mr-2" />Add Material
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                onClick={() => !readOnly && pickMaterial()}
                className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-green-400 hover:bg-green-50/40 transition-colors group"
              >
                {materialUploading ? <Loader2 className="h-10 w-10 text-green-500 mx-auto mb-3 animate-spin" /> : <Upload className="h-10 w-10 text-gray-300 group-hover:text-green-500 mx-auto mb-3 transition-colors" />}
                <p className="text-sm font-medium text-gray-600 mb-1">{materialUploading ? "Uploading…" : "Click to upload"}</p>
                <p className="text-xs text-gray-400">Supported: PDF, DOC, DOCX, XLS, XLSX, PPT — Max 50 MB per file</p>
              </div>

              {materials.length > 0 && (
                <div className="space-y-2">
                  {materials.map(m => (
                    <div key={m.id} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg group">
                      <div className="flex-shrink-0">{getMaterialIcon(m.name)}</div>
                      <div className="flex-1 min-w-0">
                        <a href={m.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-gray-800 truncate hover:underline block">{m.name}</a>
                        <p className="text-xs text-gray-400">{m.size}</p>
                      </div>
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() => removeMaterial(m.id)}
                          className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
                          title="Remove"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                <strong>Tip:</strong> Include a concise notes PDF for each module. Students can download these and revise without re-watching every video.
              </div>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>5. Requirements & Guidelines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {checks.map(c => (
                <div key={c.label} className="flex items-center gap-2 text-sm">
                  {c.ok ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <AlertCircle className={`h-4 w-4 ${c.warn ? "text-yellow-500" : "text-red-500"}`} />}
                  <span className={c.ok ? "" : "text-gray-600"}>{c.label}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 text-sm">
                <AlertCircle className="h-4 w-4 text-yellow-500" />
                <span className="text-gray-600">Clear audio and video, aligned with the Nigerian curriculum (NERDC) — checked by our reviewers</span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {!readOnly && (
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" size="lg" asChild>
                <Link to="/teacher-dashboard">Cancel</Link>
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={() => save()} disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                Save Draft
              </Button>
              <Button type="button" size="lg" className="bg-green-600 hover:bg-green-700" onClick={handleSubmitForReview} disabled={saving}>
                Submit for Review
              </Button>
            </div>
          )}
        </fieldset>
      </div>
    </div>
  );
}
