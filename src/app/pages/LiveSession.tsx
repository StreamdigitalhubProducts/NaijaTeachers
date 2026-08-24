import { useNavigate, useSearchParams } from "react-router";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner";
import { useState } from "react";
import {
  Video, Mic, MicOff, VideoOff, Monitor, MessageSquare, Users,
  Clock, X, PhoneOff, UserPlus, Eye,
} from "lucide-react";

const SESSION = {
  student: "Chidera A.",
  studentInitials: "CA",
  teacher: "Mr. Ade Olawale",
  teacherInitials: "AO",
  parent: "Mrs. Adebayo",
  parentInitials: "MA",
  subject: "Mathematics",
  duration: "60 mins",
};

// ── Shared participant tile ───────────────────────────────────────────────────

type TileProps = {
  initials: string;
  name: string;
  label: string;
  gradient: string;
  badgeColor: string;
  pulseDot?: string;
};

function ParticipantTile({ initials, name, label, gradient, badgeColor, pulseDot }: TileProps) {
  return (
    <div className={`w-40 h-28 bg-gray-700 rounded-lg overflow-hidden border-2 ${badgeColor.replace("bg-", "border-").replace("-700", "-600/60")} flex items-center justify-center relative`}>
      <div className="text-center">
        <div className={`w-12 h-12 rounded-full ${gradient} flex items-center justify-center text-white font-bold mx-auto mb-1`}>
          {initials}
        </div>
        <p className="text-white text-xs font-semibold">{name}</p>
        <Badge className={`mt-1 ${badgeColor} text-[10px] px-1 py-0`}>{label}</Badge>
      </div>
      {pulseDot && (
        <div className="absolute bottom-1 right-1">
          <span className={`w-2 h-2 rounded-full ${pulseDot} block animate-pulse`} />
        </div>
      )}
    </div>
  );
}

// ── Role-specific main spotlight ──────────────────────────────────────────────

