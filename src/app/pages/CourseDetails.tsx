import { Link, useParams } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { GraduationCap, Star, Users, Clock, BookOpen, Play, Calendar, CheckCircle, DollarSign } from "lucide-react";
import Navbar from "../components/Navbar";

export default function CourseDetails() {
  const { id } = useParams();

  const course = {
    title: "JSS2 Mathematics - Complete Course",
    teacher: "Mr. Ade Olawale",
    teacherVerified: true,
    subject: "Mathematics",
    grade: "JSS 2",
    price: 3500,
    rating: 4.8,
    enrollments: 247,
    lessons: 24,
    duration: "12 hours",
    description: "Master JSS2 Mathematics with this comprehensive course covering all topics in the Nigerian curriculum. Perfect preparation for exams.",
    thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800",
    features: [
      "24 structured video lessons",
      "Aligned with NERDC curriculum",
      "Practice exercises included",
      "Lifetime access",
      "Certificate on completion",
    ],
    modules: [
      {
        title: "Introduction to Algebra",
        lessons: 6,
        duration: "3 hours",
      },
      {
        title: "Linear Equations",
        lessons: 5,
        duration: "2.5 hours",
      },
      {
        title: "Quadratic Functions",
        lessons: 6,
        duration: "3 hours",
      },
      {
        title: "Geometry Basics",
        lessons: 7,
        duration: "3.5 hours",
      },
    ],
  };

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
              <img
                src={course.thumbnail}
                alt={course.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                  <Play className="h-5 w-5 mr-2" />
                  Preview Course
                </Button>
              </div>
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
                  {course.rating} ({course.enrollments} students)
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
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center text-white text-xl font-bold">
                    AO
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-lg">{course.teacher}</p>
                      {course.teacherVerified && (
                        <Badge className="bg-green-600">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">Mathematics Teacher · 5+ years experience</p>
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
                  {course.features.map((feature, idx) => (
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
                  {course.modules.map((module, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">Module {idx + 1}: {module.title}</h4>
                        <Badge variant="outline">{module.lessons} lessons</Badge>
                      </div>
                      <p className="text-sm text-gray-600">{module.duration}</p>
                    </div>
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
                  <p className="text-3xl font-bold text-green-600 mb-2">₦{course.price.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">One-time payment · Lifetime access</p>
                </div>

                <Button className="w-full mb-4 bg-green-600 hover:bg-green-700" size="lg" asChild>
                  <Link to="/parent-dashboard">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Enroll Now
                  </Link>
                </Button>

                <Button variant="outline" className="w-full mb-6" size="lg">
                  Add to Wishlist
                </Button>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Instant access after payment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Watch on any device</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Certificate of completion</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>7-day refund policy</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
