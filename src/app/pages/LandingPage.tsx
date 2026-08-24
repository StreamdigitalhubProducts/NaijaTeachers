import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  GraduationCap, Users, BookOpen, Video, Shield, Star,
  Search, AlertTriangle, CheckCircle, ArrowRight, Play,
  Clock, UserCheck, ChevronDown,
} from "lucide-react";
import { useLanguage, LANGUAGES, type LangCode } from "../context/LanguageContext";
import { useApi } from "../../hooks/useApi";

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
  const { data: coursesData, isLoading } = useApi<{ courses: any[] }>('/courses/featured');
  const featuredCourses = coursesData?.courses || [];

  return (
    <div className="min-h-screen bg-white">

      {/* ── Navbar ── */}
      <header className="border-b sticky top-0 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <GraduationCap className="h-7 w-7 text-green-600" />
            <span className="text-xl font-bold text-green-700">NaijaTeachers</span>
          </div>

          <nav className="hidden md:flex items-center gap-5">
            <Link to="/courses" className="text-sm hover:text-green-600 transition-colors font-medium">{t("nav.courses")}</Link>
            <Link to="/find-teachers" className="text-sm hover:text-green-600 transition-colors font-medium">{t("nav.findTeachers")}</Link>
            <Link to="/about" className="text-sm hover:text-green-600 transition-colors font-medium">{t("nav.about")}</Link>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button variant="outline" size="sm" asChild>
              <Link to="/login">{t("nav.login")}</Link>
            </Button>
            <Button size="sm" className="bg-green-600 hover:bg-green-700" asChild>
              <Link to="/register">{t("nav.getStarted")}</Link>
            </Button>
          </div>
        </div>
      </header>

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
            <Badge className="mb-4 bg-red-900/50 text-red-300 border-red-800/60 text-xs px-3 py-1 font-semibold">
              {t("section.problem.badge")}
            </Badge>
            <h2 className="text-4xl font-bold mb-4 leading-tight">{t("section.problem.heading")}</h2>
            <p className="text-gray-400 text-lg max-w-3xl mx-auto leading-relaxed">
              {t("section.problem.sub")}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-12">
            {[
              {
                icon: <AlertTriangle className="h-5 w-5 text-red-400" />,
                bg: "bg-red-900/20 border-red-800/40",
                title: "No Supervision",
                body: "Once the session starts, parents are locked out. No visibility into what actually happens inside the tutoring room.",
              },
              {
                icon: <AlertTriangle className="h-5 w-5 text-orange-400" />,
                bg: "bg-orange-900/20 border-orange-800/40",
                title: "No Accountability",
                body: "Most platforms release payment immediately after a session. If quality was poor, you have no recourse and no refund window.",
              },
              {
                icon: <AlertTriangle className="h-5 w-5 text-yellow-400" />,
                bg: "bg-yellow-900/20 border-yellow-800/40",
                title: "No Progress Tracking",
                body: "Parents discover poor tutor performance at exam time — weeks too late. No lesson logs, no progress visibility, no early warning.",
              },
            ].map((item) => (
              <div key={item.title} className={`rounded-xl p-5 border ${item.bg}`}>
                <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center mb-3">{item.icon}</div>
                <h4 className="font-semibold mb-2 text-white">{item.title}</h4>
                <p className="text-gray-400 text-sm leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>

          {/* Solution */}
          <div className="bg-green-600/10 border border-green-600/25 rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <CheckCircle className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-green-400">NaijaTeachers Solves This — Uniquely</h3>
            </div>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {[
                {
                  title: "Real-Time Parent Supervision",
                  body: "The only platform where a parent can join a live tutoring session as a silent observer — without disrupting the lesson. Always in the room.",
                },
                {
                  title: "Guarantor Accountability Model",
                  body: "Parents are not just payers — they are guarantors. You create your child's account, approve sessions, and receive post-session reports.",
                },
                {
                  title: "24-Hour Escrow Protection",
                  body: "Payment is held for 24 hours after each session. If quality standards aren't met, you have a dispute window before the teacher is paid.",
                },
              ].map((item) => (
                <div key={item.title}>
                  <h4 className="font-semibold text-white mb-2 text-sm">{item.title}</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button size="lg" className="bg-green-600 hover:bg-green-700 font-semibold" asChild>
                <Link to="/register?role=parent">{t("section.cta.parent")}</Link>
              </Button>
              <Button size="lg" className="bg-green-600/15 hover:bg-green-600/25 text-green-300 border border-green-500/50 font-semibold" asChild>
                <Link to="/find-teachers">{t("nav.findTeachers")}</Link>
              </Button>
            </div>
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
            <Button variant="outline" className="hidden md:flex shrink-0" asChild>
              <Link to="/courses">View All <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
            </Button>
          </div>

          {/* Search bar */}
          <div className="flex gap-3 mb-8 max-w-lg">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by subject, grade or topic…"
                readOnly
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none cursor-pointer"
                onClick={() => { window.location.href = "/courses"; }}
              />
            </div>
            <Button className="bg-green-600 hover:bg-green-700" asChild>
              <Link to="/courses"><Search className="h-4 w-4" /></Link>
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {isLoading ? (
              <div className="col-span-full py-10 text-center text-gray-500">Loading courses...</div>
            ) : featuredCourses.length === 0 ? (
              <div className="col-span-full py-10 text-center text-gray-500">No featured courses available.</div>
            ) : (
              featuredCourses.map((course: any) => (
                <Link key={course.id} to={`/course/${course.id}`} className="group block">
                <div className="rounded-xl border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                  <div className="relative h-36 bg-gray-100 overflow-hidden">
                    <img
                      src={course.img}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow">
                        <Play className="h-5 w-5 text-green-700 ml-0.5" />
                      </div>
                    </div>
                    <Badge className="absolute top-2 left-2 bg-white text-gray-700 text-[10px] border-0 shadow-sm">{course.subject}</Badge>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-gray-400 mb-1 font-medium">{course.grade}</p>
                    <h4 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2 leading-snug">{course.title}</h4>
                    <p className="text-xs text-gray-500 mb-2">{course.teacher}</p>
                    <div className="flex items-center gap-1 mb-3">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs font-semibold">{course.rating}</span>
                      <span className="text-xs text-gray-400">({course.enrollments})</span>
                      <span className="text-gray-200 mx-1">·</span>
                      <Clock className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-400">{course.lessons} lessons</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-green-700">₦{course.price.toLocaleString()}</span>
                      <Badge variant="outline" className="text-[10px] border-green-200 text-green-700 px-1.5">Verified</Badge>
                    </div>
                  </div>
                </div>
              </Link>
              ))
            )}
          </div>

          <div className="text-center mt-8 md:hidden">
            <Button variant="outline" asChild>
              <Link to="/courses">View All Courses <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Two Ways to Learn ── */}
      <section className="py-16 bg-green-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-3">Two Ways to Learn</h2>
          <p className="text-center text-gray-600 mb-10 max-w-2xl mx-auto">
            Choose the format that fits your child's learning style — or use both together for maximum impact.
          </p>
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="border-2 border-green-200 shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 bg-green-600 rounded-lg flex items-center justify-center mb-4">
                  <Video className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-2xl">Live Tutoring</CardTitle>
                <CardDescription className="text-base">One teacher. One student. Scheduled sessions.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2 text-sm">
                  {["Browse verified teachers by subject & grade", "Pick a time slot and pay securely via Paystack", "Join live HD video session with shared whiteboard", "Parent can supervise the session in real-time", "Best for: exam prep, targeted help, 1-on-1 coaching"].map(item => (
                    <li key={item} className="flex items-start gap-2"><span className="text-green-600 mt-0.5 flex-shrink-0">✓</span><span>{item}</span></li>
                  ))}
                </ul>
                <div className="pt-4 border-t">
                  <p className="text-sm font-semibold text-gray-700">Teacher earns 80% · Platform 20%</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-2 border-blue-200 shadow-sm">
              <CardHeader>
                <div className="h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-2xl">Self-Paced Courses</CardTitle>
                <CardDescription className="text-base">One teacher. Unlimited students. On demand.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2 text-sm">
                  {["Browse hundreds of NERDC-aligned video courses", "Pay once, watch as many times as needed", "Download PDF notes & worksheets per module", "Earn a verifiable certificate on completion", "Best for: structured learning, full syllabus coverage"].map(item => (
                    <li key={item} className="flex items-start gap-2"><span className="text-blue-600 mt-0.5 flex-shrink-0">✓</span><span>{item}</span></li>
                  ))}
                </ul>
                <div className="pt-4 border-t">
                  <p className="text-sm font-semibold text-gray-700">Teacher earns 70% · Platform 30%</p>
                </div>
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
            <h2 className="text-3xl font-bold mb-3">Every Teacher is Verified. Every Payment is Secure.</h2>
            <p className="text-gray-600 text-lg">We don't just list teachers — we check, verify, and monitor them.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              { title: "Credential Verification", body: "Teachers submit academic certificates and government ID. Admin reviews before they can accept a single booking or publish any course." },
              { title: "Escrow Payments (Paystack)", body: "Session fees are held for 24 hours after each lesson. If something goes wrong, you have a dispute window before the teacher is paid." },
              { title: "Ratings & Reviews", body: "After every session, parents can rate and review the teacher. Ratings are public, verified, and tied to real transactions — not fake reviews." },
              { title: "Admin Dispute Resolution", body: "Our admin team handles all disputes directly. Sessions can be reviewed, teachers can be suspended, and refunds are processed within 48 hours." },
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
            {/* Primary CTA — solid white, high contrast */}
            <Button size="lg" className="bg-white text-green-700 hover:bg-green-50 font-semibold shadow-lg" asChild>
              <Link to="/register?role=parent">{t("section.cta.parent")}</Link>
            </Button>
            {/* Secondary CTA — white with 25% opacity, clearly visible glass effect */}
            <Button size="lg" className="bg-white/25 hover:bg-white/35 text-white border border-white/60 font-semibold" asChild>
              <Link to="/register?role=teacher">{t("section.cta.teacher")}</Link>
            </Button>
            {/* Tertiary CTA — outlined only, always-visible white border and text */}
            <Button size="lg" className="bg-transparent hover:bg-white/15 text-white border-2 border-white/70 font-semibold" asChild>
              <Link to="/courses">{t("section.cta.explore")}</Link>
            </Button>
          </div>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-5 gap-6 max-w-4xl mx-auto text-center border-t border-green-500 pt-12">
            {[
              { val: "80+", label: "Target Learners\n(90 days)" },
              { val: "16", label: "Verified Teachers\n(Launch)" },
              { val: "4", label: "States\n(Phase 1)" },
              { val: "12+", label: "Live Courses\n(Launch)" },
              { val: "60+", label: "Sessions\n(90 days)" },
            ].map(stat => (
              <div key={stat.val}>
                <div className="text-3xl font-bold mb-1">{stat.val}</div>
                <div className="text-green-200 text-xs whitespace-pre-line leading-relaxed">{stat.label}</div>
              </div>
            ))}
          </div>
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
                Nigeria's verified educational marketplace — connecting qualified teachers with families across the country.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-gray-900">{t("footer.forTeachers")}</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/register" className="hover:text-green-600 transition-colors">Sign Up as Teacher</Link></li>
                <li><Link to="/create-course" className="hover:text-green-600 transition-colors">Create a Course</Link></li>
                <li><Link to="/find-teachers" className="hover:text-green-600 transition-colors">Teacher Profiles</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-gray-900">{t("footer.forParents")}</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/find-teachers" className="hover:text-green-600 transition-colors">Find Teachers</Link></li>
                <li><Link to="/courses" className="hover:text-green-600 transition-colors">Browse Courses</Link></li>
                <li><Link to="/register" className="hover:text-green-600 transition-colors">Enrol Your Child</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-gray-900">{t("footer.company")}</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/about" className="hover:text-green-600 transition-colors">About Us</Link></li>
                <li><a href="#" className="hover:text-green-600 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-green-600 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-green-600 transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">© 2026 NaijaTeachers · Powered by Streamdigitalhub · v2.1</p>
            <LanguageSwitcher />
          </div>
        </div>
      </footer>
    </div>
  );
}
