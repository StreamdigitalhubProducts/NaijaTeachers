import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  GraduationCap, Target, Eye, Heart, Shield, TrendingUp,
  Users, BookOpen, ArrowRight, CheckCircle,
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

const MILESTONES = [
  { year: "2025", event: "NaijaTeachers founded by Streamdigitalhub in Lagos" },
  { year: "Q1 2026", event: "Platform MVP launched — Teacher & Parent registration live" },
  { year: "Q2 2026", event: "Live tutoring sessions and course marketplace activated" },
  { year: "Q3 2026", event: "Phase 1 target: 16 verified teachers, 80 enrolled students" },
  { year: "2027", event: "Expansion to 10 Nigerian states and international diaspora families" },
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
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Eye className="h-5 w-5 text-blue-700" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Our Vision</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                horizon: "Phase 1 · 2026",
                color: "border-green-300 bg-green-50",
                badge: "bg-green-100 text-green-800",
                points: [
                  "16 verified teachers onboarded",
                  "80 enrolled students across 4 states",
                  "12+ published courses on the marketplace",
                  "60+ live tutoring sessions completed",
                ],
              },
              {
                horizon: "Phase 2 · 2027",
                color: "border-blue-300 bg-blue-50",
                badge: "bg-blue-100 text-blue-800",
                points: [
                  "Expansion to 10 Nigerian states",
                  "500+ students, 80+ teachers",
                  "AI-powered learning recommendations",
                  "Diaspora families (UK, USA, Canada)",
                ],
              },
              {
                horizon: "Phase 3 · 2028+",
                color: "border-purple-300 bg-purple-50",
                badge: "bg-purple-100 text-purple-800",
                points: [
                  "Pan-African expansion (Ghana, Kenya)",
                  "Institution partnerships (schools, NYSC)",
                  "Government curriculum digital arm",
                  "10,000+ active learners",
                ],
              },
            ].map(phase => (
              <div key={phase.horizon} className={`rounded-xl border-2 ${phase.color} p-5`}>
                <Badge className={`${phase.badge} border-0 text-xs font-semibold mb-4`}>{phase.horizon}</Badge>
                <ul className="space-y-2">
                  {phase.points.map(p => (
                    <li key={p} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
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

      {/* Timeline */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">Our Journey</h2>
          <div className="relative">
            <div className="absolute left-5 top-0 bottom-0 w-px bg-green-200" />
            <div className="space-y-8">
              {MILESTONES.map((m, i) => (
                <div key={i} className="flex gap-6 relative">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold z-10">
                    {i + 1}
                  </div>
                  <div className="pt-1.5">
                    <Badge className="bg-green-100 text-green-800 border-0 text-xs mb-1">{m.year}</Badge>
                    <p className="text-gray-700 text-sm">{m.event}</p>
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
