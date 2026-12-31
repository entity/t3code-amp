import { ProjectMark } from "./ProjectMark";
import { useGT } from "gt-react";
import {
  CameraIcon,
  GitBranchIcon,
  ServerIcon,
  FolderIcon,
  ChevronDownIcon,
  EllipsisIcon,
  FoldersIcon,
  MessageSquareIcon,
  SearchIcon,
  SquarePenIcon,
  SettingsIcon,
  ChartNoAxesColumnIcon,
  GiftIcon,
  MapIcon,
  UmbrellaIcon,
  FeatherIcon,
  ApertureIcon,
} from "lucide-react";
import { create } from "zustand";
import { Button } from "../ui/button";
import { SidebarContent } from "../ui/sidebar";

export const useScreenshotMode = create<boolean>(() => false);

const projects = [
  {
    name: "Atlas",
    icon: MapIcon,
    color: "#59d4be",
    threads: [
      ["Polish map controls", "Beep Boop"],
      ["Save recent places", "Charlie’s MacBook Pro"],
      ["Keyboard shortcuts", "Beep Boop"],
    ],
  },
  {
    name: "AtoBeach",
    icon: UmbrellaIcon,
    color: "#bdabef",
    threads: [
      ["Beach search filters", "Charlie’s MacBook Pro"],
      ["Refresh tide cards", "Beep Boop"],
    ],
  },
  {
    name: "Personal site",
    icon: FeatherIcon,
    color: "#efb76a",
    threads: [
      ["Update the about page", "Beep Boop"],
      ["Publish a new post", "Charlie’s MacBook Pro"],
      ["Polish photo grid", "Charlie’s MacBook Pro"],
    ],
  },
  {
    name: "Darkroom",
    icon: ApertureIcon,
    color: "#e68a9d",
    threads: [
      ["Build contact sheets", "Beep Boop"],
      ["Colour profiles", "Charlie’s MacBook Pro"],
    ],
  },
] as const;

export const sampleTitle = projects[0].threads[0][0];

export function ScreenshotToggle() {
  const gt = useGT();
  const enabled = useScreenshotMode();
  const label = gt`Screenshot mode`;
  return (
    <Button
      variant="ghost"
      size="icon-xl"
      title={label}
      aria-label={label}
      aria-pressed={enabled}
      onClick={() => useScreenshotMode.setState(!enabled)}
    >
      <CameraIcon />
    </Button>
  );
}

export function ScreenshotSidebar() {
  return (
    <div data-thread-browser="" className="relative flex min-h-0 flex-1 flex-col">
      <div className="drag-region h-[var(--workspace-topbar-height)] shrink-0" />
      <div data-thread-rail="">
        {Object.entries({
          MessageSquareIcon,
          SearchIcon,
          FoldersIcon,
          SquarePenIcon,
          EllipsisIcon,
        }).map(([name, Icon]) => (
          <span
            aria-hidden
            key={name}
            className={
              Icon === MessageSquareIcon
                ? "grid size-[2.375rem] place-items-center rounded-lg bg-sidebar-row-selected text-sidebar-foreground"
                : "grid size-[2.375rem] place-items-center"
            }
          >
            <Icon className="size-[1.0625rem]" />
          </span>
        ))}
        <ScreenshotToggle />
      </div>
      <SidebarContent
        fixedHeader={
          <div
            aria-hidden
            className="flex h-[var(--workspace-topbar-height)] items-center justify-end gap-4 pr-3 text-sidebar-muted-foreground"
          >
            <SearchIcon className="size-4" />
            <span className="grid size-7 place-items-center rounded-full bg-foreground text-background">
              <SquarePenIcon className="size-4" />
            </span>
          </div>
        }
      >
        <div className="space-y-5 px-2 pb-4">
          {projects.map(({ name, icon: Icon, color, threads }) => (
            <section key={name}>
              <div data-thread-group="" className="mb-1 flex items-center gap-2 px-2 py-1">
                <span>
                  <Icon className="size-4" style={{ color }} />
                </span>
                <span>{name}</span>
                <span className="text-xs opacity-70">{threads.length}</span>
                <ChevronDownIcon className="size-3.5" />
              </div>
              <ul className="space-y-1.5">
                {threads.map(([title, host]) => (
                  <li
                    key={title}
                    className="flex gap-2 rounded-lg px-2.5 py-2 text-sm text-sidebar-foreground/80 aria-[current=page]:bg-sidebar-row-selected aria-[current=page]:text-sidebar-foreground"
                    aria-current={title === sampleTitle ? "page" : undefined}
                  >
                    <ProjectMark color={color} className="mt-0.5" />
                    <div className="min-w-0">
                      <div className="truncate">{title}</div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-sidebar-muted-foreground">
                        <span data-machine-dot={host === "Beep Boop" ? "remote" : "local"} />
                        <span className="truncate">{host}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </SidebarContent>
      <div aria-hidden className="flex gap-5 p-3 text-sidebar-muted-foreground">
        <div className="md:hidden">
          <ScreenshotToggle />
        </div>
        <SettingsIcon className="size-4" />
        <ChartNoAxesColumnIcon className="size-4" />
        <GiftIcon className="size-4" />
      </div>
    </div>
  );
}

export function ScreenshotDetails() {
  return (
    <div className="grid gap-3 px-4 py-3 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        <ServerIcon className="size-4" />
        {projects[0].threads[0][1]}
      </div>
      <div className="flex items-center gap-2">
        <FolderIcon className="size-4" />
        {projects[0].name}
      </div>
      <div className="flex items-center gap-2 border-t pt-3">
        <GitBranchIcon className="size-4" />
        main
      </div>
    </div>
  );
}
