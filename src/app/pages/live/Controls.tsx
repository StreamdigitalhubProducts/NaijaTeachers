import * as Menu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import type { ReactNode } from "react";
import {
  Mic, MicOff, Video, VideoOff, MonitorUp, MonitorX, Hand, SmilePlus, MessageSquareText, Users, MoreHorizontal, PhoneOff,
  ChevronUp, Check, Sparkles, Volume2, LayoutGrid, PanelsTopLeft, Maximize, Minimize, CircleDot, Square, Keyboard, LogOut, Power,
} from "lucide-react";
import { CallButton, Tip, cx } from "./ui";
import type { Call, CallRole } from "./useCall";
import type { Layout } from "./Stage";

const MENU = "z-[70] min-w-[260px] overflow-hidden rounded-2xl bg-zinc-900/95 p-1.5 text-sm text-white shadow-2xl shadow-black/60 ring-1 ring-white/10 backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";
const ITEM = "flex cursor-pointer select-none items-center gap-3 rounded-xl px-3 py-2.5 outline-none data-[highlighted]:bg-white/[0.08] data-[disabled]:opacity-40";
const LABEL = "px-3 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-wider text-white/40";

export const REACTIONS = ["👍", "👏", "😂", "❤️", "🎉", "🤔", "💡", "✅"];

type Props = {
  call: Call;
  role: CallRole;
  panel: "chat" | "people" | null;
  togglePanel: (p: "chat" | "people") => void;
  unread: number;
  layout: Layout;
  setLayout: (l: Layout) => void;
  fullscreen: boolean;
  toggleFullscreen: () => void;
  canRecord: boolean;
  onLeave: () => void;
  onEnd: () => void;
  onShowShortcuts: () => void;
};

