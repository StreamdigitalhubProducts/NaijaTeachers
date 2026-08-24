import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Calendar } from "../components/ui/calendar";
import * as Dialog from "@radix-ui/react-dialog";
import {
  GraduationCap, Star, MapPin, CheckCircle, Video, BookOpen,
  Calendar as CalendarIcon, X, CreditCard, Lock, ChevronRight,
  Clock, AlertCircle, Loader2, ThumbsUp, Send, Award, Shield
} from "lucide-react";
import { useState, useEffect, useRef } from "react";

// ── Static data ───────────────────────────────────────────────────────────────

const TEACHER = {
  name: "Mr. Ade Olawale",
  initials: "AO",
  verified: true,
  badge: "Expert",
  location: "Lagos, Nigeria",
  rating: 4.8,
  reviews: 124,
  sessionsCompleted: 247,
  hourlyRate: 5000,
  bio: "Experienced mathematics and physics teacher with over 10 years of teaching experience. Passionate about making complex concepts simple and helping students excel in WAEC, NECO, and JAMB examinations. I use visual aids and problem-solving patterns to build deep understanding.",
  subjects: ["Mathematics", "Physics"],
  grades: ["JSS 1-3", "SS 1-3"],
  qualifications: ["B.Ed Mathematics — University of Lagos", "M.Sc Physics — University of Ibadan", "TRCN Certified Teacher (2015)", "WAEC Marking Scheme Trained"],
  courses: [
    { title: "JSS2 Mathematics Complete Course", enrollments: 247, rating: 4.8 },
    { title: "SS1 Physics Fundamentals", enrollments: 183, rating: 4.7 },
  ],
  availableDays: ["Monday", "Wednesday", "Friday", "Saturday"],
};

const TIME_SLOTS = [
  { label: "8:00 AM",  value: "08:00" },
  { label: "9:00 AM",  value: "09:00" },
  { label: "10:00 AM", value: "10:00" },
  { label: "11:00 AM", value: "11:00" },
  { label: "12:00 PM", value: "12:00" },
  { label: "2:00 PM",  value: "14:00" },
  { label: "3:00 PM",  value: "15:00" },
  { label: "4:00 PM",  value: "16:00" },
  { label: "5:00 PM",  value: "17:00" },
  { label: "6:00 PM",  value: "18:00" },
];

const UNAVAILABLE_SLOTS = ["09:00", "14:00", "17:00"];

const DURATIONS = [
  { label: "1 hour", value: 1, price: 5000 },
  { label: "1.5 hours", value: 1.5, price: 7500 },
  { label: "2 hours", value: 2, price: 10000 },
];

