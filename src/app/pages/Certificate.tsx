import { Link, useParams } from "react-router";
import { Award, GraduationCap, Printer, ShieldCheck } from "lucide-react";
import { Button } from "../components/ui/button";
import { useApi } from "../../hooks/useApi";

type CertificateData = {
  id: string; code: string; student: string; course: string; subject: string; grade: string;
  teacher: string; completedAt: string; modules: number; lessons: number; hours: number;
};

/** Public, printable certificate of completion. The URL itself is the verification link. */
export default function Certificate() {
  const { id } = useParams();
  const { data: c, isLoading, error } = useApi<CertificateData>(`/certificates/${id}`);
  const verifyUrl = window.location.href;

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading certificate…</div>;
  if (error || !c) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-lg font-semibold text-gray-900">Certificate not found</p>
      <p className="text-sm text-gray-500">This certificate ID does not exist, or the course has not been completed.</p>
      <Link to="/" className="text-green-600 hover:underline text-sm">Go to NaijaTeachers</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto flex justify-end gap-2 mb-4 print:hidden">
        <Button variant="outline" asChild><Link to="/">NaijaTeachers</Link></Button>
        <Button className="bg-green-600 hover:bg-green-700" onClick={() => window.print()}><Printer className="h-4 w-4 mr-2" />Print / Save as PDF</Button>
      </div>

      <div className="max-w-4xl mx-auto bg-white shadow-xl print:shadow-none p-3">
        <div className="border-[6px] border-double border-green-700 px-6 sm:px-14 py-12 text-center">
          <div className="flex items-center justify-center gap-2 text-green-700 mb-8">
            <GraduationCap className="h-8 w-8" />
            <span className="text-2xl font-bold tracking-tight">NaijaTeachers</span>
          </div>
          <p className="uppercase tracking-[0.3em] text-xs text-gray-500 mb-3">Certificate of Completion</p>
          <p className="text-gray-600 mb-2">This certifies that</p>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-gray-900 mb-4 break-words">{c.student}</h1>
          <p className="text-gray-600 mb-2">has successfully completed every lesson of</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-green-800 mb-3 break-words">{c.course}</h2>
          <p className="text-sm text-gray-500 mb-10">
            {c.subject} · {c.grade} · {c.modules} modules · {c.lessons} lessons · about {c.hours} hour{c.hours === 1 ? "" : "s"} of instruction
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-end text-sm">
            <div>
              <p className="font-semibold text-gray-900 border-t border-gray-300 pt-2">{c.teacher}</p>
              <p className="text-gray-500 text-xs">Course Teacher</p>
            </div>
            <div className="flex justify-center"><Award className="h-16 w-16 text-amber-500" /></div>
            <div>
              <p className="font-semibold text-gray-900 border-t border-gray-300 pt-2">{c.completedAt}</p>
              <p className="text-gray-500 text-xs">Date Completed</p>
            </div>
          </div>

          <div className="mt-10 pt-4 border-t border-gray-100 text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3">
            <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-green-600" />Certificate ID <strong className="font-mono text-gray-700">{c.code}</strong></span>
            <span className="hidden sm:inline">·</span>
            <span className="break-all">Verify at {verifyUrl}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
