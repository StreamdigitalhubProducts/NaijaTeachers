import { useCallback, useEffect, useRef, useState } from "react";
import DailyIframe, { DailyCall, DailyParticipant } from "@daily-co/daily-js";

export type CallRole = "teacher" | "student" | "parent" | "guest";
export type CallState = "idle" | "joining" | "joined" | "left" | "error";
export type Network = "good" | "low" | "very-low";

export type Person = {
  id: string;
  name: string;
  role: CallRole;
  local: boolean;
  owner: boolean;
  audio: boolean;
  video: boolean;
  screen: boolean;
  hand: boolean;
  /** Can publish camera/mic (parents supervising cannot) */
  canSend: boolean;
  videoTrack?: MediaStreamTrack;
  audioTrack?: MediaStreamTrack;
  screenTrack?: MediaStreamTrack;
  screenAudioTrack?: MediaStreamTrack;
};

export type Reaction = { key: string; emoji: string; name: string; x: number };
export type Devices = { cameras: MediaDeviceInfo[]; mics: MediaDeviceInfo[]; speakers: MediaDeviceInfo[]; camera?: string; mic?: string; speaker?: string };

export type JoinOptions = {
  url: string;
  token: string;
  role: CallRole;
  audio: boolean;
  video: boolean;
  cameraId?: string;
  micId?: string;
  blur: boolean;
  noiseCancellation: boolean;
};

/** Daily room names carry the role, e.g. "Ada Okafor (Teacher)"; split it back out */
export function parseName(raw: string): { name: string; role: CallRole } {
  const m = raw.match(/^(.*) \((Teacher|Student|Parent)\)$/);
  return m ? { name: m[1], role: m[2].toLowerCase() as CallRole } : { name: raw || "Guest", role: "guest" };
}

const playable = (t?: { state: string; persistentTrack?: MediaStreamTrack }) => (t && t.state === "playable" ? t.persistentTrack : undefined);

function toPerson(p: DailyParticipant): Person {
  const { name, role } = parseName(p.user_name);
  const data = (p.userData ?? {}) as { hand?: boolean };
  const t = p.tracks;
  const blockedBySendPerm = (p.permissions as any)?.canSend === false;
  return {
    id: p.session_id, name, role, local: p.local, owner: p.owner,
    audio: t.audio.state === "playable" || t.audio.state === "loading",
    video: t.video.state === "playable" || t.video.state === "loading",
    screen: t.screenVideo.state === "playable" || t.screenVideo.state === "loading",
    hand: !!data.hand,
    canSend: !blockedBySendPerm && role !== "parent",
    videoTrack: playable(t.video), audioTrack: playable(t.audio),
    screenTrack: playable(t.screenVideo), screenAudioTrack: playable(t.screenAudio),
  };
}

/** Daily error codes that need someone to act, in plain words */
export const CALL_ERRORS: Record<string, string> = {
  "account-missing-payment-method": "The video service isn't fully set up yet: the Daily.co account needs a payment method. Please let the NaijaTeachers team know.",
  "exp-room": "This classroom has closed.",
  "exp-token": "Your classroom pass has expired. Reload the page to get a new one.",
  "ejected": "The teacher removed you from the classroom.",
  "nbf-room": "This classroom is not open yet.",
  "no-room": "This classroom has closed.",
  "meeting-full": "The classroom is full.",
};

export const DEVICE_ERRORS: Record<string, string> = {
  permissions: "Your browser is blocking the camera or microphone. Click the camera icon in the address bar, allow access, then try again.",
  "not-found": "No camera or microphone was found. Plug one in, or continue with them off.",
  "cam-in-use": "Your camera is being used by another app (Zoom, Teams or another tab). Close it and try again.",
  "mic-in-use": "Your microphone is being used by another app. Close it and try again.",
  "cam-mic-in-use": "Your camera and microphone are being used by another app. Close it and try again.",
  constraints: "Your camera or microphone couldn't start with the needed settings. Try another device.",
};

type AppMessage =
  | { type: "chat" }
  | { type: "reaction"; emoji: string; name: string }
  | { type: "lower-hand" };

/**
 * One Daily call object for the page, with React state for everything the classroom UI shows:
 * people and their tracks, who is speaking, network quality, recording, reactions and devices.
 */
