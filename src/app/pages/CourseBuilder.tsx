import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { GraduationCap, Upload, Plus, Trash2, Save, FileText, BookOpen, FileSpreadsheet, X } from "lucide-react";
import { toast } from "sonner";

type Material = { id: number; name: string; type: string; size: string };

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

export default function CourseBuilder() {
  const [materials, setMaterials] = useState<Material[]>([
    { id: 1, name: "Module 1 - Algebra Notes.pdf", type: "PDF", size: "1.2 MB" },
    { id: 2, name: "Practice Worksheet - Week 1.docx", type: "Word Document", size: "456 KB" },
  ]);

  function handleAddMaterial() {
    const names = [
      "Exam Tips & Tricks.pdf",
      "Past Questions 2022-2024.pdf",
      "Revision Checklist.docx",
      "Formula Sheet.pdf",
      "Student Workbook.docx",
    ];
    const pick = names[Math.floor(Math.random() * names.length)];
    setMaterials(prev => [...prev, { id: Date.now(), name: pick, type: pick.endsWith(".pdf") ? "PDF" : "Word Document", size: `${(Math.random() * 2 + 0.2).toFixed(1)} MB` }]);
    toast.success("Material uploaded successfully");
  }

  function removeMaterial(id: number) {
    setMaterials(prev => prev.filter(m => m.id !== id));
  }

  const handleSaveDraft = () => {
    toast.success("Course saved as draft");
  };

  const handleSubmitForReview = () => {
    toast.success("Course submitted for admin review");
    setTimeout(() => {
      window.location.href = "/teacher-dashboard";
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/teacher-dashboard" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-green-600" />
              <span className="font-bold text-lg">NaijaTeachers</span>
            </Link>

            <div className="flex gap-3">
              <Button variant="outline" onClick={handleSaveDraft}>
                <Save className="h-4 w-4 mr-2" />
                Save Draft
              </Button>
              <Button variant="outline" asChild>
                <Link to="/teacher-dashboard">Cancel</Link>
              </Button>
              <Button className="bg-green-600 hover:bg-green-700" onClick={handleSubmitForReview}>
                Submit for Review
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Create New Course</h1>
          <p className="text-gray-600">
            Build your course step by step. Courses must be approved before going live.
          </p>
        </div>

        <div className="space-y-6">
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
                  placeholder="e.g., JSS2 Mathematics - Complete Course"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="subject">Subject *</Label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mathematics">Mathematics</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="physics">Physics</SelectItem>
                      <SelectItem value="chemistry">Chemistry</SelectItem>
                      <SelectItem value="biology">Biology</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="grade">Grade Level *</Label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="primary">Primary (1-6)</SelectItem>
                      <SelectItem value="jss1">JSS 1</SelectItem>
                      <SelectItem value="jss2">JSS 2</SelectItem>
                      <SelectItem value="jss3">JSS 3</SelectItem>
                      <SelectItem value="ss1">SS 1</SelectItem>
                      <SelectItem value="ss2">SS 2</SelectItem>
                      <SelectItem value="ss3">SS 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Course Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe what students will learn in this course..."
                  className="mt-1 min-h-32"
                />
              </div>

              <div>
                <Label htmlFor="thumbnail">Course Thumbnail</Label>
                <div className="mt-1 border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-sm text-gray-600 mb-2">
                    Upload a course thumbnail image
                  </p>
                  <Button variant="outline" size="sm">
                    Choose File
                  </Button>
                  <p className="text-xs text-gray-500 mt-2">
                    Recommended: 1280x720px, JPG or PNG
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>2. Pricing</CardTitle>
              <CardDescription>Set your course price (You earn 70%)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Course Price (NGN) *</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="3500"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum: ₦1,000
                  </p>
                </div>

                <div>
                  <Label>Your Earnings</Label>
                  <div className="mt-1 p-3 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm text-gray-600">You will earn:</p>
                    <p className="text-2xl font-bold text-green-600">₦2,450</p>
                    <p className="text-xs text-gray-500">70% of ₦3,500</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="free" />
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
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Module
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Module 1 */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Badge>Module 1</Badge>
                    <Input
                      placeholder="Module Title (e.g., Introduction to Algebra)"
                      className="w-96"
                    />
                  </div>
                  <Button variant="ghost" size="sm" className="text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-3 ml-6">
                  {/* Lesson 1 */}
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                    <span className="text-sm text-gray-600 w-16">Lesson 1</span>
                    <Input placeholder="Lesson Title" className="flex-1" />
                    <Button variant="outline" size="sm">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Video
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <Button variant="outline" size="sm" className="ml-20">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Lesson
                  </Button>
                </div>
              </div>

              {/* Free Preview Selection */}
              <div className="border-t pt-4">
                <Label>Free Preview Lesson</Label>
                <p className="text-sm text-gray-600 mb-2">
                  Choose one lesson to be publicly visible before purchase
                </p>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a lesson" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Module 1 - Lesson 1</SelectItem>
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
                <Button variant="outline" size="sm" onClick={handleAddMaterial}>
                  <Plus className="h-4 w-4 mr-2" />Add Material
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Upload zone */}
              <div
                onClick={handleAddMaterial}
                className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-green-400 hover:bg-green-50/40 transition-colors group"
              >
                <Upload className="h-10 w-10 text-gray-300 group-hover:text-green-500 mx-auto mb-3 transition-colors" />
                <p className="text-sm font-medium text-gray-600 mb-1">Drop files here or click to upload</p>
                <p className="text-xs text-gray-400">Supported: PDF, DOC, DOCX, XLS, XLSX, PPT — Max 50 MB per file</p>
              </div>

              {/* Material list */}
              {materials.length > 0 && (
                <div className="space-y-2">
                  {materials.map(m => (
                    <div key={m.id} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg group">
                      <div className="flex-shrink-0">{getMaterialIcon(m.name)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{m.name}</p>
                        <p className="text-xs text-gray-400">{m.type} · {m.size}</p>
                      </div>
                      <button
                        onClick={() => removeMaterial(m.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
                        title="Remove"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                <strong>Tip:</strong> Include a concise notes PDF for each module. Students can download these to study offline and are more likely to leave positive reviews.
              </div>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>5. Requirements & Guidelines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="outline" className="bg-green-50">✓</Badge>
                <span>Minimum 3 modules required</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="outline" className="bg-green-50">✓</Badge>
                <span>Minimum 9 lessons required</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="outline" className="bg-yellow-50">⚠</Badge>
                <span>Minimum 3 minutes per lesson video</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="outline" className="bg-yellow-50">⚠</Badge>
                <span>Clear audio and video required</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="outline" className="bg-yellow-50">⚠</Badge>
                <span>Must align with Nigerian curriculum (NERDC)</span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" size="lg" asChild>
              <Link to="/teacher-dashboard">Cancel</Link>
            </Button>
            <Button variant="outline" size="lg" onClick={handleSaveDraft}>
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            <Button size="lg" className="bg-green-600 hover:bg-green-700" onClick={handleSubmitForReview}>
              Submit for Review
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
