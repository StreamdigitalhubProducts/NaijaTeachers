import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  GraduationCap, Target, Eye, Shield, Users, BookOpen, ArrowRight, CheckCircle,
  FileCheck, Video, Lock, Award, Scale, Mail,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { usePlatformConfig } from "../../lib/platform";

const SUPPORT_EMAIL = "support@streamdigitalhub.com.ng";

const VALUES = [
  { icon: <Eye className="h-5 w-5 text-green-700" />, title: "Transparency", body: "Parents can see the lessons they pay for, and every fee, split and refund rule is published on our site." },
  { icon: <Shield className="h-5 w-5 text-green-700" />, title: "Safety", body: "Children's accounts are created and controlled by their parents, and teachers are checked before they can teach." },
  { icon: <Scale className="h-5 w-5 text-green-700" />, title: "Fairness", body: "Parents only pay for lessons that happen; teachers are paid reliably for the work they do." },
  { icon: <Award className="h-5 w-5 text-green-700" />, title: "Quality", body: "Courses are reviewed before they are published, and teachers are rated by families who actually had a lesson with them." },
];

export default function About() {
  const config = usePlatformConfig();
  const escrowHours = config?.escrowHoldHours ?? 24;

  const steps = [
    {
      icon: <FileCheck className="h-5 w-5 text-white" />,
      title: "Teachers are checked before they teach",
      body: "Every teacher uploads their government ID, teaching licence, highest degree certificate and CV. Our team reviews each document by hand before the teacher can appear in search, accept a booking or publish a course.",
    },
    {
      icon: <Video className="h-5 w-5 text-white" />,
      title: "Live lessons parents can watch",
      body: "Lessons happen in a private video classroom. The parent who booked the lesson can join as a silent observer — they see and hear everything, but cannot interrupt.",
    },
    {
      icon: <Lock className="h-5 w-5 text-white" />,
      title: "Payment held until the lesson is done",
      body: `Lesson payments go through Paystack and are held for ${escrowHours} hours after the lesson ends. If something went wrong, the parent raises a dispute in that window and our team decides whether to refund them or pay the teacher.`,
    },
    {
      icon: <BookOpen className="h-5 w-5 text-white" />,
      title: "Video courses with certificates",
      body: config
        ? `Teachers can publish self-paced video courses once our team has reviewed them. Students earn a certificate when they finish every lesson, and parents can get a refund within ${config.courseRefundDays} days if less than ${config.courseRefundMaxProgress}% has been completed.`
        : "Teachers can publish self-paced video courses once our team has reviewed them. Students earn a certificate when they finish every lesson.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="py-20 bg-gradient-to-b from-green-50 to-white">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <Badge className="mb-4 bg-green-100 text-green-800 border-0 text-xs font-semibold px-3 py-1">
            Built by Streamdigitalhub
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            About <span className="text-green-600">NaijaTeachers</span>
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed">
            NaijaTeachers connects Nigerian families with checked, accountable teachers — for live
            one-to-one lessons and self-paced video courses — and keeps parents in the loop at every step.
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
                To make good private teaching easy to find, safe to use and fair to pay for — for every Nigerian
                family, wherever they live.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Private lessons are a real investment. Parents deserve to see what they are paying for, and good
                teachers deserve a place to build a reputation and be paid reliably for their work.
              </p>
            </div>
            <div className="bg-green-600 rounded-2xl p-8 text-white space-y-4">
              {[
                "Teachers checked by our team before their first booking",
                "Parents can watch any live lesson they booked",
                `Lesson payments held for ${escrowHours} hours after each lesson`,
                "Clear refund rules for lessons and courses",
              ].map(point => (
                <div key={point} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-200 flex-shrink-0 mt-0.5" />
                  <p className="text-green-50">{point}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">How NaijaTeachers Works</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">What happens behind every teacher profile, lesson and payment.</p>
          <div className="grid md:grid-cols-2 gap-6">
            {steps.map((step, i) => (
              <div key={step.title} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">{step.icon}</div>
                  <div>
                    <p className="text-xs font-semibold text-green-700">Step {i + 1}</p>
                    <h3 className="font-bold text-gray-900">{step.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we verify */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Shield className="h-5 w-5 text-green-700" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">What "Verified" Means</h2>
          </div>
          <p className="text-gray-600 leading-relaxed mb-6">
            A teacher marked as verified has uploaded the four documents below and a member of our team has
            reviewed them and approved the account. We check that the documents are complete, legible and
            consistent with the teacher's profile. We do not currently confirm documents directly with the
            issuing bodies (such as NIMC or TRCN), so we also rely on reviews from families after each lesson
            and act quickly on any dispute.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {["Government ID (NIN slip, voter's card or international passport)", "TRCN teaching licence", "Highest degree or teaching certificate", "CV with teaching experience"].map(doc => (
              <div key={doc} className="flex items-start gap-2 p-3 rounded-lg bg-gray-50 border border-gray-100 text-sm text-gray-700">
                <FileCheck className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />{doc}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">What We Stand For</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map(v => (
              <div key={v.title} className="bg-white rounded-xl p-5 border border-gray-100">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">{v.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-1">{v.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who we serve */}
      <section className="py-16 bg-green-600 text-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-center mb-10">Who We Serve</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <Users className="h-8 w-8 text-green-200" />, role: "Parents & Guardians", desc: "Book lessons, watch them live, control your children's accounts, and get your money back when a lesson doesn't happen as agreed." },
              { icon: <GraduationCap className="h-8 w-8 text-green-200" />, role: "Teachers", desc: "Set your own rate and hours, teach online, publish video courses, and withdraw your earnings to any Nigerian bank account." },
              { icon: <BookOpen className="h-8 w-8 text-green-200" />, role: "Students", desc: "Sign in with the username your parent creates, join your lessons, and work through courses at your own pace." },
            ].map(item => (
              <div key={item.role} className="bg-green-700/50 rounded-xl p-6 border border-green-500/30">
                <div className="mb-4">{item.icon}</div>
                <h3 className="font-bold text-lg mb-2">{item.role}</h3>
                <p className="text-green-100 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact + CTA */}
      <section className="py-20 bg-white text-center">
        <div className="container mx-auto px-4 max-w-2xl">
          <h2 className="text-3xl font-bold mb-4 text-gray-900">Get Started</h2>
          <p className="text-gray-600 text-lg mb-8">
            Whether you teach, parent or learn, you can create an account in a few minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            <Button size="lg" className="bg-green-600 hover:bg-green-700 font-semibold" asChild>
              <Link to="/register">Create an Account <ArrowRight className="h-4 w-4 ml-1.5" /></Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/help">Read the FAQ</Link>
            </Button>
          </div>
          <p className="text-sm text-gray-500 flex items-center justify-center gap-2">
            <Mail className="h-4 w-4" /> Questions? Email us at{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-green-700 font-medium hover:underline">{SUPPORT_EMAIL}</a>
          </p>
        </div>
      </section>

      <footer className="border-t py-8 bg-gray-50">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
          <p>© {new Date().getFullYear()} NaijaTeachers · Powered by Streamdigitalhub</p>
          <div className="flex gap-4">
            <Link to="/help" className="hover:text-green-600">Help</Link>
            <Link to="/privacy" className="hover:text-green-600">Privacy</Link>
            <Link to="/terms" className="hover:text-green-600">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
