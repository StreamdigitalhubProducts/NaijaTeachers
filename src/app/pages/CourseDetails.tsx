import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { GraduationCap, Star, Clock, BookOpen, Play, CheckCircle, DollarSign, X, Lock, Loader2 } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { api, completeCheckout, dashboardPath, getSessionUser } from "../../lib/apiClient";
import VideoPlayer from "../components/VideoPlayer";
import CourseCover from "../components/CourseCover";
import { usePlatformConfig } from "../../lib/platform";

function PreviewModal({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/70 z-40" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-3xl bg-black rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 text-white">
            <Dialog.Title className="text-sm font-semibold">Preview: {title}</Dialog.Title>
            <button onClick={onClose}><X className="h-5 w-5" /></button>
          </div>
          <div className="aspect-video"><VideoPlayer url={url} title={title} autoPlay /></div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function EnrollModal({ course, onClose }: { course: any; onClose: () => void }) {
  const navigate = useNavigate();
  const { data } = useApi<any>("/parent/dashboard");
  const children: any[] = data?.children || [];
  const enrolledIds = new Set((data?.enrolledCourses || []).filter((c: any) => c.id === course.id).map((c: any) => c.studentId));
  const [studentId, setStudentId] = useState("");
  const [paying, setPaying] = useState(false);
  const config = usePlatformConfig();

  useEffect(() => {
    const first = children.find(c => !enrolledIds.has(c.id));
    if (!studentId && first) setStudentId(first.id);
  }, [children.length]);

  async function pay() {
    if (!studentId) { toast.error("Choose which child to enrol"); return; }
    setPaying(true);
    try {
      const checkout = await api.post(`/courses/${course.id}/purchase`, { studentId });
      const result = await completeCheckout(checkout, "/parent-dashboard");
      if (result.status === "successful") {
        toast.success(`Enrolled! ${children.find(c => c.id === studentId)?.name} can start learning now.`);
        navigate("/parent-dashboard");
      } else toast.error("Payment was not completed");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setPaying(false);
    }
  }

  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <Dialog.Title className="text-lg font-bold">Enrol in course</Dialog.Title>
              <p className="text-sm text-gray-500">{course.title}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="h-5 w-5" /></button>
          </div>
          {children.length === 0 ? (
            <p className="text-sm text-gray-600">You have no children on your account yet. <Link to="/parent-dashboard" className="text-green-700 underline">Add a child</Link> first.</p>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Which child is this for?</p>
              {children.map(c => (
                <label key={c.id} className={`flex items-center justify-between border rounded-lg px-3 py-2 text-sm ${enrolledIds.has(c.id) ? "opacity-50" : "cursor-pointer"} ${studentId === c.id ? "border-green-600 bg-green-50" : "border-gray-200"}`}>
                  <span className="flex items-center gap-2">
                    <input type="radio" name="child" disabled={enrolledIds.has(c.id)} checked={studentId === c.id} onChange={() => setStudentId(c.id)} />
                    {c.name} <span className="text-gray-400">· {c.grade}</span>
                  </span>
                  {enrolledIds.has(c.id) && <span className="text-xs text-green-700">Already enrolled</span>}
                </label>
              ))}
            </div>
          )}
          <div className="flex justify-between font-semibold border-t pt-3"><span>Total</span><span>{course.price === 0 ? "Free" : `₦${course.price.toLocaleString()}`}</span></div>
          {course.price > 0 && (
            <p className="text-xs text-gray-500">
              You'll pay securely on Paystack, then come back here.
              {config?.testMode && <span className="block mt-1 text-amber-700">Paystack test mode — use a Paystack test card.</span>}
            </p>
          )}
          <Button className="w-full bg-green-600 hover:bg-green-700" disabled={paying || !children.length} onClick={pay}>
            {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Lock className="h-4 w-4 mr-2" />{course.price === 0 ? "Enrol for Free" : `Pay ₦${course.price.toLocaleString()}`}</>}
          </Button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data: course, isLoading, error } = useApi<any>(`/courses/${id}`);
  const [showPreview, setShowPreview] = useState(false);
  const [showEnroll, setShowEnroll] = useState(false);
  const user = getSessionUser();
  const config = usePlatformConfig();

  useEffect(() => { if (course?.previewVideoUrl && searchParams.get("preview") === "1") setShowPreview(true); }, [course, searchParams]);

  if (isLoading) return <p className="text-center text-gray-500 py-20">Loading course…</p>;
  if (error || !course) return <div className="text-center py-20 text-gray-500">{error?.message || "Course not found"} · <Link to="/courses" className="text-green-700 underline">Back to courses</Link></div>;

  function enroll() {
    if (!user) { navigate(`/login?next=${encodeURIComponent(`/course/${id}`)}`); return; }
    if (user.role.toLowerCase() !== "parent") { toast.info(user.role.toLowerCase() === "student" ? "Ask your parent to enrol you from their account." : "Only parent accounts can purchase courses."); return; }
    setShowEnroll(true);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/courses" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-green-600" />
              <span className="font-bold text-lg">NaijaTeachers</span>
            </Link>
            <div className="flex gap-3">
              {user && <Button variant="outline" size="sm" asChild><Link to={dashboardPath(user.role)}>My Dashboard</Link></Button>}
              <Button variant="outline" size="sm" asChild>
                <Link to="/courses">Back to Courses</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Hero */}
            <div className="relative aspect-video rounded-lg overflow-hidden mb-6 bg-gray-900">
              <CourseCover src={course.thumbnail} title={course.title} subject={course.subject} className="w-full h-full" />
              {course.previewVideoUrl && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100" onClick={() => setShowPreview(true)}>
                    <Play className="h-5 w-5 mr-2" />
                    Preview Course
                  </Button>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Badge>{course.subject}</Badge>
                <Badge variant="outline">{course.grade}</Badge>
              </div>
              <h1 className="text-3xl font-bold mb-3">{course.title}</h1>
              <p className="text-gray-600 mb-4">{course.description}</p>

              <div className="flex items-center gap-6 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {course.rating || "New"} · {course.enrollments} enrolment{course.enrollments === 1 ? "" : "s"}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {course.lessons} lessons
                </span>
              </div>
            </div>

            {/* Teacher */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Your Instructor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  {course.teacherAvatarUrl ? (
                    <img src={course.teacherAvatarUrl} alt={course.teacher} className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                      {course.teacherInitials}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Link to={`/teacher/${course.teacherId}`} className="font-semibold text-lg hover:underline">{course.teacher}</Link>
                      {course.teacherVerified && (
                        <Badge className="bg-green-600">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{course.teacherSubjects.join(" · ")} Teacher</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* What You'll Learn */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>What You'll Learn</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid md:grid-cols-2 gap-3">
                  {course.features.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Course Content */}
            <Card>
              <CardHeader>
                <CardTitle>Course Content</CardTitle>
                <CardDescription>{course.lessons} lessons · {course.duration} total</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {course.modules.map((module: any, idx: number) => (
                    <details key={module.id} className="border rounded-lg p-4 group">
                      <summary className="flex items-center justify-between cursor-pointer list-none">
                        <h4 className="font-semibold">Module {idx + 1}: {module.title}</h4>
                        <Badge variant="outline">{module.lessons} lessons · {module.duration}</Badge>
                      </summary>
                      <ul className="mt-3 space-y-1.5">
                        {module.lessonList.map((l: any) => (
                          <li key={l.id} className="flex items-center justify-between text-sm text-gray-600">
                            <span className="flex items-center gap-2"><Play className="h-3.5 w-3.5 text-gray-400" />{l.title}{l.isPreview && <Badge variant="outline" className="text-[10px] ml-1">Free preview</Badge>}</span>
                            <span className="text-xs text-gray-400">{l.duration}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <p className="text-3xl font-bold text-green-600 mb-2">{course.price === 0 ? "Free" : `₦${course.price.toLocaleString()}`}</p>
                  <p className="text-sm text-gray-600">{course.price === 0 ? "No payment needed" : "One-time payment · no subscription"}</p>
                </div>

                <Button className="w-full mb-4 bg-green-600 hover:bg-green-700" size="lg" onClick={enroll}>
                  <DollarSign className="h-4 w-4 mr-2" />
                  Enroll Now
                </Button>

                {course.previewVideoUrl && (
                  <Button variant="outline" className="w-full mb-6" size="lg" onClick={() => setShowPreview(true)}>
                    <Play className="h-4 w-4 mr-2" />Watch Free Preview
                  </Button>
                )}

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Instant access after payment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Keep access unless refunded</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Watch in any web browser, on phone or computer</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Certificate when every lesson is completed</span>
                  </div>
                  {course.price > 0 && config && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>{config.courseRefundDays}-day refund if under {config.courseRefundMaxProgress}% completed</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {showPreview && course.previewVideoUrl && <PreviewModal url={course.previewVideoUrl} title={course.previewLessonTitle} onClose={() => setShowPreview(false)} />}
      {showEnroll && <EnrollModal course={course} onClose={() => setShowEnroll(false)} />}
    </div>
  );
}
