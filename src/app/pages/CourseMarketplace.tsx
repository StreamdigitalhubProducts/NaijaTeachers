import { Link } from "react-router";
import { useState, useMemo } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { GraduationCap, Search, Star, BookOpen, Clock, Users, Play, TrendingUp, X } from "lucide-react";
import { useApi } from "../../hooks/useApi";

const DEFAULT_COURSES = [
  {
    id: 1,
    title: "Primary 5 & 6 Mathematics & Quantitative Reasoning",
    teacher: "Mrs. Blessing Okafor",
    teacherVerified: true,
    subject: "Mathematics",
    grade: "Primary (1-6)",
    rating: 4.9,
    enrollments: 312,
    duration: "14 hours",
    price: 3500,
    preview: true,
    thumbnail: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&auto=format&fit=crop&q=60",
    description: "Complete foundational mathematics covering fractions, decimals, percentages, word problems, and national common entrance preparation."
  },
  {
    id: 2,
    title: "Primary Phonics, Grammar & Creative Writing Mastery",
    teacher: "Ms. Folashade Adeleke",
    teacherVerified: true,
    subject: "English",
    grade: "Primary (1-6)",
    rating: 4.8,
    enrollments: 245,
    duration: "10 hours",
    price: 3000,
    preview: true,
    thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=60",
    description: "Build strong reading fluency, correct spelling patterns, vocabulary expansion, and essay composition skills."
  },
  {
    id: 3,
    title: "JSS 2 Mathematics Complete Curriculum",
    teacher: "Mr. Ade Olawale",
    teacherVerified: true,
    subject: "Mathematics",
    grade: "JSS (1-3)",
    rating: 4.8,
    enrollments: 420,
    duration: "18 hours",
    price: 4500,
    preview: true,
    thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=60",
    description: "Master algebraic expressions, geometry, statistics, and linear equations aligned with the NERDC curriculum."
  },
  {
    id: 4,
    title: "SS1 Physics: Mechanics and Thermal Energy",
    teacher: "Mr. Ade Olawale",
    teacherVerified: true,
    subject: "Physics",
    grade: "SS (1-3)",
    rating: 4.9,
    enrollments: 285,
    duration: "16 hours",
    price: 5000,
    preview: true,
    thumbnail: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&auto=format&fit=crop&q=60",
    description: "Step-by-step physics calculations, vector analysis, equations of motion, and laboratory experiment demonstrations."
  },
  {
    id: 5,
    title: "WAEC & JAMB Chemistry: Organic and Physical Chemistry",
    teacher: "Dr. Chidi Nwosu",
    teacherVerified: true,
    subject: "Chemistry",
    grade: "SS (1-3)",
    rating: 4.9,
    enrollments: 510,
    duration: "22 hours",
    price: 5500,
    preview: true,
    thumbnail: "https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=600&auto=format&fit=crop&q=60",
    description: "Intensive exam-focused breakdown of stoichiometry, organic functional groups, rate of reactions, and 10 years of past questions."
  },
  {
    id: 6,
    title: "Senior Secondary Biology: Genetics & Ecology",
    teacher: "Dr. Chidi Nwosu",
    teacherVerified: true,
    subject: "Biology",
    grade: "SS (1-3)",
    rating: 4.7,
    enrollments: 190,
    duration: "12 hours",
    price: 4000,
    preview: false,
    thumbnail: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=600&auto=format&fit=crop&q=60",
    description: "Illustrated guide to cell division, Mendelian genetics, heredity, ecology systems, and practical exam tips."
  }
];

export default function CourseMarketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [subject, setSubject] = useState("all");
  const [grade, setGrade] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  
  const { data: marketplaceData, isLoading } = useApi<any>('/courses');
  const allCourses = (marketplaceData?.courses && marketplaceData.courses.length > 0) ? marketplaceData.courses : DEFAULT_COURSES;

  const courses = useMemo(() => {
    return allCourses.filter((c: any) => {
      if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase()) && !c.subject.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (subject !== "all" && c.subject.toLowerCase() !== subject.toLowerCase()) return false;
      if (grade !== "all") {
        if (grade === "primary" && !c.grade.toLowerCase().includes("primary")) return false;
        if (grade === "jss" && !c.grade.toLowerCase().includes("jss")) return false;
        if (grade === "ss" && !c.grade.toLowerCase().includes("ss")) return false;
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
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-green-600" />
              <span className="font-bold text-lg">NaijaTeachers</span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link to="/courses" className="text-sm font-semibold text-green-600">
                Courses
              </Link>
              <Link to="/find-teachers" className="text-sm hover:text-green-600">
                Find Teachers
              </Link>
            </nav>

            <div className="flex gap-3">
              <Button variant="outline" size="sm" asChild>
                <Link to="/login">Login</Link>
              </Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700" asChild>
                <Link to="/register">Register</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Course Marketplace</h1>
            <p className="text-xl mb-8 opacity-90">
              Browse structured, self-paced video courses from verified Nigerian teachers
            </p>

            <div className="bg-white rounded-lg p-2 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search for courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-0"
                />
              </div>
              <Button className="bg-green-600 hover:bg-green-700">Search</Button>
            </div>

            <div className="flex items-center justify-center gap-8 mt-8 text-sm">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                <span>30+ Courses</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                <span>1000+ Students</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span>4.7 Avg Rating</span>
              </div>
            </div>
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
                <SelectItem value="mathematics">Mathematics</SelectItem>
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="physics">Physics</SelectItem>
                <SelectItem value="chemistry">Chemistry</SelectItem>
                <SelectItem value="biology">Biology</SelectItem>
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
            <p className="text-gray-600">{courses.length} courses available</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course.id} className="hover:shadow-lg transition-shadow overflow-hidden">
                <div className="relative aspect-video bg-gray-200">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                  {course.preview && (
                    <div className="absolute top-2 right-2">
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
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Preview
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
                      {course.rating}
                    </span>
                    <span className="flex items-center gap-1">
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
                      <p className="text-2xl font-bold text-green-600">₦{course.price.toLocaleString()}</p>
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
      <section className="bg-green-600 text-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Our Courses?</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-4" />
              <p className="text-3xl font-bold mb-2">70%</p>
              <p className="opacity-90">Teachers earn from every enrollment</p>
            </div>
            <div className="text-center">
              <BookOpen className="h-12 w-12 mx-auto mb-4" />
              <p className="text-3xl font-bold mb-2">30+</p>
              <p className="opacity-90">Structured courses available</p>
            </div>
            <div className="text-center">
              <Users className="h-12 w-12 mx-auto mb-4" />
              <p className="text-3xl font-bold mb-2">1000+</p>
              <p className="opacity-90">Active students learning</p>
            </div>
            <div className="text-center">
              <Star className="h-12 w-12 mx-auto mb-4 fill-white" />
              <p className="text-3xl font-bold mb-2">4.7</p>
              <p className="opacity-90">Average course rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 bg-white">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          <p>© 2026 NaijaTeachers · Powered by Streamdigitalhub</p>
        </div>
      </footer>
    </div>
  );
}
