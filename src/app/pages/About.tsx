import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  GraduationCap, Target, Eye, Heart, Shield, TrendingUp,
  Users, BookOpen, ArrowRight, CheckCircle, Clock, Sparkles, Rocket, Award,
} from "lucide-react";

const VALUES = [
  {
    icon: <Shield className="h-6 w-6 text-green-600" />,
    title: "Accountability",
    body: "Every teacher is verified. Every payment is protected. Every parent has oversight. We don't compromise on trust.",
  },
  {
    icon: <Heart className="h-6 w-6 text-red-500" />,
    title: "Child Safety First",
    body: "Students never register themselves. Parents are always the guarantors — giving every child a protected, supervised learning environment.",
  },
  {
    icon: <TrendingUp className="h-6 w-6 text-blue-600" />,
    title: "Teacher Dignity",
    body: "We believe great teachers deserve great pay. Our platform gives them the tools, the audience, and the income to build a sustainable teaching career.",
  },
  {
    icon: <BookOpen className="h-6 w-6 text-purple-600" />,
    title: "Curriculum Integrity",
    body: "All courses and tutoring on NaijaTeachers align to the Nigerian NERDC curriculum — not imported content that misses the Nigerian exam context.",
  },
];

const JOURNEY_STEPS = [
  {
    phase: "Phase 1 · Research & Validation",
    period: "Late 2025",
    status: "Completed",
    statusColor: "bg-green-100 text-green-800 border-green-200",
    title: "Uncovering the Unregulated Tutoring Market",
    desc: "Streamdigitalhub conducted extensive on-the-ground surveys with parents and teachers across Lagos, Abuja, and Ibadan. The findings were stark: parents paying steep fees with zero lesson visibility, while competent teachers were underpaid and underappreciated.",
  },
  {
    phase: "Phase 2 · Platform Architecture",
    period: "Early 2026",
    status: "Completed",
    statusColor: "bg-blue-100 text-blue-800 border-blue-200",
    title: "Designing the Nigerian Accountability-First LMS",
    desc: "Architected the core system from the ground up: mandatory TRCN license and NIN credential verification, parent guarantor accounts, real-time live video classrooms, and an automated 24-hour payment escrow safeguard.",
  },
  {
    phase: "Phase 3 · Pre-Launch & Educator Vetting",
    period: "Present Phase",
    status: "In Active Progress",
    statusColor: "bg-amber-100 text-amber-800 border-amber-300 ring-2 ring-amber-100 font-semibold",
    title: "Founding Teacher Onboarding & Early Waitlist",
    desc: "Currently assembling and thoroughly verifying our founding cohort of exceptional Nigerian educators across core STEM and Arts subjects, while welcoming early parents to secure priority access before public release.",
  },
  {
    phase: "Phase 4 · Official Beta Launch",
    period: "Upcoming Milestone",
    status: "Coming Soon",
    statusColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    title: "Public Launch of Live Tutoring & Course Marketplace",
    desc: "Rolling out live 1-on-1 tutoring sessions, parent oversight dashboards, and comprehensive NERDC/WAEC exam prep courses to registered Nigerian families nationwide.",
  },
  {
    phase: "Phase 5 · National & Diaspora Expansion",
    period: "Future Horizon",
    status: "Vision",
    statusColor: "bg-purple-100 text-purple-800 border-purple-200",
    title: "Reaching All 36 States & African Diaspora Families",
    desc: "Expanding accessible tutoring to rural and urban schools across Nigeria with low-data offline playback, and connecting Nigerian diaspora families in the UK, US, and Canada to culturally grounded home curricula.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="border-b sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-green-600" />
            <span className="text-2xl font-bold text-green-700">NaijaTeachers</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/courses" className="text-sm hover:text-green-600 transition-colors">Courses</Link>
            <Link to="/find-teachers" className="text-sm hover:text-green-600 transition-colors">Find Teachers</Link>
            <Link to="/about" className="text-sm font-semibold text-green-700">About</Link>
          </nav>
          <div className="flex gap-3">
            <Button variant="outline" asChild><Link to="/login">Login</Link></Button>
            <Button className="bg-green-600 hover:bg-green-700" asChild><Link to="/register">Get Started</Link></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 bg-gradient-to-b from-green-50 to-white">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <Badge className="mb-4 bg-green-100 text-green-800 border-0 text-xs font-semibold px-3 py-1">
            Powered by Streamdigitalhub · Lagos, Nigeria
          </Badge>
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            About <span className="text-green-600">NaijaTeachers</span>
          </h1>
          <p className="text-xl text-gray-600">
            We are building the infrastructure for quality, accountable, and affordable education
            across Nigeria — starting with the families and teachers who need it most.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <Target className="h-5 w-5 text-green-700" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Our Mission</h2>
              </div>
              <p className="text-gray-700 text-lg leading-relaxed mb-4">
                To democratise access to quality, personalised education for every Nigerian child —
                regardless of geography, income level, or school quality — by connecting them with
                verified, passionate teachers through a safe, parent-supervised platform.
              </p>
              <p className="text-gray-600 leading-relaxed">
                We are not just a marketplace. We are an accountability layer between ambitious teachers,
                concerned parents, and the students caught in the middle of Nigeria's education gap.
              </p>
            </div>
            <div className="bg-green-600 rounded-2xl p-8 text-white">
              <p className="text-xl font-semibold italic leading-relaxed">
                "A Nigeria where every child has access to quality, personalised education —
                and every qualified teacher can build a dignified livelihood through their passion."
              </p>
              <p className="mt-4 text-green-200 text-sm font-medium">— NaijaTeachers Founding Principle</p>
            </div>
          </div>
        </div>
      </section>

      {/* Vision */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Eye className="h-5 w-5 text-blue-700" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Our Vision</h2>
                <p className="text-xs text-gray-500 mt-0.5">The future of Nigerian education we are dedicated to building</p>
              </div>
            </div>
            <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-xs w-max">
              <Sparkles className="h-3 w-3 mr-1" />
              Strategic Blueprint
            </Badge>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Personalised Learning for Every Child",
                tagline: "Quality Without Limits",
                color: "border-green-200 bg-white hover:border-green-400",
                badge: "bg-green-100 text-green-800",
                icon: <BookOpen className="h-5 w-5 text-green-600" />,
                points: [
                  "1-on-1 tutoring customized to each student's specific learning pace",
                  "Strict alignment with NERDC, WAEC, NECO & JAMB curriculums",
                  "Accessible to students across all states without geographic barriers",
                  "Closing foundational math and literacy learning gaps early",
                ],
              },
              {
                title: "Dignity & Fair Earning for Educators",
                tagline: "Empowering Qualified Teachers",
                color: "border-blue-200 bg-white hover:border-blue-400",
                badge: "bg-blue-100 text-blue-800",
                icon: <Award className="h-5 w-5 text-blue-600" />,
                points: [
                  "Rigorous TRCN license & degree vetting that elevates authentic professionals",
                  "Teachers earn up to 80% from tutoring sessions and 70% from course sales",
                  "Guaranteed, prompt payouts directly into Nigerian bank accounts",
                  "Professional digital tools to teach, create, and scale their careers",
                ],
              },
              {
                title: "Radical Transparency for Parents",
                tagline: "Accountability on Every Naira",
                color: "border-purple-200 bg-white hover:border-purple-400",
                badge: "bg-purple-100 text-purple-800",
                icon: <Shield className="h-5 w-5 text-purple-600" />,
                points: [
                  "Full parent oversight with lesson feedback, recording, and attendance tracking",
                  "24-hour payment escrow protection on every live tutoring session",
                  "Protected guarantor model where children learn in a safe environment",
                  "Transparent rating system based on verified student session outcomes",
                ],
              },
            ].map((pillar, idx) => (
              <div key={idx} className={`rounded-xl border-2 ${pillar.color} p-6 shadow-sm transition-all`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-gray-50 rounded-lg">{pillar.icon}</div>
                  <Badge className={`${pillar.badge} border-0 text-[11px] font-semibold`}>{pillar.tagline}</Badge>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-3">{pillar.title}</h3>
                <ul className="space-y-2.5">
                  {pillar.points.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-gray-600 leading-relaxed">
                      <CheckCircle className="h-3.5 w-3.5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem We're Solving */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">The Problem We're Solving</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Nigeria's education crisis is real, documented, and deeply personal for millions of families. Here's why we exist.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                stat: "37%",
                label: "of Nigerian secondary school students lack foundational literacy & numeracy skills",
                source: "UNESCO 2024",
                color: "text-red-600",
                bg: "bg-red-50 border-red-100",
              },
              {
                stat: "₦200K+",
                label: "per term spent by urban families on private tutors — with no visibility or accountability",
                source: "Streamdigitalhub Research 2025",
                color: "text-orange-600",
                bg: "bg-orange-50 border-orange-100",
              },
              {
                stat: "72%",
                label: "of qualified Nigerian teachers earn below ₦80,000/month, driving talent out of education",
                source: "NUT Survey 2024",
                color: "text-blue-600",
                bg: "bg-blue-50 border-blue-100",
              },
            ].map(item => (
              <Card key={item.stat} className={`${item.bg} border`}>
                <CardContent className="pt-6">
                  <div className={`text-4xl font-black mb-2 ${item.color}`}>{item.stat}</div>
                  <p className="text-gray-700 text-sm leading-relaxed mb-3">{item.label}</p>
                  <p className="text-xs text-gray-400 italic">{item.source}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">Our Core Values</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {VALUES.map(v => (
              <div key={v.title} className="flex gap-4 p-5 bg-white rounded-xl border border-gray-100 shadow-sm">
                <div className="w-11 h-11 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  {v.icon}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">{v.title}</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{v.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline / Our Journey */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 mb-3">
              <Rocket className="h-3.5 w-3.5 text-amber-600" />
              Pre-Launch Phase · In Active Development
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Our Journey & Roadmap to Launch</h2>
            <p className="text-sm text-gray-600 max-w-xl mx-auto mt-2">
              From identifying the tutoring crisis in Nigerian homes to preparing our upcoming public launch, here is where we started, where we are right now, and what we are building towards.
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200" />
            <div className="space-y-8">
              {JOURNEY_STEPS.map((step, i) => (
                <div key={i} className="flex gap-6 relative group">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold z-10 shadow-sm ${
                    step.status === "In Active Progress"
                      ? "bg-amber-500 text-white ring-4 ring-amber-100"
                      : step.status === "Completed"
                      ? "bg-green-600 text-white"
                      : "bg-gray-100 text-gray-600 border border-gray-300"
                  }`}>
                    {step.status === "Completed" ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : step.status === "In Active Progress" ? (
                      <Clock className="h-4 w-4" />
                    ) : (
                      i + 1
                    )}
                  </div>
                  <div className="pt-1 bg-gray-50/70 border border-gray-100 hover:border-gray-200 rounded-xl p-4 flex-1 transition-all">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-mono font-medium text-gray-500">{step.period} · {step.phase}</span>
                      <Badge variant="outline" className={`${step.statusColor} text-[11px]`}>
                        {step.status}
                      </Badge>
                    </div>
                    <h4 className="text-sm font-bold text-gray-900 mb-1">{step.title}</h4>
                    <p className="text-xs text-gray-600 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="py-16 bg-green-600 text-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-center mb-10">Who We Serve</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Users className="h-8 w-8 text-green-200" />,
                role: "Parents & Guardians",
                desc: "You deserve to know exactly what your money pays for. We give you supervision, tracking, and escrow protection on every session.",
              },
              {
                icon: <GraduationCap className="h-8 w-8 text-green-200" />,
                role: "Verified Teachers",
                desc: "Talented teachers deserve better than underpaid classroom work. We provide a platform to earn more, teach better, and build a real career.",
              },
              {
                icon: <BookOpen className="h-8 w-8 text-green-200" />,
                role: "Students",
                desc: "Every Nigerian child deserves a qualified teacher who shows up, prepares, and delivers. We make that the minimum standard, not the exception.",
              },
            ].map(item => (
              <div key={item.role} className="bg-green-700/50 rounded-xl p-6 border border-green-500/30">
                <div className="mb-4">{item.icon}</div>
                <h4 className="font-bold text-lg mb-2">{item.role}</h4>
                <p className="text-green-100 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4 text-gray-900">Join the Movement</h2>
          <p className="text-gray-600 text-lg mb-8 max-w-xl mx-auto">
            Whether you teach, parent, or learn — there is a place for you on NaijaTeachers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-green-600 hover:bg-green-700 font-semibold" asChild>
              <Link to="/register">Create an Account <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/courses">Explore Courses</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 bg-gray-50">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500">
          <p>© 2026 NaijaTeachers · Powered by Streamdigitalhub · v2.1</p>
        </div>
      </footer>
    </div>
  );
}
