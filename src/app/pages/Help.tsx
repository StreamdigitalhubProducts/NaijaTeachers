import { useState } from "react";
import { Link } from "react-router";
import { ChevronDown } from "lucide-react";
import { LegalPage, SUPPORT_EMAIL } from "./Terms";
import { usePlatformConfig } from "../../lib/platform";

type Faq = { q: string; a: string };

function FaqItem({ q, a }: Faq) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button type="button" onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-4 py-4 text-left font-medium text-gray-900 hover:text-green-700" aria-expanded={open}>
        {q}
        <ChevronDown className={`h-4 w-4 flex-shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="pb-4 -mt-1 text-gray-600 text-sm leading-relaxed">{a}</p>}
    </div>
  );
}

export default function Help() {
  const c = usePlatformConfig();
  const escrowHours = c?.escrowHoldHours ?? 24;
  const minWithdrawal = `₦${(c?.minWithdrawal ?? 2000).toLocaleString()}`;

  const groups: { title: string; items: Faq[] }[] = [
    {
      title: "Parents",
      items: [
        { q: "How do I sign my child up?", a: "Create a free parent account, then use \"Add a Child\" on your dashboard. You choose your child's username and password; they sign in with those. Children can't create accounts themselves." },
        { q: "How do I book a live lesson?", a: "Open a teacher's profile from Find Teachers, choose a date and an available time, pick the child and the subject, and pay with Paystack. The lesson appears on your dashboard and your child's." },
        { q: "Can I watch my child's lesson?", a: "Yes. Open the lesson from your dashboard when it starts and you join as a silent observer: you can see and hear everything, but your camera and microphone stay off so the lesson isn't disturbed." },
        { q: "When does the classroom open?", a: "Fifteen minutes before the lesson's start time. Your child and the teacher join from their dashboards." },
        { q: "My child forgot their password.", a: "Use \"Reset password\" on your child's card in your parent dashboard to set a new one." },
      ],
    },
    {
      title: "Teachers",
      items: [
        { q: "How do I get verified?", a: "After registering, upload your government ID, TRCN licence, degree or teaching certificate and CV from your dashboard. Our team reviews them and you get a notification when you're approved. Only verified teachers appear in search and can take bookings or publish courses." },
        { q: "How do I set my availability and rate?", a: "Use the availability settings on your dashboard to open weekly time slots, and set your hourly rate in your profile. Parents can only book the slots you've opened." },
        { q: "How much do I earn?", a: `You receive ${c?.sessionSharePercent ?? 80}% of each live-lesson payment and ${c?.courseSharePercent ?? 70}% of each course sale.` },
        { q: "When do I get paid for a lesson?", a: `Mark the lesson complete when it ends. The payment is held for ${escrowHours} hours in case the parent raises a dispute, then moves to your available balance automatically.` },
        { q: "How do I withdraw?", a: `Add your bank account in Withdrawals (Paystack confirms the account name), then request any amount from ${minWithdrawal} up to your available balance. Our team reviews each request and sends it by Paystack Transfer; you're notified when it's paid.` },
        { q: "How do I publish a course?", a: "Use Create Course to add at least 3 modules and 9 lessons with videos, a description and a price (or make it free), then submit it for review. Our team either publishes it or sends it back with notes." },
      ],
    },
    {
      title: "Payments & refunds",
      items: [
        { q: "How do I pay?", a: "All payments go through Paystack — card, bank transfer or USSD, depending on what Paystack offers you. We never see your card details." },
        { q: "What if I cancel a lesson?", a: "Cancel from your dashboard any time before the lesson starts and the full amount is refunded to your original payment method." },
        { q: "What if a lesson goes badly or the teacher doesn't show up?", a: `Raise a dispute from the lesson on your dashboard within ${escrowHours} hours of it ending. The teacher isn't paid while our team reviews it, and we either refund you or release the payment.` },
        { q: "Can I get a refund for a course?", a: `Yes, within ${c?.courseRefundDays ?? 7} days of buying it, as long as less than ${c?.courseRefundMaxProgress ?? 25}% of the lessons have been completed. Use "Request refund" on the course in your dashboard. Your child loses access to the course.` },
        { q: "How long does a refund take?", a: "We send the refund to Paystack straight away. It's returned to your original payment method; banks usually take a few working days to show it." },
      ],
    },
    {
      title: "Accounts & security",
      items: [
        { q: "I forgot my password.", a: "Choose \"Forgot password?\" on the sign-in page and we'll email you a link to set a new one. The link works once and expires after an hour." },
        { q: "How do I turn on two-factor sign-in?", a: "Open your profile, go to Security & Password and turn on two-factor sign-in. We'll send a code by SMS (or email if you have no phone number) to confirm, and then ask for a fresh code every time you sign in." },
        { q: "How do I change my details or photo?", a: "Open your profile from the top of your dashboard. You can change your name, contact details, bio and photo there." },
        { q: "How do I close my account or get a copy of my data?", a: `Email ${SUPPORT_EMAIL} from the address on your account and we'll handle it as described in our Privacy Policy.` },
      ],
    },
  ];

  return (
    <LegalPage title="Help Center" intro={<p>Answers to common questions about lessons, courses, payments and accounts. Can't find what you need? Email <a href={`mailto:${SUPPORT_EMAIL}`} className="text-green-700 underline">{SUPPORT_EMAIL}</a>.</p>}>
      {groups.map(g => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          <div>{g.items.map(item => <FaqItem key={item.q} {...item} />)}</div>
        </section>
      ))}
      <p className="text-sm text-gray-500">Read our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link> for the full rules.</p>
    </LegalPage>
  );
}
