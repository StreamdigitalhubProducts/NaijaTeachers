import { Link } from "react-router";
import { LegalPage, SUPPORT_EMAIL } from "./Terms";

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={<p>This policy explains what personal data NaijaTeachers (operated by Streamdigitalhub) collects, why, who we share it with, and the rights you have under the Nigeria Data Protection Act 2023.</p>}
    >
      <section>
        <h2>1. What we collect</h2>
        <ul>
          <li><strong>Account details:</strong> name, email address, phone number, state, profile photo and bio. For teachers also subjects, classes taught, qualifications and hourly rate.</li>
          <li><strong>Children's details:</strong> the name, class and username a parent enters when creating a student account. Children cannot sign up on their own.</li>
          <li><strong>Teacher documents:</strong> ID, teaching licence, certificates and CV uploaded for verification. These are stored privately and only the teacher and our admin team can open them.</li>
          <li><strong>Learning and lesson records:</strong> bookings, lesson times, course progress, certificates, reviews, and the text chat sent during a lesson.</li>
          <li><strong>Payment records:</strong> amounts, references and status of payments, refunds and payouts. Card details are entered on Paystack's page and never reach our servers. Teachers' bank account numbers are stored so we can pay them.</li>
          <li><strong>Security data:</strong> hashed passwords, one-time codes for password resets and two-factor sign-in, and the last time an account was active.</li>
        </ul>
      </section>

      <section>
        <h2>2. Why we use it</h2>
        <ul>
          <li>To run your account and the lessons, courses, payments and payouts you ask for (performance of our contract with you).</li>
          <li>To verify teachers and keep children safe, investigate disputes and prevent fraud (legitimate interests and legal obligations).</li>
          <li>To send you service messages: booking confirmations, sign-in codes, password-reset links and messages from our team.</li>
        </ul>
        <p>We do not sell your data and we do not use it for third-party advertising.</p>
      </section>

      <section>
        <h2>3. Who we share it with</h2>
        <p>We use these service providers, who process data only to provide their service to us:</p>
        <ul>
          <li><strong>Paystack</strong> — card and bank payments, refunds, account-name checks and teacher payouts.</li>
          <li><strong>Daily.co</strong> — the live video classroom. Lessons are streamed through Daily and are not recorded by us.</li>
          <li><strong>Resend</strong> — sending emails such as password-reset links and sign-in codes.</li>
          <li><strong>Termii</strong> — sending SMS sign-in codes and messages to Nigerian phone numbers.</li>
        </ul>
        <p>Some of these providers process data outside Nigeria; we rely on their contractual safeguards for those transfers. We may also disclose data where the law requires it.</p>
      </section>

      <section>
        <h2>4. What other users can see</h2>
        <ul>
          <li>Teachers' names, photos, subjects, classes, qualifications, rates, ratings and reviews are public once they are verified.</li>
          <li>A teacher sees the name of the student and parent for lessons booked with them. The booking parent can watch the lesson and read its chat.</li>
          <li>Certificates show the student's name and course and can be viewed by anyone with the certificate link.</li>
        </ul>
      </section>

      <section>
        <h2>5. How long we keep it</h2>
        <p>We keep your data while your account is open. Payment and payout records are kept for as long as tax and accounting rules require, even if you close your account. When you ask us to close your account we delete or anonymise the rest, unless we need it to resolve an open dispute.</p>
      </section>

      <section>
        <h2>6. Keeping it safe</h2>
        <p>Passwords are hashed, teacher documents are not publicly reachable, and every account can turn on two-factor sign-in from its profile. Sessions are kept in your browser's storage, not in tracking cookies; we do not use advertising cookies.</p>
      </section>

      <section>
        <h2>7. Your rights</h2>
        <p>Under the Nigeria Data Protection Act 2023 you can ask to access, correct or delete your data, object to or restrict how we use it, and receive a copy of it. Parents can exercise these rights for their children. You can update most details yourself from your profile. For anything else, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. You also have the right to complain to the Nigeria Data Protection Commission (NDPC).</p>
      </section>

      <section>
        <h2>8. Changes</h2>
        <p>We will update the date at the top when this policy changes and tell you about important changes. See also our <Link to="/terms">Terms of Service</Link>.</p>
      </section>
    </LegalPage>
  );
}
