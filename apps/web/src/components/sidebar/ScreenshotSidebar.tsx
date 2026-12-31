import { TopStatusIcon } from "./SidebarThreadRow";
import { PullRequestGlyph } from "../pullRequest/pullRequestIcons";
import { cn } from "~/lib/utils";
import { Fragment, useRef, useState } from "react";
import { ProjectMark } from "./ProjectMark";
import { useGT } from "gt-react";
import {
  CameraIcon,
  ListFilterIcon,
  ChevronRightIcon,
  BotIcon,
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
import { SidebarContent, SidebarGroup, SidebarMenuButton, SidebarInput } from "../ui/sidebar";

export const useScreenshotMode = create<boolean>(() => false);

const projects = [
  {
    name: "AtoBeach",
    request: "Can we filter by walking time?",
    reply:
      "The filters now use the walking route to the beach entrance, so a cliff won’t count as a shortcut.",
    icon: UmbrellaIcon,
    color: "#59d4be",
    thread: "Improve the beach search filters",
    host: "Beep Boop",
    working: true,
    agents: 1,
    pr: null,
  },
  {
    name: "Personal site",
    request: "Could we organise the archive by year?",
    reply:
      "I grouped the posts by year and placed the newest entries first. The existing links still work.",
    icon: FeatherIcon,
    color: "#efb76a",
    thread: "Refresh the writing archive",
    host: "Beep Boop",
    working: false,
    agents: 0,
    pr: null,
  },
  {
    name: "Atlas",
    request: "",
    reply: "",
    icon: MapIcon,
    color: "#bdabef",
    thread: "Polish map controls",
    host: "Charlie’s MacBook Pro",
    working: true,
    agents: 0,
    pr: 24,
  },
  {
    name: "Darkroom",
    request: "Can we preview an entire roll on one page?",
    reply:
      "I laid out six frames per row with the frame number underneath each photo. Portraits keep their original aspect ratio.",
    icon: ApertureIcon,
    color: "#e68a9d",
    thread: "Build contact sheets for film scans",
    host: "Beep Boop",
    working: true,
    agents: 0,
    pr: 68,
  },
] as const;

const defaultProject = projects[2];
export const useSampleProject = create<(typeof projects)[number]>(() => defaultProject);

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
      onClick={() => {
        useSampleProject.setState(defaultProject, true);
        useScreenshotMode.setState(!enabled);
      }}
    >
      <CameraIcon />
    </Button>
  );
}