export default function Controls({ call, role, panel, togglePanel, unread, layout, setLayout, fullscreen, toggleFullscreen, canRecord, onLeave, onEnd, onShowShortcuts }: Props) {
  const me = call.me;
  const sender = role !== "parent";
  const sharing = !!me?.screen;
  const canShare = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getDisplayMedia;
  const peopleCount = call.people.length;

  return (
    <div className="flex items-center justify-between gap-1.5 px-2.5 pb-3 pt-2 sm:gap-2 sm:px-5 sm:pb-4">
      {/* Left: media */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {sender && (
          <>
            <SplitButton
              main={<CallButton icon={me?.audio ? <Mic /> : <MicOff />} label={me?.audio ? "Mute" : "Unmute"} shortcut="M" tone={me?.audio ? "default" : "off"} onClick={call.toggleAudio} />}
              menu={<>
                <DeviceGroup title="Microphone" devices={call.devices.mics} current={call.devices.mic} onPick={call.setMic} />
                {call.devices.speakers.length > 0 && <DeviceGroup title="Speaker" devices={call.devices.speakers} current={call.devices.speaker} onPick={call.setSpeaker} />}
                <Menu.Separator className="my-1 h-px bg-white/10" />
                <Menu.CheckboxItem className={ITEM} checked={call.noise} onCheckedChange={v => call.setNoise(!!v)} onSelect={e => e.preventDefault()}>
                  <Volume2 className="h-4 w-4 text-white/60" /><span className="flex-1">Reduce background noise</span><Switch on={call.noise} />
                </Menu.CheckboxItem>
              </>}
              onOpen={call.refreshDevices}
            />
            <SplitButton
              main={<CallButton icon={me?.video ? <Video /> : <VideoOff />} label={me?.video ? "Stop video" : "Start video"} shortcut="V" tone={me?.video ? "default" : "off"} onClick={call.toggleVideo} />}
              menu={<>
                <DeviceGroup title="Camera" devices={call.devices.cameras} current={call.devices.camera} onPick={call.setCamera} />
                <Menu.Separator className="my-1 h-px bg-white/10" />
                <Menu.CheckboxItem className={ITEM} checked={call.blur} onCheckedChange={v => call.setBlur(!!v)} onSelect={e => e.preventDefault()}>
                  <Sparkles className="h-4 w-4 text-white/60" /><span className="flex-1">Blur my background</span><Switch on={call.blur} />
                </Menu.CheckboxItem>
              </>}
              onOpen={call.refreshDevices}
            />
          </>
        )}
      </div>

      {/* Centre: interaction */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {sender && canShare && (
          <CallButton className="hidden sm:flex" icon={sharing ? <MonitorX /> : <MonitorUp />} label={sharing ? "Stop sharing" : "Share screen"} shortcut="S" tone={sharing ? "active" : "default"} onClick={call.toggleScreen} />
        )}
        {sender && <CallButton icon={<Hand />} label={me?.hand ? "Lower hand" : "Raise hand"} shortcut="H" tone={me?.hand ? "active" : "default"} onClick={call.toggleHand} />}
        <Popover.Root>
          <Popover.Trigger asChild>
            <CallButton icon={<SmilePlus />} label="React" />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content side="top" sideOffset={12} className="z-[70] flex gap-1 rounded-2xl bg-zinc-900/95 p-2 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
              {REACTIONS.map(e => (
                <button key={e} onClick={() => call.react(e)} className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl transition hover:scale-125 hover:bg-white/10 active:scale-95" aria-label={`React ${e}`}>{e}</button>
              ))}
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
        <CallButton icon={<MessageSquareText />} label="Chat" shortcut="C" tone={panel === "chat" ? "active" : "default"} badge={panel !== "chat" && unread} onClick={() => togglePanel("chat")} />
        <CallButton className="hidden sm:flex" icon={<Users />} label={`People (${peopleCount})`} shortcut="P" tone={panel === "people" ? "active" : "default"} onClick={() => togglePanel("people")} />

        <Menu.Root>
          <Menu.Trigger asChild>
            <CallButton icon={<MoreHorizontal />} label="More" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Content side="top" sideOffset={12} align="center" className={MENU}>
              <div className="sm:hidden">
                {sender && canShare && <Menu.Item className={ITEM} onSelect={call.toggleScreen}><MonitorUp className="h-4 w-4 text-white/60" />{sharing ? "Stop sharing" : "Share screen"}</Menu.Item>}
                <Menu.Item className={ITEM} onSelect={() => togglePanel("people")}><Users className="h-4 w-4 text-white/60" />People ({peopleCount})</Menu.Item>
                <Menu.Separator className="my-1 h-px bg-white/10" />
              </div>
              <div className={LABEL}>Layout</div>
              <Menu.RadioGroup value={layout} onValueChange={v => setLayout(v as Layout)}>
                <Menu.RadioItem value="auto" className={ITEM} onSelect={e => e.preventDefault()}>
                  <PanelsTopLeft className="h-4 w-4 text-white/60" /><span className="flex-1">Focus on speaker</span><Menu.ItemIndicator><Check className="h-4 w-4 text-emerald-400" /></Menu.ItemIndicator>
                </Menu.RadioItem>
                <Menu.RadioItem value="grid" className={ITEM} onSelect={e => e.preventDefault()}>
                  <LayoutGrid className="h-4 w-4 text-white/60" /><span className="flex-1">Grid</span><Menu.ItemIndicator><Check className="h-4 w-4 text-emerald-400" /></Menu.ItemIndicator>
                </Menu.RadioItem>
              </Menu.RadioGroup>
              <Menu.Separator className="my-1 h-px bg-white/10" />
              <Menu.Item className={ITEM} onSelect={toggleFullscreen}>{fullscreen ? <Minimize className="h-4 w-4 text-white/60" /> : <Maximize className="h-4 w-4 text-white/60" />}{fullscreen ? "Exit full screen" : "Full screen"}</Menu.Item>
              {canRecord && (
                <Menu.Item className={ITEM} onSelect={call.recording ? call.stopRecording : call.startRecording}>
                  {call.recording ? <Square className="h-4 w-4 text-rose-400" /> : <CircleDot className="h-4 w-4 text-rose-400" />}{call.recording ? "Stop recording" : "Record lesson"}
                </Menu.Item>
              )}
              <Menu.Item className={cx(ITEM, "hidden sm:flex")} onSelect={onShowShortcuts}><Keyboard className="h-4 w-4 text-white/60" />Keyboard shortcuts</Menu.Item>
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      </div>

      {/* Right: leave */}
      <div className="flex items-center">
        {role === "teacher" ? (
          <Menu.Root>
            <Menu.Trigger asChild>
              <button className="flex h-11 w-11 items-center justify-center gap-2 rounded-2xl bg-rose-600 text-sm font-semibold text-white transition hover:bg-rose-500 active:scale-95 sm:h-12 sm:w-auto sm:px-5">
                <PhoneOff className="h-5 w-5" /><span className="hidden sm:inline">End</span><ChevronUp className="hidden h-4 w-4 opacity-70 sm:block" />
              </button>
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content side="top" align="end" sideOffset={12} className={MENU}>
                <Menu.Item className={ITEM} onSelect={onEnd}>
                  <Power className="h-4 w-4 text-rose-400" />
                  <div><div className="font-medium text-rose-300">End lesson for everyone</div><div className="text-xs text-white/50">Marks it complete and closes the classroom</div></div>
                </Menu.Item>
                <Menu.Item className={ITEM} onSelect={onLeave}>
                  <LogOut className="h-4 w-4 text-white/60" />
                  <div><div className="font-medium">Leave for now</div><div className="text-xs text-white/50">The lesson stays open; you can rejoin</div></div>
                </Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
        ) : (
          <Tip label="Leave the lesson">
            <button onClick={onLeave} className="flex h-11 w-11 items-center justify-center gap-2 rounded-2xl bg-rose-600 text-sm font-semibold text-white transition hover:bg-rose-500 active:scale-95 sm:h-12 sm:w-auto sm:px-5">
              <PhoneOff className="h-5 w-5" /><span className="hidden sm:inline">Leave</span>
            </button>
          </Tip>
        )}
      </div>
    </div>
  );
}

function SplitButton({ main, menu, onOpen }: { main: ReactNode; menu: ReactNode; onOpen?: () => void }) {
  return (
    <div className="relative">
      {main}
      <Menu.Root onOpenChange={o => o && onOpen?.()}>
        <Menu.Trigger asChild>
          <button aria-label="Device settings" className="absolute -right-1.5 top-[30px] flex h-5 w-5 items-center justify-center rounded-full bg-zinc-700 text-white ring-2 ring-zinc-950 transition hover:bg-zinc-600 sm:top-[34px]">
            <ChevronUp className="h-3 w-3" />
          </button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content side="top" align="start" sideOffset={12} className={MENU}>{menu}</Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}

function DeviceGroup({ title, devices, current, onPick }: { title: string; devices: MediaDeviceInfo[]; current?: string; onPick: (id: string) => void }) {
  return (
    <>
      <div className={LABEL}>{title}</div>
      {devices.length === 0 && <div className="px-3 py-2 text-white/40">None found</div>}
      {devices.map((d, i) => (
        <Menu.Item key={d.deviceId || i} className={ITEM} onSelect={() => onPick(d.deviceId)}>
          <span className="flex w-4 justify-center">{(current ? current === d.deviceId : i === 0) && <Check className="h-4 w-4 text-emerald-400" />}</span>
          <span className="truncate">{d.label || `${title} ${i + 1}`}</span>
        </Menu.Item>
      ))}
    </>
  );
}

function Switch({ on }: { on: boolean }) {
  return <span className={cx("relative h-5 w-9 flex-shrink-0 rounded-full transition", on ? "bg-emerald-400" : "bg-white/20")}><span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", on ? "left-[18px]" : "left-0.5")} /></span>;
}
