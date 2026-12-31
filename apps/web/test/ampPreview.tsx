// Separate Vite entry. Never boot app services or bind these examples to a workspace.
// Hold initial environment discovery. Never release it by installing a session.
import "./fakeEnvironment";
import "~/i18n/initializeI18n";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import "@fontsource-variable/inter";
import "~/index.css";
import "~/ampcode.css";

import {
  EnvironmentId,
  MessageId,
  RuntimeRequestId,
  ThreadId,
} from "@t3tools/contracts/baseSchemas";
import type { ProviderOptionSelection } from "@t3tools/contracts/model";
import { ProviderDriverKind, ProviderInstanceId } from "@t3tools/contracts/providerInstance";
import { createModelCapabilities } from "@t3tools/shared/model";
import { GTProvider } from "gt-react";
import {
  AlertTriangleIcon,
  CommandIcon,
  InfoIcon,
  MoonIcon,
  RotateCcwIcon,
  SunIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { CommandPaletteContent } from "~/components/CommandPaletteContent";
import { ComposerBanner } from "~/components/chat/ComposerBanner";
import { ComposerBannerStack } from "~/components/chat/ComposerBannerStack";
import {
  ComposerCommandMenu,
  composerSuggestionOptionId,
  type ComposerCommandItem,
} from "~/components/chat/ComposerCommandMenu";
import { ComposerCommandMenuLayer } from "~/components/chat/ComposerCommandMenuLayer";
import {
  ComposerEffortColumn,
  describeComposerEffort,
} from "~/components/chat/ComposerModelEffort";
import { ComposerSurface, composerMainSurfaceClassName } from "~/components/chat/ComposerSurface";
import { ProviderModelPicker } from "~/components/chat/ProviderModelPicker";
import { QueuedRunsControl } from "~/components/chat/QueuedRunsControl";
import { TimelinePendingApprovalRow } from "~/components/chat/TimelinePendingApprovalRow";
import { TimelineRowCtx, type TimelineRowSharedState } from "~/components/chat/timelineRowContext";
import { type TraitsSelectionInput } from "~/components/chat/TraitsPicker";
import { AutocompleteEmpty } from "~/components/ui/autocomplete";
import { Button } from "~/components/ui/button";
import {
  CommandDialog,
  CommandDialogPopup,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import { deriveProviderInstanceEntries } from "~/providerInstances";

const environmentId = EnvironmentId.make("preview");
const provider = ProviderDriverKind.make("codex");
const instanceId = ProviderInstanceId.make("preview-codex");
const models = ["GPT-5.4", "GPT-5.4 Mini", "GPT-5.3 Codex"].map((name) => ({
  name,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  isCustom: false,
  capabilities: createModelCapabilities({
    optionDescriptors: [
      {
        id: "reasoningEffort",
        label: "Reasoning",
        type: "select",
        role: "reasoning",
        currentValue: "medium",
        options: ["Low", "Medium", "High", "Extra high"].map((label) => ({
          label,
          id: label.toLowerCase().replace("extra ", "x"),
        })),
      },
    ],
  }),
}));
const instances = deriveProviderInstanceEntries([
  {
    instanceId,
    driver: provider,
    enabled: true,
    installed: true,
    version: null,
    status: "ready",
    auth: { status: "authenticated" },
    checkedAt: "2026-01-01T00:00:00.000Z",
    models,
    slashCommands: [],
    skills: [],
  },
]);

function ModelPicker({ initiallyOpen }: { initiallyOpen: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  const [model, setModel] = useState(models[0]!.slug);
  const [options, setOptions] = useState<ReadonlyArray<ProviderOptionSelection>>([]);
  const traits: TraitsSelectionInput = {
    provider,
    instanceId,
    models,
    model,
    modelOptions: options,
    onModelOptionsChange: (next) => setOptions(next ?? []),
  };
  return (
    <ProviderModelPicker
      open={open}
      onOpenChange={setOpen}
      environmentId={null}
      activeInstanceId={instanceId}
      model={model}
      lockedProvider={null}
      instanceEntries={instances}
      modelOptionsByInstance={new Map([[instanceId, models]])}
      triggerAriaLabel="Choose model"
      onInstanceModelChange={(_, slug) => setModel(slug)}
      triggerSuffix={describeComposerEffort(traits, "bars", "sm").suffix}
      effortColumn={<ComposerEffortColumn traits={traits} />}
    />
  );
}

const suggestions: Record<string, ComposerCommandItem[]> = {
  "/": (
    [
      ["model", "Choose a model and reasoning effort"],
      ["fork", "Start a new thread from this conversation"],
      ["clear", "Clear the current conversation"],
    ] as const
  ).map(([command, description]) => ({
    type: "slash-command",
    id: command,
    command,
    label: "/" + command,
    description,
  })),
  "@": ["MapControls.tsx", "MapCanvas.tsx", "map.css"].map((label) => ({
    type: "path",
    id: label,
    label,
    path: "src/map/" + label,
    pathKind: "file",
    description: "src/map",
    searchTarget: { environmentId, cwd: "/example", query: "" },
  })),
  $: (
    [
      ["accessibility", "Check the keyboard and screen reader flow"],
      ["design", "Review spacing and typography"],
      ["test", "Run the focused browser tests"],
    ] as const
  ).map(([name, description]) => ({
    type: "skill",
    id: name,
    label: name,
    description: description,
    provider,
    skill: { name: name, path: name + "/SKILL.md", enabled: true },
  })),
};

function Approval({ permission }: { permission: boolean }) {
  const [answer, setAnswer] = useState<string>();
  if (answer)
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {answer} · Preview only
      </p>
    );
  // The approval row reads only these timeline fields. Keep responses local.
  const context: Pick<
    TimelineRowSharedState,
    | "activeThreadEnvironmentId"
    | "respondingRequestIds"
    | "canOperateThread"
    | "onRespondToApproval"
  > = {
    activeThreadEnvironmentId: environmentId,
    respondingRequestIds: [],
    canOperateThread: true,
    onRespondToApproval: async (_, decision) =>
      setAnswer(
        {
          accept: "Approved",
          decline: "Declined",
          cancel: "Cancelled",
          acceptForSession: "Allowed for session",
          acceptAlways: "Always allowed",
        }[decision],
      ),
  };
  return (
    <TimelineRowCtx value={context as TimelineRowSharedState}>
      <TimelinePendingApprovalRow
        approval={{
          requestId: RuntimeRequestId.make("preview-request"),
          responseCapability: "live",
          createdAt: "2026-01-01T00:00:00.000Z",
          ...(permission
            ? {
                requestKind: "permission",
                appName: "Maps",
                detail: "Read the saved places in your collection.",
                reason: "Compare the route against your saved locations.",
              }
            : {
                requestKind: "command",
                detail: "pnpm test -- MapControls.test.tsx",
                reason: "Verify keyboard navigation after moving the zoom controls.",
              }),
        }}
      />
    </TimelineRowCtx>
  );
}

const examples = [
  "/ Commands",
  "@ Files",
  "$ Skills",
  "Approval",
  "Permission",
  "Models",
  "Queue",
] as const;
type Example = (typeof examples)[number];

function ExampleComposer({ example, dark }: { example: Example; dark: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const [anchor, setAnchor] = useState<HTMLInputElement | null>(null);
  const [draft, setDraft] = useState(example.charAt(0) in suggestions ? example.charAt(0) : "");
  const [highlight, setHighlight] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [notice, setNotice] = useState(true);
  const items = (suggestions[draft.charAt(0)] ?? []).filter((item) =>
    item.label.toLowerCase().includes(draft.slice(1).toLowerCase()),
  );
  const active = items.find((item) => item.id === highlight) ?? items[0];
  const visibleItem = dismissed ? undefined : active;
  const select = (item: ComposerCommandItem) => {
    setDraft(
      item.type === "path"
        ? "@" + item.path
        : item.type === "skill"
          ? "$" + item.label
          : item.label,
    );
    setDismissed(true);
    anchor?.focus();
  };
  return (
    <div className="mt-auto pt-36">
      {(example === "Approval" || example === "Permission") && (
        <div className="mb-6">
          <Approval permission={example === "Permission"} />
        </div>
      )}
      {example === "Queue" && (
        <QueuedRunsControl
          canOperateThread={false}
          environmentId={environmentId}
          threadId={ThreadId.make("preview")}
          optimisticMessages={[
            {
              id: MessageId.make("preview-message"),
              text: "Check the layout on a narrow screen too.",
              inputIntent: "queued_turn",
              attachments: [],
            },
          ]}
          editingRunId={null}
          editBlockedReason={null}
          timestampFormat="locale"
          onEditQueuedRun={() => {}}
          onCancelEdit={() => {}}
          onOpenThread={() => {}}
          onImageExpand={() => {}}
        />
      )}
      <ComposerSurface.Shell>
        <ComposerSurface.Host>
          <form
            ref={form}
            data-chat-composer-form="true"
            onSubmit={(event) => event.preventDefault()}
          >
            {example === "Queue" && (
              <ComposerBanner.Dock>
                <ComposerBanner.Column>
                  <ComposerBannerStack
                    items={[
                      {
                        id: "status",
                        variant: "info",
                        icon: <InfoIcon />,
                        title: "Message queued",
                        description: "Waiting for the current turn to finish.",
                      },
                      ...(notice
                        ? [
                            {
                              id: "warning",
                              variant: "warning" as const,
                              icon: <AlertTriangleIcon />,
                              title: "Connection interrupted",
                              description: "Reconnecting to the workspace.",
                              dismissLabel: "Dismiss warning",
                              onDismiss: () => setNotice(false),
                            },
                          ]
                        : []),
                    ]}
                  />
                </ComposerBanner.Column>
              </ComposerBanner.Dock>
            )}
            <div data-chat-composer-main-surface="true" className={composerMainSurfaceClassName()}>
              <input
                ref={setAnchor}
                value={draft}
                aria-label="Preview message"
                role="combobox"
                aria-expanded={!!visibleItem}
                aria-autocomplete="list"
                aria-controls={visibleItem ? "preview-list" : undefined}
                aria-activedescendant={
                  visibleItem
                    ? composerSuggestionOptionId("preview-list", visibleItem.id)
                    : undefined
                }
                className="w-full rounded-xl bg-transparent px-4 py-4 text-sm placeholder:text-placeholder outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring/60"
                placeholder="Try /, @ or $"
                onChange={(event) => {
                  setDraft(event.target.value);
                  setDismissed(false);
                  setHighlight(null);
                }}
                onKeyDown={(event) => {
                  if (!visibleItem) return;
                  if (event.key === "Escape") setDismissed(true);
                  if (event.key === "Enter") select(visibleItem);
                  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    setHighlight(
                      items[
                        (items.indexOf(visibleItem) +
                          (event.key === "ArrowUp" ? -1 : 1) +
                          items.length) %
                          items.length
                      ]!.id,
                    );
                  }
                }}
              />
              <div className="flex items-center justify-between px-2 pb-2">
                <ModelPicker initiallyOpen={example === "Models"} />
                <span className="px-2 text-xs text-muted-foreground">Preview only</span>
              </div>
              {visibleItem && (
                <ComposerCommandMenuLayer anchor={anchor}>
                  <ComposerCommandMenu
                    listId="preview-list"
                    composerFormRef={form}
                    items={items}
                    resolvedTheme={dark ? "dark" : "light"}
                    isLoading={false}
                    triggerKind={
                      visibleItem.type === "path"
                        ? "path"
                        : visibleItem.type === "skill"
                          ? "skill"
                          : "slash-command"
                    }
                    activeItemId={visibleItem.id}
                    onHighlightedItemChange={setHighlight}
                    onSelect={select}
                    onDismiss={() => setDismissed(true)}
                  />
                </ComposerCommandMenuLayer>
              )}
            </div>
          </form>
        </ComposerSurface.Host>
      </ComposerSurface.Shell>
    </div>
  );
}

function Preview() {
  const [dark, setDark] = useState(true);
  const [open, setOpen] = useState(false);
  const [example, setExample] = useState<Example>(examples[0]);
  const [revision, setRevision] = useState(0);
  function show(next: Example) {
    setOpen(false);
    setExample(next);
    setRevision((value) => value + 1);
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <main className="h-dvh overflow-auto scrollbar-gutter-both bg-background text-foreground">
      <div className="mx-auto flex min-h-[min(100dvh,38rem)] max-w-3xl flex-col px-4 py-8">
        <header className="flex items-center gap-2">
          <h1 className="mr-auto text-base font-medium">Composer preview</h1>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            <CommandIcon />
            Palette
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Reset example"
            onClick={() => show(example)}
          >
            <RotateCcwIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Switch theme"
            onClick={() => {
              setDark(document.documentElement.classList.toggle("dark"));
              show(example);
            }}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </Button>
        </header>
        <nav
          aria-label="Examples"
          className="mt-4 flex flex-wrap gap-1 border-t border-border pt-4"
        >
          {examples.map((name) => (
            <Button
              key={name}
              size="sm"
              variant={name === example ? "secondary" : "ghost-muted"}
              aria-pressed={name === example}
              onClick={() => show(name)}
            >
              {name}
            </Button>
          ))}
        </nav>
        <ExampleComposer key={revision} dark={dark} example={example} />
      </div>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandDialogPopup aria-label="Command palette" className="overflow-hidden">
          <CommandPaletteContent
            items={examples}
            inputProps={{ placeholder: "Find an example…", "aria-label": "Find an example" }}
            footerActionLabel="Open"
          >
            <AutocompleteEmpty>No matching examples</AutocompleteEmpty>
            <CommandList>
              {(name: Example) => (
                <CommandItem key={name} value={name} onClick={() => show(name)}>
                  {name}
                </CommandItem>
              )}
            </CommandList>
          </CommandPaletteContent>
        </CommandDialogPopup>
      </CommandDialog>
    </main>
  );
}

document.documentElement.dataset.themeId = "default";
document.documentElement.classList.add("dark");
const router = createRouter({
  routeTree: createRootRoute({ component: Preview }),
  history: createMemoryHistory({ initialEntries: ["/"] }),
});
createRoot(document.getElementById("root")!).render(
  <GTProvider>
    <RouterProvider router={router} />
  </GTProvider>,
);
