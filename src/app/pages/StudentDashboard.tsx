import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Badge } from "../components/ui/badge";
import { GraduationCap, BookOpen, Trophy, TrendingUp, LogOut, Play, CheckCircle2, User } from "lucide-react";
import UserProfileModal from "../components/UserProfileModal";
import { useApi } from "../../hooks/useApi";
import LogoutButton from "../components/LogoutButton";
import NotificationBell from "../components/NotificationBell";
import CourseCover from "../components/CourseCover";

export default function StudentDashboard() {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const { data: dashboardData, isLoading } = useApi<any>('/student/dashboard');

  const studentInfo = dashboardData?.studentInfo || { name: "", grade: "", totalCourses: 0, completedCourses: 0, overallProgress: 0, streak: 0 };

  const enrolledCourses = dashboardData?.enrolledCourses || [];
  const achievements = dashboardData?.achievements || [];
  const upcomingSessions = dashboardData?.upcomingSessions || [];

  if (isLoading && !dashboardData) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading your dashboard…</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-green-600" />
              <span className="font-bold text-lg">NaijaTeachers</span>
            </Link>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2.5 text-left hover:bg-gray-100 p-1.5 px-2.5 rounded-lg transition-colors border border-gray-200"
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                  {studentInfo.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">{studentInfo.name || "Student"}</p>
                  <p className="text-[11px] text-blue-600 font-medium">My Profile & Grade</p>
                </div>
              </button>
              <NotificationBell />
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {studentInfo.name.split(' ')[0]}! 📚</h1>
          <p className="text-gray-600">Continue your learning journey</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Enrolled Courses</p>
                  <p className="text-2xl font-bold">{studentInfo.totalCourses}</p>
                </div>
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold">{studentInfo.completedCourses}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Overall Progress</p>
                  <p className="text-2xl font-bold">{studentInfo.overallProgress}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Achievements</p>
                  <p className="text-2xl font-bold">{dashboardData?.achievementsUnlocked ?? 0} / {achievements.length}</p>
                </div>
                <Trophy className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* My Learning */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">My Learning</h2>
                <Button variant="outline" asChild>
                  <Link to="/courses">Browse More Courses</Link>
                </Button>
              </div>

              <div className="space-y-4">
                {enrolledCourses.length === 0 && (
                  <Card><CardContent className="py-10 text-center text-gray-500 text-sm">No courses yet. Ask your parent to enrol you in a course.</CardContent></Card>
                )}
                {enrolledCourses.map((course: any) => (
                  <Card key={course.id}>
                    <div className="flex gap-4 p-4">
                      <div className="relative w-32 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                        <CourseCover src={course.thumbnail} title={course.title} subject={course.subject} className="w-full h-full" compact />
                        {course.completed && (
                          <div className="absolute inset-0 bg-green-600/90 flex items-center justify-center">
                            <CheckCircle2 className="h-8 w-8 text-white" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold mb-1">{course.title}</h3>
                            <p className="text-sm text-gray-600">{course.teacher}</p>
                          </div>
                          {course.certificateId && (
                            <Link to={`/certificate/${course.certificateId}`} title="View your certificate">
                              <Badge className="bg-green-600 hover:bg-green-700 cursor-pointer">
                                <Trophy className="h-3 w-3 mr-1" />
                                Certificate
                              </Badge>
                            </Link>
                          )}
                        </div>

                        <div className="mb-3">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-gray-600">
                              {course.lessonsCompleted} / {course.lessonsTotal} lessons
                            </span>
                            <span className="font-semibold">{course.progress}%</span>
                          </div>
                          <Progress value={course.progress} className="h-2" />
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">Last accessed: {course.lastAccessed}</span>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700" asChild>
                            <Link to={`/learn/${course.id}`}>
                              <Play className="h-4 w-4 mr-2" />
                              {course.completed ? "Review" : "Continue"}
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-600" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {achievements.map((achievement: any, index: number) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 p-3 rounded-lg ${
                      achievement.unlocked ? "bg-yellow-50 border border-yellow-200" : "bg-gray-50"
                    }`}
                  >
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        achievement.unlocked ? "bg-yellow-400" : "bg-gray-300"
                      }`}
                    >
                      <Trophy className={`h-5 w-5 ${achievement.unlocked ? "text-white" : "text-gray-500"}`} />
                    </div>
                    <div>
                      <p className={`font-semibold text-sm ${achievement.unlocked ? "text-yellow-900" : "text-gray-500"}`}>
                        {achievement.title}
                      </p>
                      <p className="text-xs text-gray-600">{achievement.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {upcomingSessions.length > 0 && (
              <Card>
                <CardHeader><CardTitle>Upcoming Live Sessions</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {upcomingSessions.map((s: any) => (
                    <div key={s.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-semibold text-sm">{s.subject}</p>
                        <p className="text-xs text-gray-500">{s.teacher} · {s.date}, {s.time}</p>
                      </div>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700" asChild><Link to={`/session/${s.id}`}>Join</Link></Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Learning Streak */}
            <Card>
              <CardHeader>
                <CardTitle>Learning Streak 🔥</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <p className="text-4xl font-bold text-orange-600">{studentInfo.streak || 0}</p>
                  <p className="text-sm text-gray-600">Days in a row</p>
                </div>
                <p className="text-xs text-center text-gray-600">
                  Keep learning every day to maintain your streak!
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        role="student"
      />
    </div>
  );
}
