import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import {
  Play,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Award,
} from "lucide-react";
import { Progress } from "../components/ui/progress";
import { useApi } from "../../hooks/useApi";
import { api, dashboardPath, getSessionUser } from "../../lib/apiClient";
import VideoPlayer from "../components/VideoPlayer";

type Lesson = { id: string; title: string; description: string; videoUrl: string | null; duration: string; completed: boolean };
type Module = { id: string; number: number; title: string; lessons: Lesson[] };

export default function CoursePlayer() {
  const { courseId } = useParams();
  const { data, isLoading, error } = useApi<any>(`/learn/${courseId}`);
  const [modules, setModules] = useState<Module[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [certificateId, setCertificateId] = useState<string | null>(null);
  const role = getSessionUser()?.role;

  useEffect(() => {
    if (!data) return;
    setModules(data.modules);
    setProgress(data.course.progress);
    setCertificateId(data.certificateId ?? null);
    // Resume at the first unfinished lesson
    const all: Lesson[] = data.modules.flatMap((m: Module) => m.lessons);
    setCurrentId((all.find(l => !l.completed) ?? all[0])?.id ?? null);
  }, [data]);

  const lessons = useMemo(() => modules.flatMap(m => m.lessons), [modules]);
  const index = lessons.findIndex(l => l.id === currentId);
  const currentLesson = lessons[index];

  if (isLoading) return <div className="min-h-screen bg-gray-900 text-gray-400 flex items-center justify-center">Loading course…</div>;
  if (error || !data) return (
    <div className="min-h-screen bg-gray-900 text-gray-300 flex flex-col items-center justify-center gap-4">
      <p>{error?.message || "Course not available"}</p>
      <Button asChild variant="outline"><Link to={dashboardPath(role)}>Back to Dashboard</Link></Button>
    </div>
  );

  async function toggleComplete() {
    if (!currentLesson) return;
    const completed = !currentLesson.completed;
    setSaving(true);
    try {
      const res = await api.post<{ progress: number; certificateId: string | null }>(`/learn/${courseId}/lessons/${currentLesson.id}/progress`, { completed });
      setModules(prev => prev.map(m => ({ ...m, lessons: m.lessons.map(l => (l.id === currentLesson.id ? { ...l, completed } : l)) })));
      setProgress(res.progress);
      setCertificateId(res.certificateId);
      if (completed) {
        if (res.certificateId) toast.success("🎉 Course complete! Your certificate is ready.", { action: { label: "View", onClick: () => window.open(`#/certificate/${res.certificateId}`, "_blank") } });
        else toast.success("Lesson marked complete");
        if (index < lessons.length - 1) setCurrentId(lessons[index + 1].id);
      }
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Video Player */}
      <div className="bg-black">
        <div className="container mx-auto">
          <div className="aspect-video bg-gray-900 flex items-center justify-center">
            {currentLesson?.videoUrl
              ? <VideoPlayer url={currentLesson.videoUrl} title={currentLesson.title} />
              : <p className="text-gray-500">No video for this lesson yet</p>}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-gray-900 text-white min-h-screen">
        <div className="container mx-auto px-4 py-6">
          {/* Lesson Info */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h1 className="text-2xl font-bold mb-1">{currentLesson?.title}</h1>
                <p className="text-gray-400">{data.course.title} • {data.course.teacher}</p>
              </div>
              <Button asChild className="bg-gray-700 hover:bg-gray-600 text-white border border-gray-600">
                <Link to={dashboardPath(role)}>
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <span>Progress: {progress}%</span>
              <Progress value={progress} className="w-32 h-2" />
              {!data.canTrackProgress && <span className="text-xs text-gray-500">(viewing as {role?.toLowerCase()} — progress is tracked on the student account)</span>}
              {certificateId && (
                <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                  <Link to={`/certificate/${certificateId}`} target="_blank"><Award className="h-4 w-4 mr-1.5" />View Certificate</Link>
                </Button>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 mb-8">
            <Button size="sm" disabled={index <= 0} onClick={() => setCurrentId(lessons[index - 1].id)} className="bg-gray-700 hover:bg-gray-600 text-white border border-gray-600">
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous Lesson
            </Button>
            {data.canTrackProgress && (
              <Button className="bg-green-600 hover:bg-green-700" disabled={saving} onClick={toggleComplete}>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                {currentLesson?.completed ? "Mark as Incomplete" : "Mark as Complete"}
              </Button>
            )}
            <Button size="sm" disabled={index >= lessons.length - 1} onClick={() => setCurrentId(lessons[index + 1].id)} className="bg-gray-700 hover:bg-gray-600 text-white border border-gray-600">
              Next Lesson
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>

          {/* Course Content */}
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-gray-800 border-gray-700 text-white">
                <div className="p-6">
                  <h2 className="text-xl font-bold mb-4">About this lesson</h2>
                  <p className="text-gray-300">{currentLesson?.description || data.course.description}</p>
                </div>
              </Card>

              {data.materials.length > 0 && (
                <Card className="bg-gray-800 border-gray-700 text-white">
                  <div className="p-6">
                    <h2 className="text-lg font-bold mb-3">Learning Materials</h2>
                    <div className="space-y-2">
                      {data.materials.map((m: any) => (
                        <a key={m.id} href={m.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm">
                          <span>{m.name}</span>
                          <Download className="h-4 w-4 text-gray-300" />
                        </a>
                      ))}
                    </div>
                  </div>
                </Card>
              )}
            </div>

            {/* Lesson List */}
            <div className="lg:col-span-1">
              <Card className="bg-gray-800 border-gray-700 text-white">
                <div className="p-4">
                  <h3 className="font-bold mb-4">Course Content</h3>
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {modules.map((module) => (
                      <div key={module.id}>
                        <h4 className="font-semibold text-sm mb-2 text-gray-300">
                          Module {module.number}: {module.title}
                        </h4>
                        <div className="space-y-1">
                          {module.lessons.map((lesson) => {
                            const current = lesson.id === currentId;
                            return (
                              <button
                                key={lesson.id}
                                onClick={() => setCurrentId(lesson.id)}
                                className={`w-full text-left p-3 rounded-lg flex items-start gap-3 transition-colors ${
                                  current ? "bg-green-600 text-white" : "bg-gray-700 hover:bg-gray-600"
                                }`}
                              >
                                <div className="flex-shrink-0 mt-0.5">
                                  {lesson.completed ? (
                                    <CheckCircle2 className={`h-4 w-4 ${current ? "text-white" : "text-green-400"}`} />
                                  ) : (
                                    <Play className={`h-4 w-4 ${current ? "" : "text-gray-400"}`} />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{lesson.title}</p>
                                  <p className={`text-xs ${current ? "text-green-100" : "text-gray-400"}`}>{lesson.duration}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