export function ScreenshotSidebar() {
  const selected = useSampleProject();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [filters, setFilters] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const visible = projects.filter(
    ({ name, thread, host }) =>
      (!filter || name === filter) &&
      [name, thread, host].some((text) => text.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const reset = () => {
    setCollapsed([]);
    setQuery("");
    setFilter("");
    setFilters(false);
  };
  const gt = useGT();
  return (
    <div data-thread-browser="" className="relative flex min-h-0 flex-1 flex-col">
      <div className="drag-region h-[var(--workspace-topbar-height)] shrink-0" />
      <div data-thread-rail="">
        <Button
          variant="ghost"
          size="icon-xl"
          aria-label={gt`Threads`}
          aria-pressed={!query}
          onClick={reset}
        >
          <MessageSquareIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-xl"
          aria-label={gt`Search threads`}
          aria-pressed={!!query}
          onClick={() => search.current?.focus()}
        >
          <SearchIcon />
        </Button>
        <Button variant="ghost" size="icon-xl" aria-label={gt`Add project`} disabled>
          <FoldersIcon />
        </Button>
        <Button variant="ghost" size="icon-xl" aria-label={gt`New thread in project`} disabled>
          <SquarePenIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-xl"
          aria-label={gt`Project filters`}
          aria-expanded={filters}
          onClick={() => setFilters(!filters)}
        >
          <EllipsisIcon />
        </Button>
        <ScreenshotToggle />
      </div>
      <SidebarContent
        className="min-h-full"
        fixedHeader={
          <SidebarGroup>
            <div className="isolate flex items-center gap-1 text-sidebar-muted-foreground">
              <div className="flex h-8 min-w-0 flex-1 items-center gap-2 px-2 text-sm font-medium">
                <SearchIcon className="size-4 shrink-0" />
                <SidebarInput
                  ref={search}
                  nativeInput
                  type="search"
                  aria-label={gt`Search threads`}
                  placeholder={gt({ context: "search field placeholder" })`Search`}
                  className="min-w-0 flex-1"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.currentTarget.value);
                    setCollapsed([]);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") reset();
                    if (event.key === "Enter" && visible[0])
                      useSampleProject.setState(visible[0], true);
                  }}
                />
              </div>
              <SidebarMenuButton
                size="icon"
                aria-label={gt`Project filters`}
                aria-expanded={filters}
                onClick={() => setFilters(!filters)}
                className="size-7 shrink-0"
              >
                <ListFilterIcon />
              </SidebarMenuButton>
              <SidebarMenuButton disabled size="icon" variant="primary" className="size-7 shrink-0">
                <SquarePenIcon />
              </SidebarMenuButton>
            </div>
            {filters && (
              <div className="grid gap-1 py-2">
                {["", ...projects.map((p) => p.name)].map((name) => (
                  <Button
                    key={name}
                    variant="ghost"
                    size="sm"
                    aria-pressed={filter === name}
                    onClick={() => {
                      reset();
                      setFilter(name);
                    }}
                  >
                    {name || gt`All projects`}
                  </Button>
                ))}
              </div>
            )}
          </SidebarGroup>
        }
      >
        <SidebarGroup className="flex-1">
          <ul className="mt-2 flex flex-col gap-1.5">
            {!visible.length && (
              <li className="p-2 text-sm text-muted-foreground">{gt`No results found.`}</li>
            )}
            {visible.map((project) => {
              const { name, icon: Icon, color, thread, host, working, agents, pr } = project;
              const expanded = !collapsed.includes(name);
              const active = thread === selected.thread;
              return (
                <Fragment key={name}>
                  <li className="group/thread-group relative flex h-9 shrink-0 list-none items-center pt-1">
                    <button
                      type="button"
                      data-thread-group=""
                      aria-expanded={expanded}
                      onClick={() =>
                        setCollapsed(
                          expanded
                            ? [...collapsed, name]
                            : collapsed.filter((item) => item !== name),
                        )
                      }
                      className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md ps-1.5 pe-2.5 text-left text-sm font-medium hover:bg-sidebar-row-hover"
                    >
                      <ChevronDownIcon
                        className={cn("size-3 shrink-0 text-icon-muted", !expanded && "-rotate-90")}
                      />
                      <Icon className="size-4 shrink-0" style={{ color }} />
                      <span dir="auto" className="min-w-0 flex-1 truncate">
                        {name}
                      </span>
                      {pr && (
                        <span className="flex shrink-0 items-center gap-0.5 text-xs font-normal text-secondary-label tabular-nums">
                          <PullRequestGlyph.pullRequest className="size-3" />1
                        </span>
                      )}
                      <span className="min-w-3 text-center text-xs font-normal text-secondary-label tabular-nums">
                        1
                      </span>
                    </button>
                  </li>
                  {expanded && (
                    <li data-thread-item={thread}>
                      <button
                        type="button"
                        onClick={() => useSampleProject.setState(project, true)}
                        data-sidebar-row={thread}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group/sidebar-row cursor-pointer relative flex w-full flex-col justify-center overflow-hidden rounded-md px-2.5 py-1.5 ps-3 text-left text-sm",
                          active
                            ? "bg-sidebar-row-active text-sidebar-foreground"
                            : "text-sidebar-muted-foreground hover:bg-sidebar-row-hover hover:text-sidebar-foreground",
                          !active && working && "opacity-70 hover:opacity-100",
                        )}
                      >
                        <div className="flex h-6 min-w-0 items-center gap-2.5">
                          <ProjectMark color={color} />
                          <span className={cn("min-w-0 flex-1 truncate", active && "font-medium")}>
                            {thread}
                          </span>
                          {working && (
                            <TopStatusIcon icon="working" className="me-0.5 text-info-foreground" />
                          )}
                        </div>
                        <div
                          data-thread-metadata=""
                          className="mt-0.5 flex min-h-4 min-w-0 items-center gap-1.5 overflow-x-clip pe-5 text-xs text-secondary-label"
                        >
                          <span data-machine-dot={host === "Beep Boop" ? "remote" : "local"} />
                          <span className="min-w-0 flex-1 truncate">{host}</span>
                          {agents > 0 && (
                            <span className="flex items-center gap-1">
                              <BotIcon className="size-3.5" />
                              {agents}
                            </span>
                          )}
                          {pr && (
                            <span className="flex items-center gap-1">
                              <PullRequestGlyph.pullRequest className="size-3.5" />#{pr}
                            </span>
                          )}
                        </div>
                      </button>
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ul>
          <div className="mt-auto grid gap-1 text-xs text-sidebar-muted-foreground">
            <div className="flex h-9 items-center gap-3 px-2.5">
              <span className="flex-1">{gt({ context: "sidebar section" })`Snoozed`}</span>2
              <ChevronRightIcon className="size-3" />
            </div>
            <div className="flex h-9 items-center gap-3 px-2.5">
              <span className="flex-1">{gt({ context: "sidebar section" })`Settled`}</span>48
              <ChevronRightIcon className="size-3" />
            </div>
          </div>
        </SidebarGroup>
      </SidebarContent>
      <div
        aria-hidden
        className="flex h-11 shrink-0 items-center gap-5 px-4 text-sidebar-muted-foreground"
      >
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
