import { ReactNode } from "react";
import { Link } from "react-router";
import { GraduationCap } from "lucide-react";
import { usePlatformConfig } from "../../lib/platform";

export const SUPPORT_EMAIL = "support@streamdigitalhub.com.ng";
export const LEGAL_UPDATED = "8 November 2026";

/** Shared reading layout for the Terms, Privacy and Help pages */
export function LegalPage({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-green-600" />
            <span className="font-bold text-lg">NaijaTeachers</span>
          </Link>
          <nav className="flex gap-4 text-sm text-gray-600">
            <Link to="/help" className="hover:text-green-700">Help</Link>
            <Link to="/privacy" className="hover:text-green-700">Privacy</Link>
            <Link to="/terms" className="hover:text-green-700">Terms</Link>
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-4 py-10 max-w-3xl">
        <article className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
          <p className="text-sm text-gray-400 mb-6">Last updated {LEGAL_UPDATED}</p>
          {intro && <div className="text-gray-600 leading-relaxed mb-8">{intro}</div>}
          <div className="space-y-8 text-gray-700 leading-relaxed text-[15px] [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-gray-900 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_p+p]:mt-3 [&_p+ul]:mt-2 [&_a]:text-green-700 [&_a]:underline">
            {children}
          </div>
        </article>
        <p className="text-center text-sm text-gray-400 mt-6">
          Questions? Email <a href={`mailto:${SUPPORT_EMAIL}`} className="text-green-700 hover:underline">{SUPPORT_EMAIL}</a>
        </p>
      </main>
    </div>
  );
}

export default function Terms() {
  const c = usePlatformConfig();
  const escrowHours = c?.escrowHoldHours ?? 24;
  const sessionShare = c?.sessionSharePercent ?? 80;
  const courseShare = c?.courseSharePercent ?? 70;

  return (
    <LegalPage
      title="Terms of Service"
      intro={<p>These terms govern your use of NaijaTeachers, a service operated by Streamdigitalhub ("we", "us"). By creating an account you agree to them. If you do not agree, please do not use the service.</p>}
    >
      <section>
        <h2>1. The service</h2>
        <p>NaijaTeachers lets parents and guardians book live online lessons with independent teachers, lets teachers publish self-paced video courses, and lets students take those lessons and courses. Teachers are independent; they are not our employees. We provide the platform, payments, video classroom and dispute process.</p>
      </section>

      <section>
        <h2>2. Accounts</h2>
        <ul>
          <li>You must give accurate information and keep your password safe. You are responsible for activity on your account.</li>
          <li>Parent and guardian accounts must be held by an adult. Parents create, manage and are responsible for their children's student accounts, including their usernames and passwords.</li>
          <li>Teachers must upload genuine documents. Submitting false or someone else's documents leads to immediate removal.</li>
          <li>We may suspend or close accounts that break these terms, put a child at risk, or are used for fraud.</li>
        </ul>
      </section>

      <section>
        <h2>3. Teacher verification</h2>
        <p>Before a teacher can be booked or publish a course, they upload a government ID, a teaching licence, a degree or teaching certificate and a CV, and our team reviews them. "Verified" means this review was completed and approved. We do not confirm documents directly with the issuing bodies, and verification is not a guarantee of a teacher's conduct or results.</p>
      </section>

      <section>
        <h2>4. Live lessons</h2>
        <ul>
          <li>Lessons are booked in time slots the teacher makes available and paid for in full through Paystack when booked.</li>
          <li>The booking parent may join the lesson as a silent observer. Lessons take place in a private video classroom provided by Daily.co; lessons are not recorded by us.</li>
          <li>Either the parent or the teacher can cancel a lesson before it starts. The parent then receives a full refund.</li>
          <li>Payment is held for {escrowHours} hours after the lesson is marked complete. During that window the parent can raise a dispute. If no dispute is raised, the teacher's share is released to them.</li>
          <li>Disputes are reviewed by our team, who decide to refund the parent or release the payment to the teacher. Our decision is final for the purposes of the platform, without affecting your legal rights.</li>
        </ul>
      </section>

      <section>
        <h2>5. Video courses</h2>
        <ul>
          <li>Courses are reviewed by our team before they are published. A purchase gives the chosen student access to the course while it remains on the platform.</li>
          <li>A course can be refunded within {c?.courseRefundDays ?? 7} days of purchase if less than {c?.courseRefundMaxProgress ?? 25}% of its lessons have been completed. Refunding removes access to the course.</li>
          <li>Certificates are issued when every lesson is completed and can be verified online by anyone with the certificate link.</li>
          <li>Teachers keep ownership of their course content and give us a licence to host, show and sell it on NaijaTeachers while it is published.</li>
        </ul>
      </section>

      <section>
        <h2>6. Fees and teacher payouts</h2>
        <ul>
          <li>Teachers receive {sessionShare}% of each live-lesson payment and {courseShare}% of each course sale. We keep the rest as our fee.</li>
          <li>Teachers can withdraw their available balance to a Nigerian bank account they own, from a minimum of ₦{(c?.minWithdrawal ?? 2000).toLocaleString()}. Each withdrawal is reviewed by our team and sent by Paystack Transfer.</li>
          <li>If a course sale is refunded after the teacher's share was credited, that share is deducted from the teacher's balance.</li>
          <li>Refunds go back to the original payment method through Paystack. Banks can take several working days to show them.</li>
        </ul>
      </section>

      <section>
        <h2>7. Conduct</h2>
        <ul>
          <li>Be respectful. Harassment, inappropriate content and any behaviour that puts a child at risk are not allowed.</li>
          <li>Teachers must not ask families to pay outside the platform or share personal contact details to move lessons off the platform.</li>
          <li>Do not upload content you do not have the right to share.</li>
        </ul>
      </section>

      <section>
        <h2>8. Liability</h2>
        <p>We work to keep the service available and secure, but it is provided "as is". To the extent the law allows, we are not liable for indirect losses, or for the content of lessons and courses provided by teachers. Nothing in these terms limits rights you have under Nigerian consumer protection law.</p>
      </section>

      <section>
        <h2>9. Changes and contact</h2>
        <p>We may update these terms; the date at the top shows the latest version, and we will tell you about important changes. These terms are governed by the laws of the Federal Republic of Nigeria. Contact us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. See also our <Link to="/privacy">Privacy Policy</Link>.</p>
      </section>
    </LegalPage>
  );
}