const INITIAL_REVIEWS = [
  { id: 1, name: "Mrs. Adaobi Okafor", initials: "AO", rating: 5, date: "12 Jun 2026", session: "WAEC Mathematics Prep", text: "Exceptional teacher! My daughter went from failing maths to scoring an A1 in WAEC. Mr. Olawale breaks down every step patiently and checks understanding before moving on. Highly recommended." },
  { id: 2, name: "Mr. Emeka Nwosu", initials: "EN", rating: 5, date: "3 Jun 2026", session: "Physics — Mechanics", text: "Best physics tutor I have ever encountered. He explains concepts with real-world examples and makes sure you understand the 'why' before the 'how'. My son's confidence has completely transformed." },
  { id: 3, name: "Miss Temi Oladele", initials: "TO", rating: 4, date: "28 May 2026", session: "Further Mathematics", text: "Very thorough and professional. The session started exactly on time. Would have given 5 stars but the internet connection cut out briefly in the second hour. Content was excellent though." },
  { id: 4, name: "Alhaji Usman Abdullahi", initials: "UA", rating: 5, date: "15 May 2026", session: "JAMB Mathematics", text: "My son scored 98/100 in mathematics in JAMB after 8 sessions with Mr. Olawale. He gives you the shortcuts and mental models that textbooks don't. Worth every naira." },
  { id: 5, name: "Mrs. Grace Adeleke", initials: "GA", rating: 4, date: "2 May 2026", session: "SS2 Physics", text: "Good teacher who clearly knows his subject. The booking process was smooth and the session room worked perfectly. My daughter is much more confident with physics now." },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`${cls} ${i <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
      ))}
    </span>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(0)}
          className="focus:outline-none"
        >
          <Star className={`h-7 w-7 transition-colors ${i <= (hovered || value) ? "fill-yellow-400 text-yellow-400" : "text-gray-300 hover:text-yellow-300"}`} />
        </button>
      ))}
    </div>
  );
}

// ── Payment modal stages ──────────────────────────────────────────────────────

type BookingInfo = {
  date: Date;
  time: string;
  timeLabel: string;
  duration: typeof DURATIONS[0];
  subject: string;
  notes: string;
};

type PaymentStage = "form" | "processing" | "success" | "failed";

function PaymentModal({
  booking,
  onClose,
  onSuccess,
}: {
  booking: BookingInfo;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [stage, setStage] = useState<PaymentStage>("form");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const dateStr = booking.date.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function formatCardNumber(v: string) {
    return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  }

  function formatExpiry(v: string) {
    const digits = v.replace(/\D/g, "").slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  }

  function validate() {
    const e: Record<string, string> = {};
    if (card.number.replace(/\s/g, "").length < 16) e.number = "Enter a valid 16-digit card number";
    if (card.expiry.length < 5) e.expiry = "Enter expiry as MM/YY";
    if (card.cvv.length < 3) e.cvv = "Enter 3-digit CVV";
    if (!card.name.trim()) e.name = "Cardholder name is required";
    return e;
  }

  function handlePay() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setStage("processing");
    // Simulate Paystack processing — randomly succeed or succeed (demo always succeeds with low probability of fail for demo)
    setTimeout(() => {
      setStage(Math.random() > 0.2 ? "success" : "failed");
    }, 2800);
  }

  function handleRetry() {
    setCard({ number: "", expiry: "", cvv: "", name: "" });
    setStage("form");
  }

  return (
    <Dialog.Root open onOpenChange={stage === "processing" ? undefined : onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
        >
          {stage === "form" && (
            <>
              {/* Paystack-style header */}
              <div className="bg-gradient-to-r from-green-700 to-green-600 px-6 py-5 text-white">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 opacity-80" />
                    <span className="text-sm font-medium opacity-90">Secured by Paystack</span>
                  </div>
                  <button onClick={onClose} className="opacity-70 hover:opacity-100">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <Dialog.Title className="text-xl font-bold">Pay ₦{booking.duration.price.toLocaleString()}</Dialog.Title>
                <p className="text-green-100 text-sm mt-0.5">
                  Session with {TEACHER.name} · {booking.timeLabel} · {dateStr}
                </p>
              </div>

              <div className="p-6 space-y-4">
                {/* Session summary */}
                <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1.5">
                  <div className="flex justify-between text-gray-600"><span>Duration</span><span className="font-medium text-gray-900">{booking.duration.label}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Subject</span><span className="font-medium text-gray-900">{booking.subject}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Held in escrow</span><span className="font-medium text-green-700">Released after session</span></div>
                  <div className="border-t border-gray-200 pt-1.5 mt-1.5 flex justify-between font-semibold text-gray-900">
                    <span>Total</span><span>₦{booking.duration.price.toLocaleString()}</span>
                  </div>
                </div>

                {/* Card form */}
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Card Number</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-mono ${errors.number ? "border-red-400 bg-red-50" : "border-gray-200"}`}
                        placeholder="0000 0000 0000 0000"
                        value={card.number}
                        onChange={e => setCard(p => ({ ...p, number: formatCardNumber(e.target.value) }))}
                      />
                    </div>
                    {errors.number && <p className="text-xs text-red-500 mt-0.5">{errors.number}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">Expiry</label>
                      <input
                        className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-mono ${errors.expiry ? "border-red-400 bg-red-50" : "border-gray-200"}`}
                        placeholder="MM/YY"
                        value={card.expiry}
                        onChange={e => setCard(p => ({ ...p, expiry: formatExpiry(e.target.value) }))}
                      />
                      {errors.expiry && <p className="text-xs text-red-500 mt-0.5">{errors.expiry}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">CVV</label>
                      <input
                        className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-mono ${errors.cvv ? "border-red-400 bg-red-50" : "border-gray-200"}`}
                        placeholder="123"
                        maxLength={4}
                        value={card.cvv}
                        onChange={e => setCard(p => ({ ...p, cvv: e.target.value.replace(/\D/g, "") }))}
                      />
                      {errors.cvv && <p className="text-xs text-red-500 mt-0.5">{errors.cvv}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Cardholder Name</label>
                    <input
                      className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.name ? "border-red-400 bg-red-50" : "border-gray-200"}`}
                      placeholder="As it appears on card"
                      value={card.name}
                      onChange={e => setCard(p => ({ ...p, name: e.target.value }))}
                    />
                    {errors.name && <p className="text-xs text-red-500 mt-0.5">{errors.name}</p>}
                  </div>
                </div>

                <Button onClick={handlePay} className="w-full bg-green-600 hover:bg-green-700 h-11 text-base font-semibold">
                  <Lock className="h-4 w-4 mr-2" />Pay ₦{booking.duration.price.toLocaleString()}
                </Button>

                <p className="text-xs text-center text-gray-400">
                  Your payment is held in escrow and only released to the teacher after your session is completed.
                </p>
              </div>
            </>
          )}

          {stage === "processing" && (
            <div className="p-10 text-center">
              <Loader2 className="h-14 w-14 text-green-600 animate-spin mx-auto mb-5" />
              <Dialog.Title className="text-xl font-bold text-gray-900 mb-2">Processing Payment</Dialog.Title>
              <p className="text-gray-500">Securely charging your card via Paystack…</p>
              <p className="text-xs text-gray-400 mt-3">Do not close this window.</p>
            </div>
          )}

          {stage === "success" && (
            <div className="p-8 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <Dialog.Title className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</Dialog.Title>
              <p className="text-gray-600 mb-6">Your session has been booked and payment is held securely in escrow.</p>

              <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-left space-y-2 mb-6">
                <div className="flex justify-between"><span className="text-gray-500">Teacher</span><span className="font-medium">{TEACHER.name}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Date</span><span className="font-medium">{booking.date.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Time</span><span className="font-medium">{booking.timeLabel}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Duration</span><span className="font-medium">{booking.duration.label}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Subject</span><span className="font-medium">{booking.subject}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Amount paid</span><span className="font-semibold text-green-700">₦{booking.duration.price.toLocaleString()}</span></div>
              </div>

              <p className="text-xs text-gray-500 mb-6">You will receive a confirmation email with your session link. The teacher has been notified.</p>

              <div className="flex gap-3">
                <Button variant="outline" onClick={onClose} className="flex-1">Back to Profile</Button>
                <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => { onSuccess(); onClose(); }}>
                  Go to Dashboard
                </Button>
              </div>
            </div>
          )}

          {stage === "failed" && (
            <div className="p-8 text-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
                <AlertCircle className="h-10 w-10 text-red-600" />
              </div>
              <Dialog.Title className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</Dialog.Title>
              <p className="text-gray-600 mb-2">We could not process your payment. Your card was not charged.</p>
              <p className="text-sm text-gray-500 mb-6">This could be due to insufficient funds, an incorrect card detail, or your bank declining the transaction.</p>

              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-left mb-6">
                <p className="font-medium text-red-700">Common causes:</p>
                <ul className="list-disc list-inside text-red-600 mt-1 space-y-0.5">
                  <li>Insufficient account balance</li>
                  <li>Card not enabled for online payments</li>
                  <li>Incorrect CVV or expiry date</li>
                  <li>Bank transaction limit exceeded</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
                <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleRetry}>
                  Try Again
                </Button>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ── Review Write Modal ────────────────────────────────────────────────────────

function WriteReviewModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (r: { rating: number; text: string; session: string }) => void }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [session, setSession] = useState("Mathematics Tutoring");
  const [error, setError] = useState("");

  function handleSubmit() {
    if (rating === 0) { setError("Please select a star rating."); return; }
    if (text.trim().length < 20) { setError("Please write at least 20 characters in your review."); return; }
    onSubmit({ rating, text, session });
  }

  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg bg-white rounded-2xl shadow-2xl"
        >
          <div className="p-6">
            <div className="flex items-start justify-between mb-5">
              <div>
                <Dialog.Title className="text-xl font-bold text-gray-900">Write a Review</Dialog.Title>
                <p className="text-sm text-gray-500 mt-0.5">Share your experience with {TEACHER.name}</p>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="h-5 w-5" /></button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Your Rating *</label>
                <StarPicker value={rating} onChange={setRating} />
                {rating > 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating]}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Session Topic</label>
                <input
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  value={session}
                  onChange={e => setSession(e.target.value)}
                  placeholder="e.g. WAEC Mathematics Revision"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Your Review *</label>
                <textarea
                  rows={4}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  placeholder="Describe your experience — what did the teacher do well? How did it help your child?"
                  value={text}
                  onChange={e => setText(e.target.value)}
                />
                <p className="text-xs text-gray-400 mt-0.5">{text.length} characters (minimum 20)</p>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />{error}
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
                <Button onClick={handleSubmit} className="flex-1 bg-green-600 hover:bg-green-700">
                  <Send className="h-4 w-4 mr-2" />Submit Review
                </Button>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ── Booking Sidebar ───────────────────────────────────────────────────────────

function BookingSidebar({ onConfirm }: { onConfirm: (info: BookingInfo) => void }) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState(DURATIONS[0]);
  const [subject, setSubject] = useState(TEACHER.subjects[0]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  function handleBook() {
    if (!date) { setError("Please select a date."); return; }
    if (!selectedTime) { setError("Please select a time slot."); return; }
    setError("");
    const slot = TIME_SLOTS.find(s => s.value === selectedTime)!;
    onConfirm({ date, time: selectedTime, timeLabel: slot.label, duration: selectedDuration, subject, notes });
  }

  return (
    <Card className="sticky top-4 border border-gray-200 shadow-sm">
      <div className="bg-gradient-to-r from-green-700 to-green-600 px-5 py-4 rounded-t-lg">
        <p className="text-white text-sm font-medium opacity-90 mb-0.5">Session Rate</p>
        <p className="text-white text-3xl font-bold">₦{TEACHER.hourlyRate.toLocaleString()}<span className="text-lg font-normal opacity-80"> /hr</span></p>
      </div>

      <CardContent className="p-5 space-y-5">
        {/* Date */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5"><CalendarIcon className="h-4 w-4 text-green-600" />Select Date</p>
          <Calendar
            mode="single"
            selected={date}
            onSelect={d => { setDate(d); setSelectedTime(null); }}
            className="rounded-lg border border-gray-200 w-full"
            disabled={d => d < new Date(new Date().setHours(0, 0, 0, 0))}
          />
        </div>

        {/* Time slots */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5"><Clock className="h-4 w-4 text-green-600" />Select Time</p>
          <div className="grid grid-cols-2 gap-2">
            {TIME_SLOTS.map(slot => {
              const unavailable = UNAVAILABLE_SLOTS.includes(slot.value);
              const selected = selectedTime === slot.value;
              return (
                <button
                  key={slot.value}
                  disabled={unavailable}
                  onClick={() => setSelectedTime(slot.value)}
                  className={`text-sm py-2 px-3 rounded-lg border transition-all font-medium
                    ${unavailable ? "border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed" : ""}
                    ${selected && !unavailable ? "border-green-600 bg-green-600 text-white shadow-sm" : ""}
                    ${!selected && !unavailable ? "border-gray-200 text-gray-700 hover:border-green-400 hover:bg-green-50" : ""}
                  `}
                >
                  {slot.label}
                  {unavailable && <span className="text-[10px] ml-1 opacity-70">Booked</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Duration */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Duration</p>
          <div className="space-y-2">
            {DURATIONS.map(d => (
              <button
                key={d.value}
                onClick={() => setSelectedDuration(d)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm transition-all
                  ${selectedDuration.value === d.value ? "border-green-600 bg-green-50 text-green-700 font-medium" : "border-gray-200 text-gray-700 hover:border-gray-300"}`}
              >
                <span>{d.label}</span>
                <span className="font-semibold">₦{d.price.toLocaleString()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Subject */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Subject</p>
          <div className="grid grid-cols-2 gap-2">
            {TEACHER.subjects.map(s => (
              <button
                key={s}
                onClick={() => setSubject(s)}
                className={`text-sm py-2 px-3 rounded-lg border transition-all
                  ${subject === s ? "border-green-600 bg-green-600 text-white" : "border-gray-200 text-gray-700 hover:border-green-400"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Topic / Notes <span className="text-gray-400 font-normal">(optional)</span></p>
          <textarea
            rows={3}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            placeholder="e.g. Algebra, trigonometry revision, WAEC past questions..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />{error}
          </div>
        )}

        <Button onClick={handleBook} className="w-full bg-green-600 hover:bg-green-700 h-11 text-base font-semibold">
          <Lock className="h-4 w-4 mr-2" />Proceed to Payment
        </Button>

        <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1"><Shield className="h-3 w-3" />Escrow protected</span>
          <span className="flex items-center gap-1"><Lock className="h-3 w-3" />SSL encrypted</span>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function TeacherProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingRef = useRef<HTMLDivElement>(null);
  const [bookingInfo, setBookingInfo] = useState<BookingInfo | null>(null);

  useEffect(() => {
    if (searchParams.get("book") === "1" && bookingRef.current) {
      setTimeout(() => bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    }
  }, [searchParams]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const avgRating = (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1);
  const ratingCounts = [5, 4, 3, 2, 1].map(n => ({
    n,
    count: reviews.filter(r => r.rating === n).length,
    pct: Math.round((reviews.filter(r => r.rating === n).length / reviews.length) * 100),
  }));

  function handleReviewSubmit(r: { rating: number; text: string; session: string }) {
    const newReview = {
      id: reviews.length + 1,
      name: "You",
      initials: "YO",
      rating: r.rating,
      date: new Date().toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }),
      session: r.session,
      text: r.text,
    };
    setReviews(prev => [newReview, ...prev]);
    setShowReviewModal(false);
    setReviewSuccess(true);
    setTimeout(() => setReviewSuccess(false), 4000);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4">
          <Link to="/find-teachers" className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-green-600" />
            <span className="font-bold text-lg">NaijaTeachers</span>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Button variant="outline" size="sm" className="mb-6" asChild>
          <Link to="/find-teachers">← Back to Search</Link>
        </Button>

        {reviewSuccess && (
          <div className="mb-4 flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm font-medium">
            <CheckCircle className="h-4 w-4 flex-shrink-0" />
            Your review has been submitted. Thank you!
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Teacher info + tabs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile card */}
            <Card className="border border-gray-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex gap-5 mb-5">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                    {TEACHER.initials}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h1 className="text-2xl font-bold">{TEACHER.name}</h1>
                      {TEACHER.verified && (
                        <Badge className="bg-green-600 text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />Verified
                        </Badge>
                      )}
                      <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-medium">
                        <Award className="h-3 w-3" />{TEACHER.badge}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{TEACHER.location}</span>
                      <span className="flex items-center gap-1.5">
                        <StarRating rating={Math.round(TEACHER.rating)} />
                        <span className="font-semibold text-gray-800">{TEACHER.rating}</span>
                        <span className="text-gray-500">({TEACHER.reviews} reviews)</span>
                      </span>
                      <span className="flex items-center gap-1"><Video className="h-3.5 w-3.5" />{TEACHER.sessionsCompleted} sessions</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {TEACHER.subjects.map(s => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>)}
                      {TEACHER.grades.map(g => <Badge key={g} variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">{g}</Badge>)}
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1.5">About</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{TEACHER.bio}</p>
                </div>

                {/* Availability tags */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {TEACHER.availableDays.map(d => (
                    <span key={d} className="text-xs bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full font-medium">{d}</span>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="qualifications">
              <TabsList>
                <TabsTrigger value="qualifications">Qualifications</TabsTrigger>
                <TabsTrigger value="courses">Courses</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="qualifications" className="mt-4">
                <Card className="border border-gray-200">
                  <CardHeader><CardTitle className="text-base">Qualifications & Certifications</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {TEACHER.qualifications.map((q, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-800">{q}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="courses" className="mt-4 space-y-3">
                {TEACHER.courses.map((course, i) => (
                  <Card key={i} className="border border-gray-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-1">{course.title}</h4>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{course.enrollments} students</span>
                            <span className="flex items-center gap-1.5"><StarRating rating={Math.round(course.rating)} />{course.rating}</span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/course/${i + 1}`}>View Course</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="reviews" className="mt-4">
                <Card className="border border-gray-200">
                  <CardContent className="p-6">
                    {/* Rating summary */}
                    <div className="flex gap-8 items-center mb-6 pb-6 border-b border-gray-100">
                      <div className="text-center flex-shrink-0">
                        <p className="text-6xl font-bold text-gray-900">{avgRating}</p>
                        <StarRating rating={Math.round(parseFloat(avgRating))} size="lg" />
                        <p className="text-sm text-gray-500 mt-1">{reviews.length} reviews</p>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        {ratingCounts.map(r => (
                          <div key={r.n} className="flex items-center gap-2">
                            <span className="text-xs text-gray-600 w-4">{r.n}</span>
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div className="bg-yellow-400 h-2 rounded-full transition-all" style={{ width: `${r.pct}%` }} />
                            </div>
                            <span className="text-xs text-gray-500 w-8 text-right">{r.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900">Student Reviews</h3>
                      <Button size="sm" onClick={() => setShowReviewModal(true)} className="bg-green-600 hover:bg-green-700">
                        Write a Review
                      </Button>
                    </div>

                    <div className="space-y-5">
                      {reviews.map(r => (
                        <div key={r.id} className="border-b border-gray-100 pb-5 last:border-0 last:pb-0">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {r.initials}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <span className="font-semibold text-sm text-gray-900">{r.name}</span>
                                <StarRating rating={r.rating} />
                                <span className="text-xs text-gray-400">{r.date}</span>
                              </div>
                              <p className="text-xs text-gray-500 mb-1.5 flex items-center gap-1"><Video className="h-3 w-3" />Session: {r.session}</p>
                              <p className="text-sm text-gray-700 leading-relaxed">{r.text}</p>
                              <button className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mt-2 transition-colors">
                                <ThumbsUp className="h-3 w-3" />Helpful
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right: Booking sidebar */}
          <div className="lg:col-span-1" ref={bookingRef}>
            <BookingSidebar onConfirm={info => setBookingInfo(info)} />
          </div>
        </div>
      </div>

      {/* Booking payment modal */}
      {bookingInfo && (
        <PaymentModal
          booking={bookingInfo}
          onClose={() => setBookingInfo(null)}
          onSuccess={() => navigate("/parent-dashboard")}
        />
      )}

      {/* Write review modal */}
      {showReviewModal && (
        <WriteReviewModal
          onClose={() => setShowReviewModal(false)}
          onSubmit={handleReviewSubmit}
        />
      )}
    </div>
  );
}