export function useCall(opts: { onChat?: () => void; onNotice?: (text: string) => void }) {
  const callRef = useRef<DailyCall | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const [state, setState] = useState<CallState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [deviceError, setDeviceError] = useState<string | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [speakerId, setSpeakerId] = useState<string | null>(null);
  const [network, setNetwork] = useState<Network>("good");
  const [recording, setRecording] = useState(false);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [blur, setBlurState] = useState(false);
  const [noise, setNoiseState] = useState(true);
  const [devices, setDevices] = useState<Devices>({ cameras: [], mics: [], speakers: [] });
  const [audioLevel, setAudioLevel] = useState(0);
  /** Who already had a hand up, so "raised their hand" is announced once */
  const prevHands = useRef(new Set<string>());

  const refresh = useCallback(() => {
    const c = callRef.current;
    if (!c) return;
    const all = Object.values(c.participants()).map(toPerson);
    all.sort((a, b) => (a.local === b.local ? 0 : a.local ? 1 : -1));
    setPeople(all);
  }, []);

  const refreshDevices = useCallback(async () => {
    const c = callRef.current;
    if (!c) return;
    const { devices: list } = await c.enumerateDevices();
    const current = await c.getInputDevices().catch(() => null) as any;
    setDevices({
      cameras: list.filter(d => d.kind === "videoinput") as MediaDeviceInfo[],
      mics: list.filter(d => d.kind === "audioinput") as MediaDeviceInfo[],
      speakers: list.filter(d => d.kind === "audiooutput") as MediaDeviceInfo[],
      camera: current?.camera?.deviceId, mic: current?.mic?.deviceId, speaker: current?.speaker?.deviceId,
    });
  }, []);

  const addReaction = useCallback((emoji: string, name: string) => {
    const key = `${Date.now()}-${Math.random()}`;
    setReactions(r => [...r.slice(-12), { key, emoji, name, x: 10 + Math.random() * 30 }]);
    setTimeout(() => setReactions(r => r.filter(x => x.key !== key)), 4200);
  }, []);

  useEffect(() => {
    const c = DailyIframe.getCallInstance() ?? DailyIframe.createCallObject({ subscribeToTracksAutomatically: true });
    callRef.current = c;
    const notice = (t: string) => optsRef.current.onNotice?.(t);
    const name = (p?: DailyParticipant) => (p ? parseName(p.user_name).name : "Someone");

    c.on("joined-meeting", () => { setState("joined"); refresh(); refreshDevices(); c.startLocalAudioLevelObserver?.(120).catch(() => undefined); })
      .on("participant-joined", e => { refresh(); if (e && !e.participant.local) notice(`${name(e.participant)} joined`); })
      .on("participant-updated", e => {
        refresh();
        const p = e?.participant;
        if (p && !p.local && (p.userData as any)?.hand && !(prevHands.current.has(p.session_id))) notice(`✋ ${name(p)} raised their hand`);
        if (p) { if ((p.userData as any)?.hand) prevHands.current.add(p.session_id); else prevHands.current.delete(p.session_id); }
      })
      .on("participant-left", e => { refresh(); if (e) notice(`${name(e.participant)} left`); })
      .on("track-started", refresh).on("track-stopped", refresh)
      .on("active-speaker-change", e => setSpeakerId(e?.activeSpeaker?.peerId ?? null))
      .on("network-quality-change", e => setNetwork((e?.threshold as Network) ?? "good"))
      .on("recording-started", () => { setRecording(true); notice("Recording started"); })
      .on("recording-stopped", () => { setRecording(false); notice("Recording stopped"); })
      .on("local-audio-level" as any, (e: any) => setAudioLevel(e?.audioLevel ?? 0))
      .on("available-devices-updated", () => refreshDevices())
      .on("app-message", e => {
        const m = e?.data as AppMessage;
        if (m?.type === "chat") optsRef.current.onChat?.();
        if (m?.type === "reaction") addReaction(m.emoji, m.name);
        if (m?.type === "lower-hand") { c.setUserData({ hand: false }); notice("The teacher lowered your hand"); }
      })
      .on("camera-error", (e: any) => {
        const type = e?.error?.type ?? "";
        setDeviceError(DEVICE_ERRORS[type] ?? "Your camera or microphone couldn't start.");
      })
      .on("left-meeting", () => { setState("left"); setPeople([]); setRecording(false); })
      .on("error", (e: any) => {
        const code = e?.error?.type ?? e?.errorMsg ?? "";
        if (code === "ejected" || code === "no-room" || code === "exp-room") { setError(CALL_ERRORS[code]); setState("left"); return; }
        setError(CALL_ERRORS[code] ?? (code ? `The video connection failed (${code}).` : "The video connection failed."));
        setState("error");
      });
    return () => { callRef.current = null; c.destroy(); };
  }, [refresh, refreshDevices, addReaction]);

  const join = useCallback(async (o: JoinOptions) => {
    const c = callRef.current;
    if (!c) return;
    setError(null);
    setDeviceError(null);
    setState("joining");
    setBlurState(o.blur);
    setNoiseState(o.noiseCancellation);
    const sender = o.role !== "parent";
    try {
      await c.join({
        url: o.url, token: o.token,
        startAudioOff: !sender || !o.audio, startVideoOff: !sender || !o.video,
        ...(sender && o.cameraId ? { videoSource: o.cameraId } : {}),
        ...(sender && o.micId ? { audioSource: o.micId } : {}),
        ...(sender ? { inputSettings: {
          video: { processor: o.blur ? { type: "background-blur", config: { strength: 0.6 } } : { type: "none" } },
          audio: { processor: { type: o.noiseCancellation ? "noise-cancellation" : "none" } },
        } } : {}),
        userData: { hand: false },
      });
    } catch (e: any) {
      const code = e?.error?.type ?? e?.errorMsg ?? e?.message ?? "";
      setError(CALL_ERRORS[code] ?? (typeof code === "string" && code ? `The video connection failed (${code}).` : "The video connection failed."));
      setState("error");
    }
  }, []);

  const c = () => callRef.current;
  const me = people.find(p => p.local);

  return {
    state, error, deviceError, clearDeviceError: () => setDeviceError(null),
    people, me, speakerId, network, recording, reactions, blur, noise, devices, audioLevel,
    join,
    /** Back to the lobby after leaving, to join again with a fresh pass */
    reset: () => { setState("idle"); setError(null); },
    leave: () => c()?.leave(),
    toggleAudio: () => c()?.setLocalAudio(!c()!.localAudio()),
    toggleVideo: () => c()?.setLocalVideo(!c()!.localVideo()),
    toggleScreen: () => {
      const call = c();
      if (!call) return;
      if (call.localScreenVideo()) call.stopScreenShare();
      else call.startScreenShare();
    },
    toggleHand: () => { const call = c(); if (call) call.setUserData({ hand: !me?.hand }); },
    react: (emoji: string) => {
      const name = me?.name ?? "You";
      c()?.sendAppMessage({ type: "reaction", emoji, name }, "*");
      addReaction(emoji, "You");
    },
    pingChat: () => { if (state === "joined") c()?.sendAppMessage({ type: "chat" }, "*"); },
    setBlur: async (on: boolean) => {
      setBlurState(on);
      await c()?.updateInputSettings({ video: { processor: on ? { type: "background-blur", config: { strength: 0.6 } } : { type: "none" } } }).catch(() => setBlurState(!on));
    },
    setNoise: async (on: boolean) => {
      setNoiseState(on);
      await c()?.updateInputSettings({ audio: { processor: { type: on ? "noise-cancellation" : "none" } } }).catch(() => setNoiseState(!on));
    },
    refreshDevices,
    setCamera: async (deviceId: string) => { await c()?.setInputDevicesAsync({ videoDeviceId: deviceId }); refreshDevices(); },
    setMic: async (deviceId: string) => { await c()?.setInputDevicesAsync({ audioDeviceId: deviceId }); refreshDevices(); },
    setSpeaker: async (deviceId: string) => { await c()?.setOutputDeviceAsync({ outputDeviceId: deviceId }); refreshDevices(); },
    // Host tools (teacher tokens are room owners; Daily rejects these for anyone else)
    muteParticipant: (id: string) => c()?.updateParticipant(id, { setAudio: false }),
    stopParticipantVideo: (id: string) => c()?.updateParticipant(id, { setVideo: false }),
    removeParticipant: (id: string) => c()?.updateParticipant(id, { eject: true }),
    lowerHand: (id: string) => c()?.sendAppMessage({ type: "lower-hand" }, id),
    startRecording: () => c()?.startRecording(),
    stopRecording: () => c()?.stopRecording(),
  };
}

export type Call = ReturnType<typeof useCall>;
