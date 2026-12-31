import type { ScopedThreadRef } from "@t3tools/contracts/environment";
import { useRef, useState } from "react";
import { ChatCanvas } from "./ChatCanvas";
import { createChatCanvasStore } from "./canvasStore";
import { ComposerSurface } from "./ComposerSurface";
import { ThreadDetailsCard } from "./ThreadDetailsCard";
import { PopoverCreateHandle } from "../ui/popover";
import mapUrl from "./atlas-map.svg";
import { useGT } from "gt-react";
import {
  ArrowUpIcon,
  ChevronRightIcon,
  EllipsisIcon,
  FolderIcon,
  FileCodeIcon,
  GlobeIcon,
  LocateFixedIcon,
  MicIcon,
  MinusIcon,
  PanelBottomIcon,
  PanelRightIcon,
  PaperclipIcon,
  PlusIcon,
  Rows3Icon,
} from "lucide-react";
import {
  WorkspaceBreadcrumb,
  WorkspaceBreadcrumbItem,
  WorkspaceBreadcrumbText,
} from "../WorkspaceBreadcrumb";
import { sampleTitle, ScreenshotDetails } from "../sidebar/ScreenshotSidebar";

const sample = {
  project: "Atlas",
  request:
    "Can we tuck the map controls into the bottom right and give the route a little more room?",
  work: "Updated MapControls.tsx · 42s",
  reply:
    "I grouped the zoom buttons and left a small gap above the location button. The controls now sit 12px from the edge, clear of the route.",
  followUp: "Nice. Can we keep the keyboard shortcuts too?",
  result: "All 8 map tests passed, including the keyboard and touch checks.",
  model: "GPT-5.4 · Medium",
  server: "localhost:5173",
  shortcuts:
    "Yes. Press `+` or `−` to zoom and `L` to return to your location. The shortcuts only work while the map has focus, so typing in search won’t move it.",
};

function MapPreview() {
  return (
    <div aria-hidden className="relative overflow-hidden rounded-xl border">
      <img alt="" className="block h-44 w-full object-cover" src={mapUrl} />
      <div className="absolute right-3 bottom-3 grid gap-2 text-foreground">
        <div className="grid divide-y rounded-lg border bg-background shadow-sm">
          <PlusIcon className="size-8 p-2" />
          <MinusIcon className="size-8 p-2" />
        </div>
        <LocateFixedIcon className="size-8 rounded-lg border bg-background p-2 shadow-sm" />
      </div>
    </div>
  );
}

export function ScreenshotChat({ threadRef }: { threadRef: ScopedThreadRef }) {
  const [store] = useState(createChatCanvasStore);
  const [handle] = useState(PopoverCreateHandle);
  const anchor = useRef<HTMLElement>(null);
  const gt = useGT();
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
      <header
        ref={anchor}
        data-chat-header
        className="drag-region relative flex h-(--workspace-topbar-height) shrink-0 items-center gap-4 bg-sidebar px-5"
      >
        <WorkspaceBreadcrumb ariaLabel={gt`Thread breadcrumb`} className="flex-1 overflow-clip">
          <WorkspaceBreadcrumbItem className="shrink-0 gap-2 text-muted-foreground">
            <FolderIcon className="size-4" />
            {sample.project}
          </WorkspaceBreadcrumbItem>
          <WorkspaceBreadcrumbItem current className="min-w-0">
            <WorkspaceBreadcrumbText>{sampleTitle}</WorkspaceBreadcrumbText>
            <EllipsisIcon aria-hidden className="ml-2 size-3.5 shrink-0 text-muted-foreground" />
          </WorkspaceBreadcrumbItem>
          <li data-new-thread-tab="" className="hidden shrink-0 md:flex">
            <PlusIcon className="size-7 rounded-lg bg-muted p-1.5" />
          </li>
        </WorkspaceBreadcrumb>
        <div aria-hidden className="flex items-center gap-4 text-muted-foreground">
          <Rows3Icon className="size-4" />
          <PanelBottomIcon className="size-4" />
          <PanelRightIcon className="size-4" />
        </div>
      </header>
      <ChatCanvas
        store={store}
        threadRef={threadRef}
        preview={null}
        composerOverlayElement={null}
        rightPanelOpen={false}
      >
        <div className="chat-composer-lane min-h-0 flex-1 overflow-y-auto">
          <div className="chat-content-lane flex min-h-full flex-col justify-end gap-6 py-7 text-sm leading-normal">
            <div data-user-message-bubble className="max-w-[85%] self-end rounded-xl px-4 py-3">
              {sample.request}
            </div>
            <div data-work-divider className="flex items-center gap-1">
              <span>{sample.work}</span>
              <ChevronRightIcon className="size-3.5" />
            </div>
            <p>{sample.reply}</p>
            <MapPreview />
            <div data-user-message-bubble className="max-w-[85%] self-end rounded-xl px-4 py-3">
              {sample.followUp}
            </div>
            <div className="chat-markdown">
              <p>
                {sample.shortcuts
                  .split("`")
                  .map((part, index) => (index % 2 ? <code key={part}>{part}</code> : part))}
              </p>
              <p>{sample.result}</p>
            </div>
          </div>
        </div>
        <div aria-hidden className="chat-composer-lane w-full pb-2 pt-2">
          <ComposerSurface.Shell>
            <ComposerSurface.Host className="flex h-24 items-end gap-3 p-2.5 text-sm text-muted-foreground">
              <div className="flex w-full items-center gap-3">
                <PaperclipIcon className="size-4" />
                <span className="flex-1">{sample.model}</span>
                <MicIcon className="size-4" />
                <ArrowUpIcon className="size-7 rounded-full bg-muted-foreground p-1.5 text-background" />
              </div>
            </ComposerSurface.Host>
          </ComposerSurface.Shell>
        </div>
        <ThreadDetailsCard
          threadRef={threadRef}
          anchor={anchor}
          handle={handle}
          contentKey="sample"
        >
          {() => (
            <div className="text-sm text-muted-foreground">
              <ScreenshotDetails />
              <div className="mx-4 grid gap-3 border-t py-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <GlobeIcon className="size-4" />
                  {sample.server}
                </div>
                <div className="mt-2 border-t pt-4 text-xs">{gt`Changes`}</div>
                {["MapControls.tsx", "MapCanvas.tsx", "map.test.ts"].map((file) => (
                  <div key={file} className="flex items-center gap-2">
                    <FileCodeIcon className="size-4" />
                    {file}
                  </div>
                ))}
              </div>
            </div>
          )}
        </ThreadDetailsCard>
      </ChatCanvas>
    </div>
  );
}
