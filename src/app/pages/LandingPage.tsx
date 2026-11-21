import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  GraduationCap, Users, BookOpen, Video, Shield, Star,
  Search, CheckCircle, ArrowRight, Play,
  Clock, UserCheck, ChevronDown, Eye, Lock, MessageSquareWarning,
} from "lucide-react";
import { useLanguage, LANGUAGES, type LangCode } from "../context/LanguageContext";
import { useApi } from "../../hooks/useApi";
import Navbar from "../components/Navbar";
import CourseCover from "../components/CourseCover";
import { usePlatformConfig } from "../../lib/platform";

type Stats = { verifiedTeachers: number; publishedCourses: number; completedSessions: number; learners: number; states: number; averageRating: number | null; reviews: number };

// ── Language Switcher ─────────────────────────────────────────────────────────

function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const current = LANGUAGES.find(l => l.code === lang)!;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
      >
        <span className="text-base leading-none">{current.flag}</span>
        <span className="hidden sm:inline">{current.nativeName}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
          {LANGUAGES.map(l => (
            <button
              key={l.code}
              onClick={() => { setLang(l.code as LangCode); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors text-left
                ${l.code === lang ? "bg-green-50 text-green-700 font-semibold" : "text-gray-700"}`}
            >
              <span className="text-base">{l.flag}</span>
              <div>
                <p className="font-medium leading-tight">{l.nativeName}</p>
                {l.nativeName !== l.label && (
                  <p className="text-xs text-gray-400 leading-tight">{l.label}</p>
                )}
              </div>
              {l.code === lang && <CheckCircle className="h-3.5 w-3.5 text-green-600 ml-auto" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function LandingPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const config = usePlatformConfig();
  const { data: coursesData, isLoading } = useApi<{ courses: any[] }>('/courses/featured');
  const { data: stats } = useApi<Stats>('/stats');
  const featuredCourses = coursesData?.courses || [];
  const escrowHours = config?.escrowHoldHours ?? 24;

  // Only real, non-zero numbers are shown; a brand-new platform shows none rather than invented ones
  const statItems = stats ? [
    { value: stats.verifiedTeachers, label: "Verified teachers" },
    { value: stats.publishedCourses, label: "Published courses" },
    { value: stats.completedSessions, label: "Live lessons completed" },
    { value: stats.learners, label: "Learners" },
    { value: stats.states, label: stats.states === 1 ? "State" : "States" },
  ].filter(s => s.value > 0) : [];

  return (
    <div className="min-h-screen bg-white">

      {/* ── Navbar ── */}
      <Navbar />

      {/* ── Hero ── */}
      <section className="py-20 bg-gradient-to-b from-green-50 via-green-50/30 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto mb-14">
            <Badge className="mb-4 bg-green-100 text-green-800 border-0 text-xs font-semibold px-3 py-1">
              {t("hero.badge")}
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-5 leading-tight tracking-tight">
              {t("hero.heading1")}<br />
              <span className="text-green-600">{t("hero.heading2")}</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {t("hero.subtext")}
            </p>
          </div>

          {/* Three audience cards */}
          <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {/* Teachers */}
            <div className="bg-green-600 rounded-2xl p-6 text-white flex flex-col shadow-lg shadow-green-200">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                <UserCheck className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">{t("hero.teacher.title")}</h3>
              <p className="text-green-100 text-sm mb-6 flex-1 leading-relaxed">
                {t("hero.teacher.body")}
              </p>
              <Button className="bg-white text-green-700 hover:bg-green-50 w-full font-semibold" asChild>
                <Link to="/register?role=teacher">{t("hero.teacher.cta")} <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
              </Button>
            </div>

            {/* Parents */}
            <div className="bg-white border-2 border-green-200 rounded-2xl p-6 flex flex-col shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">{t("hero.parent.title")}</h3>
              <p className="text-gray-600 text-sm mb-6 flex-1 leading-relaxed">
                {t("hero.parent.body")}
              </p>
              <Button className="bg-green-600 hover:bg-green-700 w-full font-semibold" asChild>
                <Link to="/register?role=parent">{t("hero.parent.cta")} <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
              </Button>
            </div>

            {/* Students */}
            <div className="bg-white border-2 border-blue-200 rounded-2xl p-6 flex flex-col shadow-sm">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <BookOpen className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">{t("hero.student.title")}</h3>
              <p className="text-gray-600 text-sm mb-6 flex-1 leading-relaxed">
                {t("hero.student.body")}
              </p>
              <Button variant="outline" className="w-full font-semibold border-blue-300 text-blue-700 hover:bg-blue-50" asChild>
                <Link to="/courses">{t("hero.student.cta")} <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Problem / Solution ── */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-green-900/50 text-green-300 border-green-800/60 text-xs px-3 py-1 font-semibold">
              {t("section.problem.badge")}
            </Badge>
            <h2 className="text-4xl font-bold mb-4 leading-tight">{t("section.problem.heading")}</h2>
            <p className="text-gray-400 text-lg max-w-3xl mx-auto leading-relaxed">
              {t("section.problem.sub")}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                icon: <Eye className="h-5 w-5 text-green-400" />,
                title: "Watch any live lesson",
                body: "Parents can join their child's live lesson as a silent observer. You see and hear everything; the lesson carries on undisturbed.",
              },
              {
                icon: <Lock className="h-5 w-5 text-green-400" />,
                title: `Paid only after the lesson`,
                body: `Your payment for a live lesson is held for ${escrowHours} hours after it ends. Raise a dispute in that window and our team reviews it before the teacher is paid.`,
              },
              {
                icon: <MessageSquareWarning className="h-5 w-5 text-green-400" />,
                title: "You stay in control",
                body: "You create your child's account, book and pay for every lesson, and can cancel before it starts for a full refund.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-xl p-6 border border-green-600/25 bg-green-600/10">
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mb-4">{item.icon}</div>
                <h4 className="font-semibold mb-2 text-white">{item.title}</h4>
                <p className="text-gray-400 text-sm leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
            <Button size="lg" className="bg-green-600 hover:bg-green-700 font-semibold" asChild>
              <Link to="/register?role=parent">{t("section.cta.parent")}</Link>
            </Button>
            <Button size="lg" className="bg-green-600/15 hover:bg-green-600/25 text-green-300 border border-green-500/50 font-semibold" asChild>
              <Link to="/find-teachers">{t("nav.findTeachers")}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Explore Courses ── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <Badge className="mb-3 bg-blue-100 text-blue-800 border-0 text-xs font-semibold px-3 py-1">
                {t("section.courses.badge")}
              </Badge>
              <h2 className="text-3xl font-bold text-gray-900">{t("section.courses.heading")}</h2>
              <p className="text-gray-500 mt-1 text-sm">{t("section.courses.sub")}</p>
            </div>
            {featuredCourses.length > 0 && (
              <Button variant="outline" className="hidden md:flex shrink-0" asChild>
                <Link to="/courses">View All <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
              </Button>
            )}
          </div>

          {featuredCourses.length > 0 && (
            <button
              type="button"
              onClick={() => navigate("/courses")}
              className="flex items-center gap-3 mb-8 max-w-lg w-full pl-3 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-400 hover:border-green-300 transition-colors text-left"
            >
              <Search className="h-4 w-4" />
              Search by subject, class or topic…
            </button>
          )}

          {isLoading ? (
            <div className="py-10 text-center text-gray-500">Loading courses…</div>
          ) : featuredCourses.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-gray-200 py-14 px-6 text-center max-w-2xl mx-auto">
              <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-1">The first courses are on their way</h3>
              <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">
                Courses appear here once a verified teacher publishes one and our team has reviewed it. In the meantime you can book a live lesson.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button className="bg-green-600 hover:bg-green-700" asChild><Link to="/find-teachers">Find a Teacher</Link></Button>
                <Button variant="outline" asChild><Link to="/register?role=teacher">Teach and publish a course</Link></Button>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredCourses.map((course: any) => (
                <Link key={course.id} to={`/course/${course.id}`} className="group block">
                  <div className="rounded-xl border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 h-full flex flex-col">
                    <div className="relative h-36 bg-gray-100 overflow-hidden">
                      <CourseCover src={course.thumbnail} title={course.title} subject={course.subject} className="w-full h-full group-hover:scale-105 transition-transform duration-300" />
                      {course.preview && (
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow">
                            <Play className="h-5 w-5 text-green-700 ml-0.5" />
                          </div>
                        </div>
                      )}
                      {course.thumbnail && <Badge className="absolute top-2 left-2 bg-white text-gray-700 text-[10px] border-0 shadow-sm">{course.subject}</Badge>}
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <p className="text-xs text-gray-400 mb-1 font-medium">{course.grade}</p>
                      <h4 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2 leading-snug">{course.title}</h4>
                      <p className="text-xs text-gray-500 mb-2">{course.teacher}</p>
                      <div className="flex items-center gap-1 mb-3 text-xs text-gray-400">
                        <Star className={`h-3 w-3 ${course.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                        <span className="font-semibold text-gray-700">{course.rating || "New"}</span>
                        {course.enrollments > 0 && <span>· {course.enrollments} enrolled</span>}
                        <span className="text-gray-200 mx-1">·</span>
                        <Clock className="h-3 w-3" />
                        <span>{course.lessons} lessons</span>
                      </div>
                      <span className="mt-auto text-sm font-bold text-green-700">{course.price > 0 ? `₦${course.price.toLocaleString()}` : "Free"}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {featuredCourses.length > 0 && (
            <div className="text-center mt-8 md:hidden">
              <Button variant="outline" asChild>
                <Link to="/courses">View All Courses <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ── Two Ways to Learn ── */}
      <section className="py-16 bg-green-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-3">Two Ways to Learn</h2>
          <p className="text-center text-gray-600 mb-10 max-w-2xl mx-auto">
            Choose the format that fits your child — or use both together.
          </p>
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="border-2 border-green-200 shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 bg-green-600 rounded-lg flex items-center justify-center mb-4">
                  <Video className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-2xl">Live Lessons</CardTitle>
                <CardDescription className="text-base">One teacher, one student, at a time you book.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2 text-sm">
                  {["Browse verified teachers by subject and class", "Pick a time slot and pay securely with Paystack", "Meet in a private video classroom with screen sharing", "Parents can watch the lesson live as silent observers", "Best for: exam preparation and targeted 1-on-1 help"].map(item => (
                    <li key={item} className="flex items-start gap-2"><span className="text-green-600 mt-0.5 flex-shrink-0">✓</span><span>{item}</span></li>
                  ))}
                </ul>
                {config && (
                  <div className="pt-4 border-t">
                    <p className="text-sm font-semibold text-gray-700">Teacher earns {config.sessionSharePercent}% · Platform {100 - config.sessionSharePercent}%</p>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="border-2 border-blue-200 shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-2xl">Self-Paced Courses</CardTitle>
                <CardDescription className="text-base">Video lessons your child can watch any time.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2 text-sm">
                  {[
                    "Video courses from verified teachers, reviewed by our team before publishing",
                    "Pay once and rewatch lessons as often as needed",
                    "Download notes and worksheets where the teacher provides them",
                    "Earn a certificate, verifiable online, when every lesson is complete",
                    config ? `Refund within ${config.courseRefundDays} days if less than ${config.courseRefundMaxProgress}% has been completed` : "Refundable shortly after purchase if barely started",
                  ].map(item => (
                    <li key={item} className="flex items-start gap-2"><span className="text-blue-600 mt-0.5 flex-shrink-0">✓</span><span>{item}</span></li>
                  ))}
                </ul>
                {config && (
                  <div className="pt-4 border-t">
                    <p className="text-sm font-semibold text-gray-700">Teacher earns {config.courseSharePercent}% · Platform {100 - config.courseSharePercent}%</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Trust & Verification ── */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-10">
            <Shield className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-3">How We Keep Lessons Safe and Fair</h2>
            <p className="text-gray-600 text-lg">Checks on every teacher, and protection on every lesson payment.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              { title: "Document Review", body: "Teachers upload their government ID, teaching licence, degree certificate and CV. Our team reviews them before a teacher can take a booking or publish a course." },
              { title: "Escrow Payments (Paystack)", body: `Lesson fees are held for ${escrowHours} hours after each lesson. If something goes wrong, you can raise a dispute before the teacher is paid.` },
              { title: "Reviews From Real Lessons", body: "Only parents who have completed a lesson with a teacher can review them — one review per lesson." },
              { title: "Dispute Resolution", body: "Our team reviews every dispute and decides whether to refund you or release payment to the teacher. Accounts that break our rules can be suspended." },
            ].map(item => (
              <Card key={item.title} className="border border-gray-100 shadow-sm">
                <CardHeader className="pb-2"><CardTitle className="text-base">{item.title}</CardTitle></CardHeader>
                <CardContent><p className="text-sm text-gray-600">{item.body}</p></CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-20 bg-green-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">{t("section.cta.heading")}</h2>
          <p className="text-green-100 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            {t("section.cta.sub")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-green-700 hover:bg-green-50 font-semibold shadow-lg" asChild>
              <Link to="/register?role=parent">{t("section.cta.parent")}</Link>
            </Button>
            <Button size="lg" className="bg-white/25 hover:bg-white/35 text-white border border-white/60 font-semibold" asChild>
              <Link to="/register?role=teacher">{t("section.cta.teacher")}</Link>
            </Button>
            <Button size="lg" className="bg-transparent hover:bg-white/15 text-white border-2 border-white/70 font-semibold" asChild>
              <Link to="/courses">{t("section.cta.explore")}</Link>
            </Button>
          </div>

          {statItems.length > 0 && (
            <div className={`mt-16 grid grid-cols-2 ${statItems.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3"} gap-6 max-w-4xl mx-auto text-center border-t border-green-500 pt-12`}>
              {statItems.map(stat => (
                <div key={stat.label}>
                  <div className="text-3xl font-bold mb-1">{stat.value.toLocaleString()}</div>
                  <div className="text-green-200 text-xs leading-relaxed">{stat.label}</div>
                </div>
              ))}
              {stats?.averageRating && stats.reviews > 0 && (
                <div>
                  <div className="text-3xl font-bold mb-1 flex items-center justify-center gap-1">{stats.averageRating}<Star className="h-5 w-5 fill-yellow-300 text-yellow-300" /></div>
                  <div className="text-green-200 text-xs leading-relaxed">Average from {stats.reviews.toLocaleString()} review{stats.reviews === 1 ? "" : "s"}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="h-6 w-6 text-green-600" />
                <span className="text-lg font-bold">NaijaTeachers</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                Live lessons and video courses from document-verified Nigerian teachers, with parents in the loop.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-gray-900">{t("footer.forTeachers")}</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/register?role=teacher" className="hover:text-green-600 transition-colors">Sign Up as Teacher</Link></li>
                <li><Link to="/create-course" className="hover:text-green-600 transition-colors">Create a Course</Link></li>
                <li><Link to="/help" className="hover:text-green-600 transition-colors">Teacher FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-gray-900">{t("footer.forParents")}</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/find-teachers" className="hover:text-green-600 transition-colors">Find Teachers</Link></li>
                <li><Link to="/courses" className="hover:text-green-600 transition-colors">Browse Courses</Link></li>
                <li><Link to="/register?role=parent" className="hover:text-green-600 transition-colors">Enrol Your Child</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-gray-900">{t("footer.company")}</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/about" className="hover:text-green-600 transition-colors">About Us</Link></li>
                <li><Link to="/help" className="hover:text-green-600 transition-colors">Help Center</Link></li>
                <li><Link to="/privacy" className="hover:text-green-600 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-green-600 transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">© {new Date().getFullYear()} NaijaTeachers · Powered by Streamdigitalhub</p>
            <LanguageSwitcher />
          </div>
        </div>
      </footer>
    </div>
  );
}
