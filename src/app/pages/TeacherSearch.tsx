import { useState, useMemo } from "react";
import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { MapPin, Star, Video, CheckCircle, Search, SlidersHorizontal, X, ShieldCheck } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import Navbar from "../components/Navbar";
import { useReference } from "../../lib/platform";

const same = (a?: string | null, b?: string | null) => (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i <= Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
        />
      ))}
    </span>
  );
}

export default function TeacherSearch() {
  const { data: searchData, isLoading } = useApi<any>('/teachers');
  const ALL_TEACHERS: any[] = searchData?.teachers || [];

  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("all");
  const [grade, setGrade] = useState("all");
  const [location, setLocation] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [minRating, setMinRating] = useState("all");
  const reference = useReference();
  // Offer only options some listed teacher actually matches, in the reference order
  const subjectOptions = (reference?.subjects ?? []).filter(s => ALL_TEACHERS.some((t: any) => t.subjects.some((x: string) => same(x, s))));
  const gradeOptions = (reference?.grades ?? []).filter(g => ALL_TEACHERS.some((t: any) => t.grades.includes(g)));
  const stateOptions = (reference?.states ?? []).filter(st => ALL_TEACHERS.some((t: any) => same(t.location, st)));

  const filtered = useMemo(() => {
    return ALL_TEACHERS.filter((t: any) => {
      if (query && !t.name.toLowerCase().includes(query.toLowerCase()) && !t.subjects.some((s: string) => s.toLowerCase().includes(query.toLowerCase()))) return false;
      if (subject !== "all" && !t.subjects.some((s: string) => same(s, subject))) return false;
      if (grade !== "all" && !t.grades.includes(grade)) return false;
      if (location !== "all" && !same(t.location, location)) return false;
      if (priceRange === "under-3500" && t.hourlyRate >= 3500) return false;
      if (priceRange === "3500-5000" && (t.hourlyRate < 3500 || t.hourlyRate > 5000)) return false;
      if (priceRange === "above-5000" && t.hourlyRate <= 5000) return false;
      if (minRating !== "all" && (!t.reviews || t.rating < parseFloat(minRating))) return false;
      return true;
    });
  }, [ALL_TEACHERS, query, subject, grade, location, priceRange, minRating]);

  const hasFilters = subject !== "all" || grade !== "all" || location !== "all" || priceRange !== "all" || minRating !== "all" || query;

  function clearFilters() {
    setQuery("");
    setSubject("all");
    setGrade("all");
    setLocation("all");
    setPriceRange("all");
    setMinRating("all");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero search */}
      <section className="bg-gradient-to-r from-green-700 to-green-600 text-white py-14">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-3">Find Qualified Teachers</h1>
            <p className="text-lg mb-8 opacity-90">Book live 1-on-1 video sessions with verified Nigerian teachers</p>
            <div className="bg-white rounded-xl p-2 shadow-lg">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search teacher name or subject..."
                  className="pl-10 border-0 bg-transparent focus-visible:ring-0 text-gray-900"
                />
              </div>
            </div>
            <p className="flex items-center justify-center gap-1.5 text-sm mt-4 opacity-90">
              <ShieldCheck className="h-4 w-4" />Every teacher listed here has had their ID and credentials reviewed by our team
            </p>
          </div>
        </div>
      </section>

      {/* Filters bar */}
      <section className="bg-white border-b py-4 sticky top-[69px] z-10 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-sm font-medium text-gray-600 flex-shrink-0">
              <SlidersHorizontal className="h-4 w-4" />Filters
            </span>

            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger className="w-[160px] h-9 text-sm">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjectOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger className="w-[140px] h-9 text-sm">
                <SelectValue placeholder="Class" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {gradeOptions.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="w-[140px] h-9 text-sm">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                {stateOptions.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger className="w-[160px] h-9 text-sm">
                <SelectValue placeholder="Price Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prices</SelectItem>
                <SelectItem value="under-3500">Under ₦3,500</SelectItem>
                <SelectItem value="3500-5000">₦3,500 – ₦5,000</SelectItem>
                <SelectItem value="above-5000">Above ₦5,000</SelectItem>
              </SelectContent>
            </Select>

            <Select value={minRating} onValueChange={setMinRating}>
              <SelectTrigger className="w-[140px] h-9 text-sm">
                <SelectValue placeholder="Min Rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Rating</SelectItem>
                <SelectItem value="4.5">4.5+ Stars</SelectItem>
                <SelectItem value="4.7">4.7+ Stars</SelectItem>
                <SelectItem value="4.9">4.9+ Stars</SelectItem>
              </SelectContent>
            </Select>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 ml-auto"
              >
                <X className="h-3.5 w-3.5" />Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isLoading ? "Loading teachers…" : filtered.length === 0 ? "No teachers found" : `${filtered.length} teacher${filtered.length === 1 ? "" : "s"} found`}
              </h2>
              {hasFilters && filtered.length > 0 && (
                <p className="text-sm text-gray-500 mt-0.5">Showing filtered results from {ALL_TEACHERS.length} total</p>
              )}
            </div>
          </div>

          {isLoading ? null : ALL_TEACHERS.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="h-7 w-7 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">No verified teachers yet</h3>
              <p className="text-gray-500 mb-5 max-w-md mx-auto">Teachers appear here once our team has reviewed their ID and teaching credentials. Are you a teacher?</p>
              <Button className="bg-green-600 hover:bg-green-700" asChild><Link to="/register?role=teacher">Apply to Teach</Link></Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-7 w-7 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No teachers match your filters</h3>
              <p className="text-gray-500 mb-4">Try adjusting your search criteria or clearing the filters.</p>
              <Button variant="outline" onClick={clearFilters}>Clear all filters</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((teacher: any) => (
                <Card key={teacher.id} className="hover:shadow-md transition-shadow duration-200 border border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex gap-5">
                      <div className="flex-shrink-0">
                        {teacher.avatarUrl ? (
                          <img src={teacher.avatarUrl} alt={teacher.name} className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover" />
                        ) : (
                          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center text-white text-xl font-bold">
                            {teacher.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                          <div>
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <h3 className="text-lg font-bold text-gray-900">{teacher.name}</h3>
                              {teacher.verified && (
                                <Badge className="bg-green-600 text-xs">
                                  <CheckCircle className="h-3 w-3 mr-1" />Verified
                                </Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                              {teacher.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{teacher.location}</span>}
                              <span className="flex items-center gap-1.5">
                                <StarDisplay rating={teacher.rating} />
                                <span className="font-medium text-gray-800">{teacher.reviews ? teacher.rating : "New"}</span>
                                {teacher.reviews > 0 && <span className="text-gray-500">({teacher.reviews})</span>}
                              </span>
                              <span className="flex items-center gap-1"><Video className="h-3.5 w-3.5" />{teacher.sessionsCompleted} sessions</span>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-2xl font-bold text-green-600">₦{teacher.hourlyRate.toLocaleString()}</p>
                            <p className="text-xs text-gray-500">per hour</p>
                          </div>
                        </div>

                        {teacher.bio && <p className="text-sm text-gray-600 mb-3 line-clamp-2">{teacher.bio}</p>}

                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {teacher.subjects.map((s: string) => (
                            <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                          ))}
                          {teacher.grades.map((g: string) => (
                            <Badge key={g} variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">{g}</Badge>
                          ))}
                        </div>

                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <Badge className="bg-green-50 text-green-700 border border-green-200 hover:bg-green-50 text-xs font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 inline-block" />
                            {teacher.availability}
                          </Badge>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <Link to={`/teacher/${teacher.id}`}>View Profile</Link>
                            </Button>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700" asChild>
                              <Link to={`/teacher/${teacher.id}?book=1`}>Book Session</Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
