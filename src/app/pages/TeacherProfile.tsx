import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Calendar } from "../components/ui/calendar";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Star, MapPin, CheckCircle, Video, BookOpen,
  Calendar as CalendarIcon, X, Lock,
  Clock, AlertCircle, Loader2, Send, Award, Shield, User
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import { useApi } from "../../hooks/useApi";
import { api, completeCheckout, getSessionUser } from "../../lib/apiClient";
import { usePlatformConfig } from "../../lib/platform";

type Teacher = {
  id: string; name: string; initials: string; avatarUrl?: string | null; verified: boolean; badge: string; location: string; rating: number; reviews: number;
  sessionsCompleted: number; hourlyRate: number; bio: string; subjects: string[]; grades: string[]; qualifications: string[];
  courses: { id: string; title: string; enrollments: number; rating: number }[]; availableDays: string[];
  reviewList: { id: string; name: string; initials: string; rating: number; date: string; session: string; text: string }[];
};

type Slot = { value: string; label: string; available: boolean; booked: boolean };

const DURATIONS = [1, 1.5, 2].map(h => ({ value: h, label: h === 1 ? "1 hour" : `${h} hours` }));

/** YYYY-MM-DD in the browser's local calendar (sessions are scheduled in Lagos time) */
const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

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

// ── Payment modal ─────────────────────────────────────────────────────────────

type BookingInfo = {
  date: Date;
  time: string;
  timeLabel: string;
  durationHours: number;
  price: number;
  subject: string;
  notes: string;
  studentId: string;
  childName: string;
};

type PaymentStage = "form" | "processing" | "success" | "failed";

