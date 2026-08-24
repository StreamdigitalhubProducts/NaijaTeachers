import { Link, useParams } from "react-router";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import {
  Play,
  CheckCircle2,
  Lock,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { Progress } from "../components/ui/progress";

export default function CoursePlayer() {
  const { courseId } = useParams();

  const course = {
    title: "JSS2 Mathematics - Complete Course",
    teacher: "Mr. Ade Olawale",
    progress: 65,
  };

  const modules = [
    {
      id: 1,
      title: "Introduction to Algebra",
      lessons: [
        { id: 1, title: "What is Algebra?", duration: "8:34", completed: true },
        { id: 2, title: "Basic Algebraic Expressions", duration: "12:45", completed: true },
        { id: 3, title: "Simplifying Expressions", duration: "15:20", completed: false, current: true },
        { id: 4, title: "Practice Problems", duration: "10:15", completed: false, locked: false },
      ],
    },
    {
      id: 2,
      title: "Linear Equations",
      lessons: [
        { id: 5, title: "Introduction to Equations", duration: "9:30", completed: false, locked: false },
        { id: 6, title: "Solving One-Step Equations", duration: "11:20", completed: false, locked: false },
        { id: 7, title: "Solving Two-Step Equations", duration: "14:10", completed: false, locked: true },
      ],
    },
    {
      id: 3,
      title: "Quadratic Functions",
      lessons: [
        { id: 8, title: "What are Quadratic Functions?", duration: "10:45", completed: false, locked: true },
        { id: 9, title: "Graphing Quadratics", duration: "16:30", completed: false, locked: true },
      ],
    },
  ];

  const currentLesson = {
    id: 3,
    title: "Simplifying Expressions",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Video Player */}
      <div className="bg-black">
        <div className="container mx-auto">
          <div className="aspect-video bg-gray-900 flex items-center justify-center">
            <iframe
              className="w-full h-full"
              src={currentLesson.videoUrl}
              title={currentLesson.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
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
                <h1 className="text-2xl font-bold mb-1">{currentLesson.title}</h1>
                <p className="text-gray-400">{course.title} • {course.teacher}</p>
              </div>
              <Button asChild className="bg-gray-700 hover:bg-gray-600 text-white border border-gray-600">
                <Link to="/student-dashboard">
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
            </div>
            
            <div className="flex items-center gap-4 text-sm">
              <span>Progress: {course.progress}%</span>
              <Progress value={course.progress} className="w-32 h-2" />
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 mb-8">
            <Button size="sm" className="bg-gray-700 hover:bg-gray-600 text-white border border-gray-600">
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous Lesson
            </Button>
            <Button className="bg-green-600 hover:bg-green-700">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Mark as Complete
            </Button>
            <Button size="sm" className="bg-gray-700 hover:bg-gray-600 text-white border border-gray-600">
              Next Lesson
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>

          {/* Course Content */}
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="bg-gray-800 border-gray-700 text-white">
                <div className="p-6">
                  <h2 className="text-xl font-bold mb-4">About this lesson</h2>
                  <p className="text-gray-300 mb-4">
                    In this lesson, we'll learn how to simplify algebraic expressions by combining like terms 
                    and using the distributive property. This is a fundamental skill that will help you solve 
                    more complex equations.
                  </p>
                  <div className="space-y-2">
                    <h3 className="font-semibold">What you'll learn:</h3>
                    <ul className="list-disc list-inside text-gray-300 space-y-1">
                      <li>Identifying like terms</li>
                      <li>Combining like terms correctly</li>
                      <li>Using the distributive property</li>
                      <li>Simplifying complex expressions</li>
                    </ul>
                  </div>
                </div>
              </Card>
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
                          Module {module.id}: {module.title}
                        </h4>
                        <div className="space-y-1">
                          {module.lessons.map((lesson) => (
                            <button
                              key={lesson.id}
                              className={`w-full text-left p-3 rounded-lg flex items-start gap-3 transition-colors ${
                                lesson.current
                                  ? "bg-green-600 text-white"
                                  : lesson.completed
                                  ? "bg-gray-700 hover:bg-gray-600"
                                  : lesson.locked
                                  ? "bg-gray-900 opacity-50 cursor-not-allowed"
                                  : "bg-gray-700 hover:bg-gray-600"
                              }`}
                              disabled={lesson.locked}
                            >
                              <div className="flex-shrink-0 mt-0.5">
                                {lesson.completed ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-400" />
                                ) : lesson.locked ? (
                                  <Lock className="h-4 w-4 text-gray-500" />
                                ) : lesson.current ? (
                                  <Play className="h-4 w-4" />
                                ) : (
                                  <Play className="h-4 w-4 text-gray-400" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{lesson.title}</p>
                                <p className="text-xs text-gray-400">{lesson.duration}</p>
                              </div>
                            </button>
                          ))}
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