function TeacherSpotlight({ camOn }: { camOn: boolean }) {
  return (
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
      <div className="text-center select-none">
        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center text-white text-4xl font-bold mb-3 mx-auto ring-4 ring-green-500/40">
          {SESSION.teacherInitials}
        </div>
        <p className="text-white text-xl font-semibold">{SESSION.teacher}</p>
        <Badge className="mt-2 bg-green-700 text-xs">Teacher</Badge>
        <p className={`text-xs mt-1.5 ${camOn ? "text-green-400" : "text-gray-500"}`}>
          {camOn ? "Camera On" : "Camera Off"}
        </p>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function LiveSession() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = searchParams.get("role") ?? "teacher"; // "teacher" | "student" | "parent"

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  // For teacher view: track whether parent has joined
  const [parentJoined, setParentJoined] = useState(role === "parent");

  const [messages, setMessages] = useState([
    { from: "Teacher", text: "Can you see the whiteboard clearly?", mine: false },
    { from: "Student", text: "Yes, I can see it! Starting from question 3.", mine: false },
    ...(role === "parent" ? [{ from: "System", text: "You have joined as a supervisor. Your microphone is muted.", mine: false }] : []),
  ]);
  const [draft, setDraft] = useState("");

  const myLabel = role === "teacher" ? "Teacher" : role === "parent" ? "Parent" : "Student";

  const handleEndSession = () => {
    const msg = role === "parent" ? "You have left the session." : "Session ended. Redirecting to your dashboard…";
    toast.success(msg);
    setTimeout(() => {
      if (role === "parent") navigate("/parent-dashboard");
      else if (role === "student") navigate("/student-dashboard");
      else navigate("/teacher-dashboard");
    }, 1400);
  };

  const handleSend = () => {
    if (!draft.trim()) return;
    setMessages(prev => [...prev, { from: myLabel, text: draft, mine: true }]);
    setDraft("");
  };

  const participantCount = role === "parent" ? 3 : 2 + (parentJoined ? 1 : 0);

  // ── Parent's sidebar info is different ──
  const sidebarRows =
    role === "parent"
      ? [
          { label: "Teacher", value: SESSION.teacher },
          { label: "Student", value: SESSION.student },
          { label: "Subject", value: SESSION.subject },
          { label: "Duration", value: SESSION.duration },
          { label: "Your role", value: "● Supervising", valueClass: "text-purple-400" },
        ]
      : [
          { label: "Student", value: SESSION.student },
          { label: "Subject", value: SESSION.subject },
          { label: "Duration", value: SESSION.duration },
          {
            label: "Parent",
            value: parentJoined ? "● Watching" : "Not joined",
            valueClass: parentJoined ? "text-purple-400" : "text-gray-500",
          },
        ];

  return (
    <div className="h-screen bg-gray-900 flex flex-col overflow-hidden">

      {/* ── Header ── */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 md:px-6 py-3 flex-shrink-0">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-green-500" />
              <span className="text-white font-semibold hidden sm:block">Live Session</span>
            </div>
            <Badge className="bg-red-600 animate-pulse text-xs">
              <span className="mr-1">●</span>LIVE
            </Badge>
            {role === "parent" && (
              <Badge className="bg-purple-700 text-xs flex items-center gap-1">
                <Eye className="h-3 w-3" />Supervising
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4 text-white text-sm">
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-gray-400" />
              <span className="text-gray-300">{participantCount} participants</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-gray-400" />
              <span className="font-mono text-green-400">23:41</span>
              <span className="text-gray-500">/ {SESSION.duration}</span>
            </div>
            <Badge variant="outline" className="text-white border-gray-600 hidden md:flex">
              {SESSION.subject}
            </Badge>
          </div>

          <button
            onClick={handleEndSession}
            className="text-gray-400 hover:text-white transition-colors"
            title={role === "parent" ? "Leave session" : "End session"}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="flex-1 grid grid-cols-12 gap-3 p-3 min-h-0">

        {/* ── Video area ── */}
        <div className="col-span-12 lg:col-span-9 relative bg-gray-800 rounded-xl overflow-hidden flex flex-col">

          {/* Spotlight — always the teacher */}
          <TeacherSpotlight camOn={role === "teacher" ? camOn : true} />

          {/* Participant tiles — top right corner */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">

            {/* ── TEACHER VIEW ── */}
            {role === "teacher" && (
              <>
                {/* Student tile */}
                <ParticipantTile
                  initials={SESSION.studentInitials}
                  name={SESSION.student}
                  label="Student"
                  gradient="bg-gradient-to-br from-blue-500 to-blue-700"
                  badgeColor="bg-blue-700"
                />
                {/* Parent tile — only when joined */}
                {parentJoined && (
                  <ParticipantTile
                    initials={SESSION.parentInitials}
                    name={SESSION.parent}
                    label="Parent"
                    gradient="bg-gradient-to-br from-purple-500 to-purple-700"
                    badgeColor="bg-purple-700"
                    pulseDot="bg-purple-400"
                  />
                )}
                {/* Invite Parent button — only when not yet joined */}
                {!parentJoined && (
                  <button
                    onClick={() => {
                      setParentJoined(true);
                      toast.success(`${SESSION.parent} has joined to supervise`);
                    }}
                    className="w-40 h-10 bg-gray-700/80 border-2 border-dashed border-gray-500 rounded-lg flex items-center justify-center gap-1.5 text-gray-400 hover:border-purple-500 hover:text-purple-400 transition-colors text-xs"
                  >
                    <UserPlus className="h-3.5 w-3.5" />Invite Parent
                  </button>
                )}
              </>
            )}

            {/* ── STUDENT VIEW ── */}
            {role === "student" && (
              <>
                {/* Student's own tile */}
                <ParticipantTile
                  initials={SESSION.studentInitials}
                  name="You"
                  label="Student"
                  gradient="bg-gradient-to-br from-blue-500 to-blue-700"
                  badgeColor="bg-blue-700"
                  pulseDot="bg-blue-400"
                />
                {/* Parent tile — if parent is supervising */}
                <ParticipantTile
                  initials={SESSION.parentInitials}
                  name={SESSION.parent}
                  label="Parent"
                  gradient="bg-gradient-to-br from-purple-500 to-purple-700"
                  badgeColor="bg-purple-700"
                  pulseDot="bg-purple-400"
                />
              </>
            )}

            {/* ── PARENT VIEW ── */}
            {role === "parent" && (
              <>
                {/* Student tile */}
                <ParticipantTile
                  initials={SESSION.studentInitials}
                  name={SESSION.student}
                  label="Student"
                  gradient="bg-gradient-to-br from-blue-500 to-blue-700"
                  badgeColor="bg-blue-700"
                />
                {/* Parent's own tile */}
                <ParticipantTile
                  initials={SESSION.parentInitials}
                  name="You"
                  label="Supervising"
                  gradient="bg-gradient-to-br from-purple-500 to-purple-700"
                  badgeColor="bg-purple-700"
                  pulseDot="bg-purple-400"
                />
              </>
            )}
          </div>

          {/* Connection badge */}
          <div className="absolute top-3 left-3">
            <Badge className="bg-green-700/90 text-xs backdrop-blur-sm">
              <span className="mr-1.5 w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
              Excellent
            </Badge>
          </div>

          {/* Parent supervisor notice banner */}
          {role === "parent" && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-purple-900/80 border border-purple-600/50 backdrop-blur-sm rounded-full px-4 py-1.5">
              <Eye className="h-3.5 w-3.5 text-purple-300" />
              <span className="text-purple-200 text-xs font-medium">You are supervising this session · Your mic is muted</span>
            </div>
          )}
        </div>

        {/* ── Sidebar ── */}
        <div className="col-span-12 lg:col-span-3 space-y-3 flex flex-col min-h-0">

          {/* Session info */}
          <Card className="bg-gray-800 border-gray-700 text-white flex-shrink-0">
            <div className="p-4 space-y-2 text-sm">
              <h3 className="font-semibold text-gray-200 mb-2">Session Info</h3>
              {sidebarRows.map(row => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-gray-400">{row.label}</span>
                  <span className={row.valueClass ?? "text-white"}>{row.value}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Tools — hidden for parent (read-only observer) */}
          {role !== "parent" && (
            <Card className="bg-gray-800 border-gray-700 text-white flex-shrink-0">
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-gray-200 mb-2">Tools</h3>
                <Button className="w-full justify-start bg-gray-700 hover:bg-gray-600 text-white border border-gray-600 text-sm h-9">
                  <Monitor className="h-4 w-4 mr-2" />Whiteboard
                </Button>
                <Button className="w-full justify-start bg-gray-700 hover:bg-gray-600 text-white border border-gray-600 text-sm h-9">
                  <Monitor className="h-4 w-4 mr-2" />Share Screen
                </Button>
              </div>
            </Card>
          )}

          {/* Chat */}
          <Card className="bg-gray-800 border-gray-700 text-white flex-1 flex flex-col min-h-0">
            <div className="p-4 flex flex-col h-full min-h-0">
              <h3 className="font-semibold text-gray-200 mb-3 flex items-center gap-2 flex-shrink-0">
                <MessageSquare className="h-4 w-4" />
                {role === "parent" ? "Session Chat (read-only)" : "Chat"}
              </h3>
              <div className="flex-1 overflow-y-auto space-y-2 text-sm mb-3 min-h-0" style={{ maxHeight: 200 }}>
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`rounded-lg p-2.5 text-xs ${
                      m.from === "System"
                        ? "bg-purple-900/40 border border-purple-700/40 text-purple-200"
                        : m.mine
                        ? "bg-green-900/60 ml-4"
                        : "bg-gray-700 mr-4"
                    }`}
                  >
                    {m.from !== "System" && (
                      <p className="font-semibold text-gray-400 mb-0.5">{m.from}</p>
                    )}
                    <p>{m.text}</p>
                  </div>
                ))}
              </div>

              {/* Parent can't send messages — observer only */}
              {role === "parent" ? (
                <div className="flex items-center gap-2 bg-gray-700/50 border border-gray-600 rounded-lg px-3 py-2 flex-shrink-0">
                  <Eye className="h-3.5 w-3.5 text-gray-500 flex-shrink-0" />
                  <span className="text-xs text-gray-500">You are observing this session</span>
                </div>
              ) : (
                <div className="flex gap-2 flex-shrink-0">
                  <input
                    value={draft}
                    onChange={e => setDraft(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSend()}
                    placeholder="Type a message…"
                    className="flex-1 bg-gray-700 border-0 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  />
                  <Button size="sm" onClick={handleSend} className="bg-green-600 hover:bg-green-700 px-3">
                    Send
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* ── Controls ── */}
      <div className="bg-gray-800 border-t border-gray-700 px-6 py-4 flex-shrink-0">
        {role === "parent" ? (
          // Parent gets a minimal control bar — just leave button
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={handleEndSession}
              className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 border border-gray-600 text-white rounded-full px-6 py-2.5 transition-colors text-sm font-medium"
            >
              <PhoneOff className="h-4 w-4 text-red-400" />
              Leave Session
            </button>
            <p className="text-center text-gray-500 text-xs">
              You are supervising as a parent · Powered by Daily.co
            </p>
          </div>
        ) : (
          // Teacher / student get full controls
          <>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setMicOn(p => !p)}
                title={micOn ? "Mute" : "Unmute"}
                className={`rounded-full w-12 h-12 flex items-center justify-center border-2 transition-colors ${micOn ? "border-gray-600 bg-gray-700 hover:bg-gray-600" : "border-red-500 bg-red-900/40 hover:bg-red-900/60"}`}
              >
                {micOn ? <Mic className="h-5 w-5 text-white" /> : <MicOff className="h-5 w-5 text-red-400" />}
              </button>

              <button
                onClick={() => setCamOn(p => !p)}
                title={camOn ? "Turn off camera" : "Turn on camera"}
                className={`rounded-full w-12 h-12 flex items-center justify-center border-2 transition-colors ${camOn ? "border-gray-600 bg-gray-700 hover:bg-gray-600" : "border-red-500 bg-red-900/40 hover:bg-red-900/60"}`}
              >
                {camOn ? <Video className="h-5 w-5 text-white" /> : <VideoOff className="h-5 w-5 text-red-400" />}
              </button>

              <button className="rounded-full w-12 h-12 flex items-center justify-center border-2 border-gray-600 bg-gray-700 hover:bg-gray-600 transition-colors">
                <Monitor className="h-5 w-5 text-white" />
              </button>

              <button
                onClick={handleEndSession}
                className="rounded-full w-14 h-14 flex items-center justify-center bg-red-600 hover:bg-red-700 transition-colors shadow-lg shadow-red-900/40"
                title="End session"
              >
                <PhoneOff className="h-6 w-6 text-white" />
              </button>
            </div>
            <p className="text-center text-gray-500 text-xs mt-2">
              Powered by Daily.co · HD Video & Audio · Whiteboard · Screen Sharing
            </p>
          </>
        )}
      </div>
    </div>
  );
}