function PaymentModal({
  teacher,
  booking,
  onClose,
  onSuccess,
}: {
  teacher: Teacher;
  booking: BookingInfo;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [stage, setStage] = useState<PaymentStage>("form");
  const [error, setError] = useState("");
  const config = usePlatformConfig();
  const hold = config ? `${config.escrowHoldHours} hours` : "a short hold period";

  const dateStr = booking.date.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  async function handlePay() {
    setStage("processing");
    setError("");
    try {
      const checkout = await api.post("/sessions", {
        teacherId: teacher.id, studentId: booking.studentId, date: isoDate(booking.date), time: booking.time,
        durationHours: booking.durationHours, subject: booking.subject, notes: booking.notes || undefined,
      });
      const result = await completeCheckout(checkout, "/parent-dashboard");
      setStage(result.status === "successful" ? "success" : "failed");
    } catch (e: any) {
      setError(e.message);
      setStage("failed");
    }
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
                <Dialog.Title className="text-xl font-bold">Pay ₦{booking.price.toLocaleString()}</Dialog.Title>
                <p className="text-green-100 text-sm mt-0.5">
                  Session with {teacher.name} · {booking.timeLabel} · {dateStr}
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1.5">
                  <div className="flex justify-between text-gray-600"><span>Student</span><span className="font-medium text-gray-900">{booking.childName}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Duration</span><span className="font-medium text-gray-900">{DURATIONS.find(d => d.value === booking.durationHours)?.label}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Subject</span><span className="font-medium text-gray-900">{booking.subject}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Held in escrow</span><span className="font-medium text-green-700">Released {hold} after the session</span></div>
                  <div className="border-t border-gray-200 pt-1.5 mt-1.5 flex justify-between font-semibold text-gray-900">
                    <span>Total</span><span>₦{booking.price.toLocaleString()}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-500">
                  You will be redirected to Paystack to enter your card or bank details securely.
                  {config?.testMode && <span className="block mt-1 text-amber-700">Paystack test mode — use a Paystack test card.</span>}
                </p>

                <Button onClick={handlePay} className="w-full bg-green-600 hover:bg-green-700 h-11 text-base font-semibold">
                  <Lock className="h-4 w-4 mr-2" />Continue to Paystack · ₦{booking.price.toLocaleString()}
                </Button>

                <p className="text-xs text-center text-gray-400">
                  Your payment is held in escrow and released to the teacher {hold} after the session is completed, unless you raise a dispute.
                </p>
              </div>
            </>
          )}

          {stage === "processing" && (
            <div className="p-10 text-center">
              <Loader2 className="h-14 w-14 text-green-600 animate-spin mx-auto mb-5" />
              <Dialog.Title className="text-xl font-bold text-gray-900 mb-2">Opening Paystack</Dialog.Title>
              <p className="text-gray-500">Reserving your slot and taking you to the secure payment page…</p>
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
                <div className="flex justify-between"><span className="text-gray-500">Teacher</span><span className="font-medium">{teacher.name}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Student</span><span className="font-medium">{booking.childName}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Date</span><span className="font-medium">{booking.date.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Time</span><span className="font-medium">{booking.timeLabel}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Subject</span><span className="font-medium">{booking.subject}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Amount paid</span><span className="font-semibold text-green-700">₦{booking.price.toLocaleString()}</span></div>
              </div>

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
              <Dialog.Title className="text-2xl font-bold text-gray-900 mb-2">Booking Failed</Dialog.Title>
              <p className="text-gray-600 mb-6">{error || "We could not complete your payment. You have not been charged."}</p>
              <div className="flex gap-3">
                <Button variant="outline" onClick={onClose} className="flex-1">Close</Button>
                <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => setStage("form")}>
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

function WriteReviewModal({ teacher, onClose, onSubmitted }: { teacher: Teacher; onClose: () => void; onSubmitted: () => void }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [session, setSession] = useState(teacher.subjects[0] ? `${teacher.subjects[0]} Tutoring` : "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    if (rating === 0) { setError("Please select a star rating."); return; }
    if (text.trim().length < 20) { setError("Please write at least 20 characters in your review."); return; }
    setSaving(true);
    try {
      await api.post(`/teachers/${teacher.id}/reviews`, { rating, text, topic: session || undefined });
      onSubmitted();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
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
                <p className="text-sm text-gray-500 mt-0.5">Share your experience with {teacher.name}</p>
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
                <Button onClick={handleSubmit} disabled={saving} className="flex-1 bg-green-600 hover:bg-green-700">
                  <Send className="h-4 w-4 mr-2" />{saving ? "Submitting…" : "Submit Review"}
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

function BookingSidebar({ teacher, onConfirm }: { teacher: Teacher; onConfirm: (info: BookingInfo) => void }) {
  const navigate = useNavigate();
  const user = getSessionUser();
  const isParent = user?.role.toLowerCase() === "parent";
  const { data: parentData } = useApi<any>(isParent ? "/parent/dashboard" : null);
  const children: { id: string; name: string }[] = parentData?.children || [];

  const [date, setDate] = useState<Date | undefined>(new Date());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [durationHours, setDurationHours] = useState(1);
  const [subject, setSubject] = useState(teacher.subjects[0]);
  const [studentId, setStudentId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (!studentId && children[0]) setStudentId(children[0].id); }, [children, studentId]);

  useEffect(() => {
    if (!date) return;
    setLoadingSlots(true);
    api.get<{ slots: Slot[] }>(`/teachers/${teacher.id}/slots?date=${isoDate(date)}`)
      .then(r => setSlots(r.slots))
      .catch(e => setError(e.message))
      .finally(() => setLoadingSlots(false));
  }, [date, teacher.id]);

  function handleBook() {
    if (!user) { navigate(`/login?next=${encodeURIComponent(`/teacher/${teacher.id}?book=1`)}`); return; }
    if (!isParent) { setError("Only parent accounts can book sessions."); return; }
    if (!children.length) { setError("Add a child on your dashboard before booking."); return; }
    if (!date) { setError("Please select a date."); return; }
    if (!selectedTime) { setError("Please select a time slot."); return; }
    setError("");
    const slot = slots.find(s => s.value === selectedTime)!;
    const child = children.find(c => c.id === studentId)!;
    onConfirm({ date, time: selectedTime, timeLabel: slot.label, durationHours, price: Math.round(teacher.hourlyRate * durationHours), subject, notes, studentId, childName: child.name });
  }

  const openSlots = slots.filter(s => s.available).length;

  return (
    <Card className="sticky top-4 border border-gray-200 shadow-sm">
      <div className="bg-gradient-to-r from-green-700 to-green-600 px-5 py-4 rounded-t-lg">
        <p className="text-white text-sm font-medium opacity-90 mb-0.5">Session Rate</p>
        <p className="text-white text-3xl font-bold">₦{teacher.hourlyRate.toLocaleString()}<span className="text-lg font-normal opacity-80"> /hr</span></p>
      </div>

      <CardContent className="p-5 space-y-5">
        {isParent && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5"><User className="h-4 w-4 text-green-600" />Session For</p>
            {children.length ? (
              <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white" value={studentId} onChange={e => setStudentId(e.target.value)}>
                {children.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            ) : (
              <p className="text-xs text-gray-500">No children yet — <Link to="/parent-dashboard" className="text-green-700 underline">add a child</Link> first.</p>
            )}
          </div>
        )}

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
          <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5"><Clock className="h-4 w-4 text-green-600" />Select Time <span className="font-normal text-gray-400 text-xs">(Lagos time)</span></p>
          {loadingSlots ? <p className="text-xs text-gray-400">Checking availability…</p> : openSlots === 0 && <p className="text-xs text-gray-500 mb-2">No open slots on this day. Try another date.</p>}
          <div className="grid grid-cols-2 gap-2">
            {slots.map(slot => {
              const unavailable = !slot.available;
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
                  {slot.booked && <span className="text-[10px] ml-1 opacity-70">Booked</span>}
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
                onClick={() => setDurationHours(d.value)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm transition-all
                  ${durationHours === d.value ? "border-green-600 bg-green-50 text-green-700 font-medium" : "border-gray-200 text-gray-700 hover:border-gray-300"}`}
              >
                <span>{d.label}</span>
                <span className="font-semibold">₦{Math.round(teacher.hourlyRate * d.value).toLocaleString()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Subject */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Subject</p>
          <div className="grid grid-cols-2 gap-2">
            {teacher.subjects.map(s => (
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
          <Lock className="h-4 w-4 mr-2" />{user ? "Proceed to Payment" : "Sign in to Book"}
        </Button>

        <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1"><Shield className="h-3 w-3" />Escrow protected</span>
          <span className="flex items-center gap-1"><Lock className="h-3 w-3" />Payments processed securely by Paystack</span>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function TeacherProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const bookingRef = useRef<HTMLDivElement>(null);
  const [bookingInfo, setBookingInfo] = useState<BookingInfo | null>(null);
  const { data: teacher, isLoading, error, refetch } = useApi<Teacher>(`/teachers/${id}`);
  const [tab, setTab] = useState(searchParams.get("review") === "1" ? "reviews" : "qualifications");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    if (searchParams.get("book") === "1" && bookingRef.current) {
      setTimeout(() => bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    }
    if (searchParams.get("review") === "1" && teacher) {
      setShowReviewModal(true);
      // Open once; otherwise the modal reappears when the profile reloads after submitting
      setSearchParams(prev => { prev.delete("review"); return prev; }, { replace: true });
    }
  }, [searchParams, teacher]);

  if (isLoading) return <div className="min-h-screen bg-gray-50"><Navbar /><p className="text-center text-gray-500 py-20">Loading teacher…</p></div>;
  if (error || !teacher) return <div className="min-h-screen bg-gray-50"><Navbar /><p className="text-center text-gray-500 py-20">{error?.message || "Teacher not found"}</p></div>;

  const reviews = teacher.reviewList;
  const avgRating = teacher.reviews ? teacher.rating.toFixed(1) : null;
  const ratingCounts = [5, 4, 3, 2, 1].map(n => ({
    n,
    count: reviews.filter(r => r.rating === n).length,
    pct: reviews.length ? Math.round((reviews.filter(r => r.rating === n).length / reviews.length) * 100) : 0,
  }));

  function handleReviewSubmitted() {
    setShowReviewModal(false);
    setReviewSuccess(true);
    refetch();
    setTimeout(() => setReviewSuccess(false), 4000);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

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
            <Card className="border border-gray-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex gap-5 mb-5">
                  {teacher.avatarUrl ? (
                    <img src={teacher.avatarUrl} alt={teacher.name} className="w-24 h-24 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                      {teacher.initials}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h1 className="text-2xl font-bold">{teacher.name}</h1>
                      {teacher.verified && (
                        <Badge className="bg-green-600 text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />Verified
                        </Badge>
                      )}
                      {teacher.reviews > 0 && teacher.badge !== "None" && (
                        <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-medium" title="Based on the number of family reviews">
                          <Award className="h-3 w-3" />{teacher.badge}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                      {teacher.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{teacher.location}</span>}
                      <span className="flex items-center gap-1.5">
                        <StarRating rating={Math.round(teacher.rating)} />
                        <span className="font-semibold text-gray-800">{teacher.reviews ? teacher.rating : "New"}</span>
                        {teacher.reviews > 0 && <span className="text-gray-500">({teacher.reviews} review{teacher.reviews === 1 ? "" : "s"})</span>}
                      </span>
                      <span className="flex items-center gap-1"><Video className="h-3.5 w-3.5" />{teacher.sessionsCompleted} sessions</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {teacher.subjects.map(s => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>)}
                      {teacher.grades.map(g => <Badge key={g} variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">{g}</Badge>)}
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1.5">About</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{teacher.bio || "This teacher hasn't written an introduction yet."}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {teacher.availableDays.map(d => (
                    <span key={d} className="text-xs bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full font-medium">{d}</span>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Tabs value={tab} onValueChange={setTab}>
              <TabsList>
                <TabsTrigger value="qualifications">Qualifications</TabsTrigger>
                <TabsTrigger value="courses">Courses ({teacher.courses.length})</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({teacher.reviews})</TabsTrigger>
              </TabsList>

              <TabsContent value="qualifications" className="mt-4">
                <Card className="border border-gray-200">
                  <CardHeader><CardTitle className="text-base">Qualifications & Certifications</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {teacher.qualifications.length === 0 && <p className="text-sm text-gray-500">No qualifications listed.</p>}
                    {teacher.qualifications.map((q, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-800">{q}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="courses" className="mt-4 space-y-3">
                {teacher.courses.length === 0 && <p className="text-sm text-gray-500">No published courses yet.</p>}
                {teacher.courses.map(course => (
                  <Card key={course.id} className="border border-gray-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-1">{course.title}</h4>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{course.enrollments} enrolment{course.enrollments === 1 ? "" : "s"}</span>
                            <span className="flex items-center gap-1.5"><StarRating rating={Math.round(course.rating)} />{course.rating || "New"}</span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/course/${course.id}`}>View Course</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="reviews" className="mt-4">
                <Card className="border border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex gap-8 items-center mb-6 pb-6 border-b border-gray-100">
                      <div className="text-center flex-shrink-0">
                        <p className="text-6xl font-bold text-gray-900">{avgRating ?? "—"}</p>
                        <StarRating rating={Math.round(teacher.rating)} size="lg" />
                        <p className="text-sm text-gray-500 mt-1">{teacher.reviews} review{teacher.reviews === 1 ? "" : "s"}</p>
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
                      <h3 className="font-semibold text-gray-900">Family Reviews</h3>
                      <Button size="sm" onClick={() => getSessionUser() ? setShowReviewModal(true) : navigate(`/login?next=${encodeURIComponent(`/teacher/${teacher.id}?review=1`)}`)} className="bg-green-600 hover:bg-green-700">
                        Write a Review
                      </Button>
                    </div>

                    <div className="space-y-5">
                      {reviews.length === 0 && <p className="text-sm text-gray-500">No reviews yet. Families can review a teacher after a completed session.</p>}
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

          <div className="lg:col-span-1" ref={bookingRef}>
            <BookingSidebar teacher={teacher} onConfirm={info => setBookingInfo(info)} />
          </div>
        </div>
      </div>

      {bookingInfo && (
        <PaymentModal
          teacher={teacher}
          booking={bookingInfo}
          onClose={() => setBookingInfo(null)}
          onSuccess={() => navigate("/parent-dashboard")}
        />
      )}

      {showReviewModal && (
        <WriteReviewModal
          teacher={teacher}
          onClose={() => setShowReviewModal(false)}
          onSubmitted={handleReviewSubmitted}
        />
      )}
    </div>
  );
}
