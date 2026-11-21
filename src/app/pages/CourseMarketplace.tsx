import { Link } from "react-router";
import { useState, useMemo } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Search, Star, BookOpen, Clock, Users, Play, TrendingUp, X } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import Navbar from "../components/Navbar";
import CourseCover from "../components/CourseCover";
import { usePlatformConfig, useReference } from "../../lib/platform";

export default function CourseMarketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [subject, setSubject] = useState("all");
  const [grade, setGrade] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  
  const { data: marketplaceData, isLoading } = useApi<any>('/courses');
  const allCourses: any[] = marketplaceData?.courses || [];
  const totalStudents = allCourses.reduce((sum, c) => sum + c.enrollments, 0);
  const rated = allCourses.filter(c => c.rating > 0);
  const avgRating = rated.length ? (rated.reduce((sum, c) => sum + c.rating, 0) / rated.length).toFixed(1) : null;
  const config = usePlatformConfig();
  const reference = useReference();
  // Only offer subjects that actually have a published course
  const subjects = (reference?.subjects ?? []).filter(s => allCourses.some(c => c.subject.toLowerCase() === s.toLowerCase()));

  const courses = useMemo(() => {
    return allCourses.filter((c: any) => {
      if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase()) && !c.subject.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (subject !== "all" && c.subject.toLowerCase() !== subject.toLowerCase()) return false;
      if (grade !== "all") {
        if (grade === "primary" && !c.grade.toLowerCase().includes("primary")) return false;
        if (grade === "jss" && !/^jss/i.test(c.grade)) return false;
        if (grade === "ss" && !/^ss/i.test(c.grade)) return false;
      }
      if (priceRange === "free" && c.price > 0) return false;
      if (priceRange === "under-3000" && c.price >= 3000) return false;
      if (priceRange === "3000-5000" && (c.price < 3000 || c.price > 5000)) return false;
      if (priceRange === "above-5000" && c.price <= 5000) return false;
      return true;
    }).sort((a: any, b: any) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return b.enrollments - a.enrollments;
    });
  }, [allCourses, searchQuery, subject, grade, priceRange, sortBy]);

  const hasFilters = subject !== "all" || grade !== "all" || priceRange !== "all" || searchQuery;
  const clearFilters = () => {
    setSearchQuery("");
    setSubject("all");
    setGrade("all");
    setPriceRange("all");
    setSortBy("popular");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Course Marketplace</h1>
            <p className="text-xl mb-8 opacity-90">
              Browse structured, self-paced video courses from verified Nigerian teachers
            </p>

            <div className="bg-white rounded-lg p-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search by course title or subject…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-0 text-gray-900"
                />
              </div>
            </div>

            {!isLoading && allCourses.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 mt-8 text-sm">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  <span>{allCourses.length} course{allCourses.length === 1 ? "" : "s"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <span>{totalStudents.toLocaleString()} enrolment{totalStudents === 1 ? "" : "s"}</span>
                </div>
                {avgRating && (
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span>{avgRating} average rating</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border-b py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center gap-4">
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Grades" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Grades</SelectItem>
                <SelectItem value="primary">Primary (1-6)</SelectItem>
                <SelectItem value="jss">JSS (1-3)</SelectItem>
                <SelectItem value="ss">SS (1-3)</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Price Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prices</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="under-3000">Under ₦3,000</SelectItem>
                <SelectItem value="3000-5000">₦3,000 - ₦5,000</SelectItem>
                <SelectItem value="above-5000">Above ₦5,000</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium ml-auto"
              >
                <X className="h-4 w-4" /> Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2">All Courses</h2>
            <p className="text-gray-600">{isLoading ? "Loading courses…" : `${courses.length} course${courses.length === 1 ? "" : "s"}${hasFilters ? " match your filters" : " available"}`}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {!isLoading && allCourses.length === 0 && (
              <div className="col-span-full text-center py-16 bg-white rounded-xl border border-dashed">
                <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="font-semibold text-gray-800">No courses published yet</p>
                <p className="text-sm text-gray-500 mt-1 mb-5">Verified teachers are preparing their first courses. Check back soon, or book a live session today.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button className="bg-green-600 hover:bg-green-700" asChild><Link to="/find-teachers">Find a Teacher</Link></Button>
                  <Button variant="outline" asChild><Link to="/register?role=teacher">Teach on NaijaTeachers</Link></Button>
                </div>
              </div>
            )}
            {!isLoading && allCourses.length > 0 && courses.length === 0 && (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500 mb-3">No courses match your filters.</p>
                <Button variant="outline" size="sm" onClick={clearFilters}>Clear filters</Button>
              </div>
            )}
            {courses.map((course: any) => (
              <Card key={course.id} className="hover:shadow-lg transition-shadow overflow-hidden">
                <div className="relative aspect-video bg-gray-200">
                  <CourseCover src={course.thumbnail} title={course.title} subject={course.subject} className="w-full h-full" />
                  {course.preview && (
                    <div className="absolute top-2 right-2 z-10">
                      <Badge className="bg-white text-gray-900 hover:bg-white">
                        <Play className="h-3 w-3 mr-1" />
                        Preview
                      </Badge>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-colors flex items-center justify-center group">
                    <Button
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity bg-white text-gray-900 hover:bg-gray-100 shadow-md"
                      asChild
                    >
                      <Link to={`/course/${course.id}?preview=1`}>
                      <Play className="h-4 w-4 mr-2" />
                      Preview
                      </Link>
                    </Button>
                  </div>
                </div>

                <CardHeader>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      {course.subject}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {course.grade}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg line-clamp-2">{course.title}</CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    {course.teacher}
                    {course.teacherVerified && (
                      <Badge variant="outline" className="ml-1 text-[10px] px-1 py-0">
                        ✓ Verified
                      </Badge>
                    )}
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <span className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      {course.rating || "New"}
                    </span>
                    <span className="flex items-center gap-1" title="Enrolments">
                      <Users className="h-4 w-4" />
                      {course.enrollments}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {course.duration}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-sm text-gray-600 mb-4">
                    <BookOpen className="h-4 w-4" />
                    <span>{course.lessons} lessons</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-green-600">{course.price === 0 ? "Free" : `₦${course.price.toLocaleString()}`}</p>
                    </div>
                    <Button className="bg-green-600 hover:bg-green-700" asChild>
                      <Link to={`/course/${course.id}`}>View Course</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {allCourses.length > 0 && (
      <section className="bg-green-600 text-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Our Courses?</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-4" />
              <p className="text-3xl font-bold mb-2">{config ? `${config.courseSharePercent}%` : "—"}</p>
              <p className="opacity-90">Of every sale goes to the teacher</p>
            </div>
            <div className="text-center">
              <BookOpen className="h-12 w-12 mx-auto mb-4" />
              <p className="text-3xl font-bold mb-2">{allCourses.length}</p>
              <p className="opacity-90">Structured courses available</p>
            </div>
            <div className="text-center">
              <Users className="h-12 w-12 mx-auto mb-4" />
              <p className="text-3xl font-bold mb-2">{totalStudents}</p>
              <p className="opacity-90">Student enrolments</p>
            </div>
            <div className="text-center">
              <Star className="h-12 w-12 mx-auto mb-4 fill-white" />
              <p className="text-3xl font-bold mb-2">{avgRating ?? "New"}</p>
              <p className="opacity-90">Average course rating</p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Footer */}
      <footer className="border-t py-8 bg-white">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          <p>© 2026 NaijaTeachers · Powered by Streamdigitalhub</p>
        </div>
      </footer>
    </div>
  );
}
