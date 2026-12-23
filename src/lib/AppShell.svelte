<script lang="ts">
  import { onMount, tick, untrack } from "svelte";
  import type { Snippet } from "svelte";
  import { navigating, page } from "$app/state";
  import { afterNavigate, beforeNavigate, goto } from "$app/navigation";
  import {
    ArrowDownToLine,
    ArrowUpFromLine,
    ArrowUpRight,
    ChevronDown,
    ChevronUp,
    Users,
    Compass,
    ExternalLink,
    Info,
    RefreshCw,
    Search,
    X,
  } from "@lucide/svelte";
  import {
    QUESTS,
    SAMPLE_PROFILES,
    accountBadge,
    SKILLS,
    type Profile,
  } from "../data";
  import { wikiHref } from "../wiki";
  import { getCompass, setPlayerActions } from "./compassContext";
  import { fetchPlayer } from "./playerClient";
  import { publicProfileId } from "./playerName";
  import { readRememberedPlayer } from "./rememberedPlayer";
  import {
    NAV_GROUPS,
    SECTION_LINKS,
    PHONE_TABS,
    bossPath,
    questPath,
    routeFor,
    skillPath,
    type RouteId,
  } from "./navigation";
  import GameArt from "./components/GameArt.svelte";
  import PlayerPortrait from "./components/PlayerPortrait.svelte";
  import SearchField from "./components/SearchField.svelte";
  import Button from "./components/Button.svelte";
  import SourceBanner from "./components/SourceBanner.svelte";
  import FirstVisit from "./components/FirstVisit.svelte";
  import GuestScope from "./components/GuestScope.svelte";
  import { profileSourceNotice } from "./sourceStatus";
  import { startVisibleRefresh } from "./visibleRefresh";
  import IconButton from "./components/IconButton.svelte";
  import ThemePicker from "./components/ThemePicker.svelte";
  import {
    parseExport,
    parseSaved,
    rememberActive,
    restorePrevious,
    SAVE_KEY,
  } from "./profileStore";
  import { collectBackups, collectProgress } from "./progressKeys";
  import { recordXp } from "./xpHistoryStore";
  import { parseRoster } from "./rosterLink";
  import type { SavedState } from "./compassContext";
  import {
    applyMove,
    moveUrl,
    NEW_SITE,
    readMove,
    showsMove,
  } from "./siteMove";
  import type { Keep } from "./guest";
  import "./shell.css";

  let { children }: { children: Snippet } = $props();
  const controller = getCompass();
  const saved = controller.state,
    storageError = controller.storageError,
    ready = controller.ready,
    compact = controller.compact,
    notice = controller.notice,
    unreadable = controller.unreadableSave,
    sync = controller.syncState;
  const TITLES: Record<RouteId, string> = {
    home: "Your route",
    quests: "Quests",
    skills: "Skills",
    money: "Ironman money",
    bossing: "Bossing",
    players: "Players",
    groups: "Group Ironman",
    "group-quests": "Group quests",
    compare: "Compare players",
    activity: "Activity",
    levels: "Update levels",
  };
  let profile = $derived($saved.profiles.find((p) => p.id === $saved.activeId));
  let route = $derived(routeFor(page.url.pathname));
  let peopleRoute = $derived(
    ["players", "groups", "group-quests", "activity"].includes(route),
  );
  // One quest, skill or boss, or the money guide: a shared link, readable without a saved player.
  let detail = $derived(
    !page.error &&
      (route === "money" ||
        (["quests", "skills", "bossing"].includes(route) &&
          !!(page.params.id ?? page.params.name))),
  );
  // Also true while prerendering, which is what puts the guide in the HTML.
  let guest = $derived(
    detail &&
      (!$ready || ($saved.welcomed === false && !$storageError) || !profile),
  );
  // A teammate's group link: the page itself asks which players to add.
  let invited = $derived(
    route === "groups" && parseRoster(page.url.search).length > 0,
  );
  let showFirstVisit = $derived(
    $ready &&
      !page.error &&
      !detail &&
      (($saved.welcomed === false && !$storageError && !invited) ||
        (!profile && !peopleRoute)),
  );
  let bossBar = $derived(
    route === "bossing" &&
      !!page.params.id &&
      !page.error &&
      !guest &&
      !showFirstVisit &&
      !!profile,
  );
  let hasPublicPlayer = $derived(
    $saved.profiles.some((p) => p.source === "hiscores"),
  );
  let samples = $derived(
    $saved.profiles.filter((p) => SAMPLE_PROFILES.some((s) => s.id === p.id)),
  );
  let search = $state(""),
    // Results render only while the dialog is open: ~400 rows otherwise bloat every page's HTML.
    searchOpen = $state(false),
    activeResult = $state(0),
    lookupName = $state(""),
    lookupError = $state(""),
    lookupLoading = $state(false),
    shortcut = $state("Ctrl K");
  let query = $derived(search.toLowerCase());
  // Bosses and products bring heavy data, so they arrive when search first opens.
  let extras = $state.raw<typeof import("./searchExtras")>(),
    extrasFailed = $state(false);
  type Result = {
    href: string;
    open: string;
    name: string;
    detail: string;
    image?: string;
    wiki: string;
  };
  /** Grouped in the order they are listed; `index` drives the arrow keys and Enter. */
  let resultGroups = $derived.by(() => {
    const found = extras?.searchExtras(query);
    const groups: [string, Result[]][] = [
      [
        "Quests",
        QUESTS.filter((q) => q.name.toLowerCase().includes(query)).map((q) => ({
          href: questPath(q.id),
          open: "Open preparation for " + q.name,
          name: q.name,
          detail: `${q.members ? "Members" : "Free-to-play"} ${q.kind ?? "quest"} · ${q.difficulty}`,
          image: q.icon,
          wiki: q.wiki,
        })),
      ],
      [
        "Skills",
        SKILLS.filter((s) => s.name.toLowerCase().includes(query)).map((s) => ({
          href: skillPath(s.name),
          open: "Open training for " + s.name,
          name: s.name,
          detail: `${s.category} · ${
            !guest && profile?.levels[s.name] != null
              ? "level " + profile.levels[s.name]
              : "not recorded"
          }`,
          image: s.icon,
          wiki: s.wiki,
        })),
      ],
      [
        "Bosses",
        (found?.bosses ?? []).map((b) => ({
          href: bossPath(b.id),
          open: "Open boss guide for " + b.name,
          name: b.name,
          detail: `${b.members ? "Members" : "Free-to-play"} · level ${b.level}`,
          image: b.image,
          wiki: b.wiki,
        })),
      ],
      [
        "Items",
        (found?.products ?? []).map((p) => ({
          href: extras!.makersPath(p),
          open: "See who can make " + p.title,
          name: p.title,
          detail: `${p.skill} ${p.level} · who can make it`,
          image: p.image,
          wiki: p.wiki,
        })),
      ],
    ];
    let index = 0;
    return groups
      .filter(([, rows]) => rows.length)
      .map(([label, rows]) => ({
        label,
        rows: rows.map((row) => ({ ...row, index: index++ })),
      }));
  });
  let results = $derived(resultGroups.flatMap((group) => group.rows));
  let lookupKind = $state<Profile["kind"]>("Regular account");
  let lookupMode = $state<Profile["mode"]>("f2p");
  let searchDialog: HTMLDialogElement,
    aboutDialog: HTMLDialogElement,
    lookupDialog: HTMLDialogElement;
  let request: AbortController | undefined;
  let rememberedStarted = false;
  let main: HTMLElement, topbar: HTMLElement, scroller: HTMLElement;
  // On desktop the content scrolls under the top bar, so SvelteKit's window
  // scroll handling can't reach it: start new pages at the top and give the
  // back button its old position.
  const scrollSpots = new Map<string, number>();
  beforeNavigate(({ from }) => {
    if (scroller && from) scrollSpots.set(from.url.href, scroller.scrollTop);
  });
  afterNavigate(({ from, to, type }) => {
    if (!scroller) return;
    if (type === "popstate")
      scroller.scrollTop = (to && scrollSpots.get(to.url.href)) ?? 0;
    else if (!to?.url.hash && from?.url.pathname !== to?.url.pathname)
      scroller.scrollTop = 0;
  });
  let playerButton = $state<HTMLButtonElement>();
  // Popovers sit in the top layer, so place the menu under its button by hand.
  function placePlayerMenu(event: ToggleEvent) {
    if (event.newState !== "open" || !playerButton) return;
    const menu = event.currentTarget as HTMLElement;
    const box = playerButton.getBoundingClientRect();
    menu.style.top = box.bottom + 6 + "px";
    menu.style.right =
      Math.max(8, document.documentElement.clientWidth - box.right) + "px";
  }
  let section = $derived(PHONE_TABS.find((tab) => tab.matches.includes(route)));
  let sectionLinks = $derived(
    !page.error && !showFirstVisit && !bossBar && section
      ? SECTION_LINKS[section.id]
      : undefined,
  );
  // Tapping the phone tab you are already in opens every page of that section.
  type SheetLink = { label: string; href: string; image?: string };
  let sectionSheet: HTMLDialogElement;
  let sheetTab = $state<(typeof PHONE_TABS)[number]>();
  const PEOPLE_PAGES: RouteId[] = ["compare", "activity", "groups", "players"];
  function sheetGroups(id: RouteId): { title?: string; links: SheetLink[] }[] {
    if (id !== "skills") return [{ links: sheetLinks(id) }];
    return [
      {
        links: [
          { label: "All skills", href: "/skills", image: "Skills_icon.png" },
        ],
      },
      // Same order as the Skills page list: by category, then as listed.
      ...["Combat", "Gathering", "Artisan", "Support", "Elite"].map(
        (title) => ({
          title,
          links: SKILLS.filter((s) => s.category === title).map((s) => ({
            label: s.name,
            href: skillPath(s.name),
            image: s.icon,
          })),
        }),
      ),
    ];
  }
  function sheetLinks(id: RouteId): SheetLink[] {
    if (id === "bossing")
      return [
        { label: "Ladder", href: "/bossing" },
        { label: "All bosses", href: "/bossing?view=all" },
        { label: "Collection log", href: "/bossing?view=log" },
      ];
    if (id === "players")
      return PEOPLE_PAGES.map((page) =>
        NAV_GROUPS.flatMap((g) => g.items).find((item) => item.id === page)!,
      );
    return SECTION_LINKS[id] ?? [];
  }
  // Home and Money are a single page each, so they have no sheet.
  const hasSheet = (id: RouteId) => id !== "home" && id !== "money";
  let inSection = (tab: (typeof PHONE_TABS)[number]) =>
    !page.error && !showFirstVisit && tab.matches.includes(route);
  function closePlayerMenu() {
    document.getElementById("player-menu")?.hidePopover();
    compact.set(false);
  }
  setPlayerActions({ lookup: (name) => openLookup(name ?? "") });
  let selectedView = $derived(
    !page.error && ["home", "quests", "skills"].includes(route),
  );
  let sourceNotice = $derived(
    $ready && selectedView && !showFirstVisit && !guest && profile
      ? profileSourceNotice(
          profile,
          $sync[profile.id],
          route as "home" | "quests" | "skills",
        )
      : null,
  );
  let syncSelection = $derived(
    $ready && selectedView && profile?.source === "hiscores" ? profile.id : "",
  );
  $effect(() => {
    const id = syncSelection;
    if (
      id &&
      typeof document !== "undefined" &&
      document.visibilityState !== "hidden"
    )
      untrack(
        () =>
          void controller.refreshPlayers([id], {
            staleOnly: true,
            scope: "shell",
          }),
      );
    return () => controller.cancelRefreshScope("shell");
  });
  // Here because the shell is always mounted: every Hiscores read becomes XP history.
  $effect(() => {
    if ($ready)
      recordXp($saved.profiles.filter((p) => p.source === "hiscores"));
  });
  function abortLookup() {
    request?.abort();
    request = undefined;
    lookupLoading = false;
  }
  function openLookup(
    name = profile?.source === "hiscores"
      ? profile.name
      : readRememberedPlayer(),
  ) {
    abortLookup();
    lookupName = name;
    lookupKind =
      profile?.kind === "Group Ironman" ? "Group Ironman" : "Regular account";
    lookupMode = profile?.mode ?? "f2p";
    chosenMode = undefined;
    pendingKeep = undefined;
    lookupError = "";
    if (!lookupDialog.open) lookupDialog.showModal();
    lookupDialog.querySelector("input")?.focus();
  }
  // The mode picked on the first-visit screen, and the guest's refused tick.
  let chosenMode = $state<Profile["mode"]>();
  let pendingKeep: Keep | undefined;
  function guestLookup(keep?: Keep) {
    openLookup();
    // The guest reads members guides, not the sample profile's F2P.
    lookupMode = "members";
    pendingKeep = keep;
  }
  function closeLookup() {
    abortLookup();
    lookupDialog.close();
    if (pendingKeep)
      controller.notify("Not saved. Add your character, then tick it again.");
    pendingKeep = undefined;
  }
  function openSearch() {
    searchOpen = true;
    activeResult = 0;
    if (!extras)
      import("./searchExtras").then(
        (loaded) => (extras = loaded),
        () => (extrasFailed = true),
      );
    if (!searchDialog.open) searchDialog.showModal();
    const input = searchDialog.querySelector<HTMLInputElement>("input");
    input?.focus();
    input?.select();
  }
  function onSearchKeydown(event: KeyboardEvent) {
    if (event.isComposing || !results.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      activeResult = (activeResult + step + results.length) % results.length;
      document
        .getElementById("search-row-" + activeResult)
        ?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      searchDialog.close();
      navigate(results[activeResult].href);
    }
  }
  async function lookup(name: string) {
    abortLookup();
    const current = new AbortController();
    request = current;
    lookupLoading = true;
    lookupError = "";
    const kind = lookupKind,
      mode = lookupMode;
    try {
      const player = await fetchPlayer(name, current.signal);
      if (current.signal.aborted || request !== current) return;
      const id = publicProfileId(player.name);
      const isNew = !$saved.profiles.some((p) => p.id === id);
      const fromGuest = guest;
      const keep = pendingKeep;
      pendingKeep = undefined;
      controller.addPlayer(player, kind, mode);
      const added = $saved.profiles.find((p) => p.id === id);
      if (isNew && chosenMode && added)
        controller.updatePlayer(id, { kind: added.kind, mode: chosenMode });
      if (keep) controller.updateProfile(keep);
      request = undefined;
      lookupLoading = false;
      lookupDialog.close();
      controller.notify(
        keep
          ? "Player loaded and your last change saved."
          : "Public player snapshot loaded. Existing checks are kept.",
      );
      if (fromGuest) {
        // The button that opened the lookup goes with the guest view.
        await tick();
        main.focus({ preventScroll: true });
      }
    } catch (error) {
      if (current.signal.aborted || request !== current) return;
      request = undefined;
      lookupLoading = false;
      lookupError =
        error instanceof Error
          ? error.message
          : "Player lookup is unavailable. Try again later.";
    }
  }
  function navigate(href: string) {
    compact.set(false);
    void goto(href);
  }
  function firstVisitLookup(
    name: string,
    mode: Profile["mode"] | undefined,
    kind: Profile["kind"],
  ) {
    openLookup(name);
    lookupKind = kind;
    chosenMode = mode;
    lookupMode = mode ?? "f2p";
    void lookup(name);
  }
  // Keeps focus on the page when the toast that holds it goes away.
  let toast: HTMLElement;
  $effect.pre(() => {
    if (!$notice?.action && toast?.contains(document.activeElement))
      main.focus({ preventScroll: true });
  });
  let oldSite = $state(false);
  let incoming = $state<Record<string, string>>();
  const clearMoveHash = () =>
    history.replaceState(
      history.state,
      "",
      location.pathname + location.search,
    );
  onMount(async () => {
    oldSite = showsMove(location.hostname, import.meta.env.MODE);
    if (!location.hash.startsWith("#move=")) return;
    incoming = await readMove(location.hash);
    if (incoming) return;
    clearMoveHash();
    controller.notify(
      "That move link couldn't be read. Use Export and Import instead.",
    );
  });
  async function moveProgress() {
    try {
      const url = await moveUrl(collectProgress(localStorage));
      if (url) return location.assign(url);
      controller.notify(
        "Too much for a link. Export it, then Import it on the new site.",
        { label: "Export", run: controller.exportProgress },
      );
    } catch {
      controller.notify("Couldn't make the move link. Use Export instead.");
    }
  }
  // Takes the replaced save into this tab too, so nothing writes the old one back.
  function reloadWith(next: SavedState | undefined) {
    if (next) {
      controller.state.set(next);
      rememberActive(next);
    }
    location.reload();
  }
  function acceptMove() {
    try {
      applyMove(localStorage, incoming!);
    } catch {
      controller.notify(
        "Couldn't save that progress here, so nothing was changed.",
      );
      return;
    }
    clearMoveHash();
    reloadWith(parseSaved(incoming![SAVE_KEY]));
  }
  let canRestore = $state(false);
  function openAbout() {
    try {
      canRestore = Object.keys(collectBackups(localStorage)).length > 0;
    } catch {
      canRestore = false;
    }
    aboutDialog.showModal();
  }
  function restore() {
    if (
      !confirm(
        "Swap back to the progress saved before the last replace? Your current progress is kept, so you can restore it again.",
      )
    )
      return;
    try {
      reloadWith(restorePrevious(localStorage));
    } catch {
      // The toast would sit behind the modal dialog.
      aboutDialog.close();
      controller.notify(
        "Couldn't restore the previous progress, so nothing was changed.",
      );
    }
  }
  let importInput: HTMLInputElement;
  async function importFile() {
    const file = importInput.files?.[0];
    importInput.value = "";
    if (!file) return;
    const text = await file.text().catch(() => "");
    if (!parseExport(text))
      return controller.notify("That file isn't a Compass progress export.");
    if (
      !confirm(
        `Replace the progress saved in this browser with ${file.name}? The current progress is backed up first.`,
      )
    )
      return;
    if (controller.importProgress(text)) location.reload();
  }
  onMount(() => {
    shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
    const unready = ready.subscribe((isReady) => {
      if (!isReady || rememberedStarted) return;
      rememberedStarted = true;
      const name = readRememberedPlayer();
      if (!name) return;
      let id: string;
      try {
        id = publicProfileId(name);
      } catch {
        return;
      }
      const existing = $saved.profiles.find(
        (p) => p.id === id && p.source === "hiscores",
      );
      if (existing) controller.selectProfile(existing.id);
      if (!existing) {
        openLookup(name);
        void lookup(name);
      }
    });
    const refreshSelected = () => {
      if (
        $ready &&
        selectedView &&
        document.visibilityState !== "hidden" &&
        profile?.source === "hiscores"
      )
        void controller.refreshPlayers([profile.id], {
          staleOnly: true,
          scope: "shell",
        });
    };
    const stopRefresh = startVisibleRefresh(refreshSelected);
    const keydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!document.querySelector("dialog[open]") || searchDialog.open)
          openSearch();
      }
    };
    window.addEventListener("keydown", keydown);
    // The section sheet belongs to the phone tabs, and is only styled while they show.
    const phoneWidth = matchMedia("(max-width: 760px)");
    const closeSheet = () => sectionSheet.close();
    phoneWidth.addEventListener("change", closeSheet);
    const headerSize = new ResizeObserver(() => {
      document.documentElement.style.setProperty(
        "--topbar-height",
        topbar.getBoundingClientRect().height + "px",
      );
    });
    headerSize.observe(topbar);
    return () => {
      unready();
      abortLookup();
      window.removeEventListener("keydown", keydown);
      phoneWidth.removeEventListener("change", closeSheet);
      headerSize.disconnect();
      stopRefresh();
      document.documentElement.style.removeProperty("--topbar-height");
    };
  });
</script>

{#snippet portrait(p: Profile, size: number)}
  {#if p.source === "hiscores"}<PlayerPortrait
      name={p.name}
      {size}
    />{:else}<span
      class="player-badge"
      style:width={size + "px"}
      style:height={size + "px"}
      ><GameArt file={accountBadge(p.kind)} size={size - 12} /></span
    >{/if}
{/snippet}

{#snippet reloadNote()}
  <p role="alert">Couldn't load this part of Compass.</p>
  <Button onclick={() => location.reload()}>Reload to update</Button>
{/snippet}

{#snippet highlighted(text: string)}
  {@const at = query ? text.toLowerCase().indexOf(query) : -1}
  {#if at < 0}{text}{:else}{text.slice(0, at)}<mark
      >{text.slice(at, at + query.length)}</mark
    >{text.slice(at + query.length)}{/if}
{/snippet}

<div
  class:is-compact={$compact && !!profile && !guest && route === "skills"}
  class="app-shell"
>
  <a
    href="#main-content"
    class="skip-link"
    onclick={(event) => {
      event.preventDefault();
      main.focus();
    }}>Skip to content</a
  >
  <div class="workspace">
    <header class="topbar" bind:this={topbar}>
      <div class="topbar-row">
        <a class="brand" href="/" aria-label="RS3 Compass home"
          ><span class="brand-mark"
            ><Compass size={18} strokeWidth={1.75} /></span
          ><span class="brand-name">RS3 Compass</span></a
        >
        <span class="topbar-title"
          >{page.error
            ? page.status === 404
              ? "Page not found"
              : "Something went wrong"
            : showFirstVisit
              ? "Welcome"
              : TITLES[route]}</span
        >
        <nav class="topbar-nav" aria-label="Main navigation">
          {#each PHONE_TABS.filter((tab) => tab.id !== "home") as item (item.id)}
            {@const links = SECTION_LINKS[item.id]}
            <div class="nav-entry">
              <a
                href={item.href}
                aria-current={!page.error &&
                !showFirstVisit &&
                item.matches.includes(route)
                  ? "page"
                  : undefined}
                onclick={() => compact.set(false)}
                ><GameArt
                  file={item.image}
                  size={18}
                />{item.label}{#if links}<ChevronDown
                    size={12}
                    aria-hidden="true"
                  />{/if}</a
              >
              {#if links}<div class="nav-menu">
                  {#each links as link (link.id)}<a
                      href={link.href}
                      aria-current={route === link.id ? "page" : undefined}
                      onclick={(event) => {
                        // Drop focus so :focus-within lets the menu close after navigating.
                        event.currentTarget.blur();
                        compact.set(false);
                      }}><GameArt file={link.image} size={20} />{link.label}</a
                    >{/each}
                </div>{/if}
            </div>
          {/each}
        </nav>
        <button
          class="search-trigger"
          aria-label="Search quests, skills, bosses and items"
          title="Search quests, skills, bosses and items"
          onclick={openSearch}
          ><Search size={15} /><span>Search</span><kbd>{shortcut}</kbd></button
        >
        {#if profile && !showFirstVisit && !guest}
          <button
            class="player-button"
            bind:this={playerButton}
            popovertarget="player-menu"
            aria-label={`${profile.name}, ${profile.mode === "f2p" ? "F2P" : "Members"}. Player menu`}
            >{@render portrait(profile, 24)}<span class="player-name"
              >{profile.name}</span
            ><span class="player-mode"
              >· {profile.mode === "f2p" ? "F2P" : "Members"}</span
            ><ChevronDown size={14} /></button
          >
          <div
            class="player-menu"
            id="player-menu"
            popover
            onbeforetoggle={placePlayerMenu}
          >
            <div class="player-menu-head">
              {@render portrait(profile, 36)}<span
                ><strong>{profile.name}</strong><small
                  >{profile.kind}{profile.source === "hiscores"
                    ? ""
                    : " · sample"}</small
                ></span
              >
            </div>
            <div
              class="access-segments"
              role="group"
              aria-label="Planning view"
            >
              <button
                aria-pressed={profile.mode === "f2p"}
                onclick={() =>
                  controller.updateProfile((p) => ({ ...p, mode: "f2p" }))}
                >F2P</button
              ><button
                aria-pressed={profile.mode === "members"}
                onclick={() =>
                  controller.updateProfile((p) => ({ ...p, mode: "members" }))}
                >Members</button
              >
            </div>
            <a class="menu-item" href="/levels" onclick={closePlayerMenu}
              ><RefreshCw size={15} />Update levels</a
            ><a class="menu-item" href="/players" onclick={closePlayerMenu}
              ><Users size={15} />Players</a
            ><button
              class="menu-item"
              onclick={() => {
                closePlayerMenu();
                controller.exportProgress();
              }}><ArrowDownToLine size={15} />Export progress</button
            ><button
              class="menu-item"
              onclick={() => {
                closePlayerMenu();
                importInput.click();
              }}><ArrowUpFromLine size={15} />Import progress</button
            >
            <div class="menu-themes">
              <span>Theme</span><ThemePicker />
            </div>
          </div>
        {:else if $ready && !showFirstVisit}
          <Button className="topbar-lookup" onclick={() => openLookup("")}
            >Look up a player</Button
          >
        {/if}
      </div>
      {#if bossBar && profile}<div class="topbar-quest">
          {#await import("./components/BossBar.svelte") then { default: BossBar }}
            <BossBar {profile} selectedId={page.params.id ?? ""} />
          {:catch}
            {@render reloadNote()}
          {/await}
        </div>{/if}
      {#if sectionLinks}<nav
          class="topbar-sub"
          aria-label="{section?.label} pages"
        >
          {#each sectionLinks as link (link.id)}<a
              href={link.href}
              aria-current={route === link.id ? "page" : undefined}
              onclick={() => compact.set(false)}>{link.label}</a
            >{/each}
        </nav>{/if}
      <div class="route-progress" class:active={!!navigating.to}></div>
    </header>
    <div class="content-scroll" bind:this={scroller}>
      <main
        id="main-content"
        class="main-content"
        bind:this={main}
        tabindex="-1"
      >
        {#if $unreadable !== undefined}<div
            class="notice storage-alert"
            role="alert"
          >
            <div>
              <strong>Saved progress could not be read.</strong>
              <p>
                Nothing is being saved. Download the saved text or import an
                export. Start fresh backs it up first.
              </p>
            </div>
            <Button onclick={controller.downloadUnreadableSave}
              ><ArrowDownToLine size={16} /> Download saved text</Button
            ><Button onclick={() => importInput.click()}
              ><ArrowUpFromLine size={16} /> Import progress</Button
            ><Button variant="primary" onclick={controller.startFresh}
              >Start fresh</Button
            >
          </div>
        {:else if $storageError}<div class="notice storage-alert" role="alert">
            <div>
              <strong>Your latest changes are not saved.</strong>
              <p>Export your progress before closing this tab.</p>
            </div>
            <Button onclick={controller.exportProgress}
              ><ArrowDownToLine size={16} /> Export progress</Button
            >
          </div>{/if}
        {#if oldSite}<div class="notice storage-alert" role="alert">
            <div>
              <strong>RS3 Compass has moved to {new URL(NEW_SITE).host}.</strong
              >
              <p>
                This address closes in April 2027. Progress is saved per
                address, so bring yours along in one click.
              </p>
            </div>
            <Button variant="primary" onclick={moveProgress}
              >Move my progress</Button
            >
          </div>{/if}
        {#if incoming}<div class="notice storage-alert" role="alert">
            <div>
              <strong>Bring your progress over from the old address?</strong>
              <p>
                This replaces any Compass progress already saved in this browser
                here. You can restore it from About.
              </p>
            </div>
            <Button variant="primary" onclick={acceptMove}>Move progress</Button
            ><Button
              onclick={() => {
                incoming = undefined;
                clearMoveHash();
              }}>Not now</Button
            >
          </div>{/if}
        {#if sourceNotice}<SourceBanner
            notice={sourceNotice}
            onRetry={() => {
              if (profile) void controller.refreshPlayers([profile.id]);
            }}
          />{/if}
        {#if guest}
          <GuestScope unready={!$ready} prompt={guestLookup}>
            {@render children()}
          </GuestScope>
        {:else if showFirstVisit}
          <FirstVisit
            {samples}
            canEnterByHand={!!profile}
            onLookup={firstVisitLookup}
            onSample={(id) => {
              controller.selectProfile(id);
              navigate("/");
            }}
            onManual={() => controller.welcome()}
          />
        {:else if $ready && (profile || peopleRoute || page.error)}
          {@render children()}
        {/if}
        <footer class="workspace-footer">
          <span>Unofficial RuneScape fan project · Artwork © Jagex</span><button
            onclick={openAbout}>About <ArrowUpRight size={12} /></button
          >
        </footer>
      </main>
    </div>
    <nav class="phone-tabs" aria-label="Sections">
      {#each PHONE_TABS as tab}
        {@const here = inSection(tab)}
        <a
          href={tab.href}
          aria-current={here ? "page" : undefined}
          aria-haspopup={here && hasSheet(tab.id) ? "dialog" : undefined}
          onclick={(event) => {
            compact.set(false);
            if (here && hasSheet(tab.id)) {
              event.preventDefault();
              sheetTab = tab;
              sectionSheet.showModal();
            }
          }}
          ><GameArt file={tab.image} size={22} /><span class="tab-label"
            >{tab.label}{#if here && hasSheet(tab.id)}<ChevronUp
                size={12}
                aria-hidden="true"
              />{/if}</span
          ></a
        >
      {/each}
    </nav>
    <dialog
      class="app-dialog section-sheet"
      bind:this={sectionSheet}
      aria-labelledby="section-sheet-title"
      onclick={(event) => {
        if (event.target === sectionSheet) sectionSheet.close();
      }}
    >
      {#if sheetTab}
        <div class="dialog-heading">
          <h2 id="section-sheet-title">{sheetTab.label}</h2>
          <IconButton
            framed={false}
            label="Close"
            onclick={() => sectionSheet.close()}><X size={20} /></IconButton
          >
        </div>
        <nav aria-labelledby="section-sheet-title">
          {#each sheetGroups(sheetTab.id) as { title, links } (title)}
            {#if title}<h3 class="sheet-group">{title}</h3>{/if}
            <div class="sheet-links" class:grid={sheetTab.id === "skills"}>
              {#each links as link (link.href)}
                <a
                  href={link.href}
                  aria-current={page.url.pathname + page.url.search ===
                    link.href ||
                  (page.url.pathname === link.href &&
                    !page.url.searchParams.has("view"))
                    ? "page"
                    : undefined}
                  onclick={() => sectionSheet.close()}
                  >{#if link.image}<GameArt
                      file={link.image}
                      size={20}
                    />{/if}{link.label}</a
                >
              {/each}
            </div>
          {/each}
        </nav>
      {/if}
    </dialog>
  </div>
  <!-- Loaded only once there is a public player to recap: it brings the boss list with it. -->
  {#if $ready && hasPublicPlayer}
    {#await import("./components/RecapCard.svelte") then { default: RecapCard }}
      <RecapCard screen />
    {:catch}
      <div class="toast">{@render reloadNote()}</div>
    {/await}
  {/if}
  <input
    type="file"
    accept="application/json"
    hidden
    bind:this={importInput}
    onchange={importFile}
  />
  <!-- Always mounted: screen readers miss a live region that arrives with its text. -->
  <div class={$notice ? "toast" : "sr-only"} role="status" bind:this={toast}>
    {#if $notice}<Info size={17} />{$notice.message}{#if $notice.action}<Button
          onclick={$notice.action.run}>{$notice.action.label}</Button
        >{/if}{/if}
  </div>
  <dialog
    class="app-dialog search-dialog"
    bind:this={searchDialog}
    onclose={() => (searchOpen = false)}
    aria-labelledby="search-title"
  >
    <h2 id="search-title" class="sr-only">
      Search quests, skills, bosses and items
    </h2>
    <div class="search-dialog-bar">
      <SearchField
        className="search-dialog-field"
        label="Search quests, skills, bosses and items"
        placeholder="Search quests, bosses, items…"
        value={search}
        onChange={(value) => {
          search = value;
          activeResult = 0;
          searchDialog.querySelector(".search-results")!.scrollTop = 0;
        }}
        onkeydown={onSearchKeydown}
        aria-controls="search-results"
        aria-activedescendant={results.length
          ? "search-row-" + activeResult
          : undefined}
        autocomplete="off"
      /><kbd class="search-esc">Esc</kbd><IconButton
        framed={false}
        className="search-close"
        label="Close search"
        onclick={() => searchDialog.close()}><X size={20} /></IconButton
      >
    </div>
    <div
      class="search-results"
      id="search-results"
      role="listbox"
      aria-label="Search results"
    >
      {#if searchOpen}
        {#each resultGroups as group (group.label)}
          <span class="rail-eyebrow">{group.label}</span>
          {#each group.rows as row (row.href)}
            <div class="search-row" role="presentation">
              <button
                class="search-result"
                id={"search-row-" + row.index}
                role="option"
                aria-selected={row.index === activeResult}
                class:active={row.index === activeResult}
                onmousemove={() => (activeResult = row.index)}
                aria-label={row.open}
                onclick={() => {
                  searchDialog.close();
                  navigate(row.href);
                }}
                >{#if row.image}<GameArt file={row.image} size={32} />{/if}<span
                  ><strong>{@render highlighted(row.name)}</strong><small
                    >{row.detail}</small
                  ></span
                ></button
              ><a
                class="search-wiki"
                href={wikiHref(row.wiki)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={row.name + " on RuneScape Wiki"}
                title={row.name + " on RuneScape Wiki (opens a new tab)"}
                ><ExternalLink size={16} /></a
              >
            </div>
          {/each}
        {/each}
        {#if extrasFailed}{@render reloadNote()}{:else if !results.length && (extras || !query.trim())}<p
            class="search-empty"
          >
            Nothing matches that search.
          </p>{/if}
      {/if}
    </div>
    <div class="search-foot">
      <span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span
        ><kbd>Enter</kbd> open in Compass</span
      ><span><kbd>Esc</kbd> close</span><span
        class="search-count"
        aria-live="polite">{results.length} results</span
      >
    </div>
  </dialog>
  <dialog
    class="app-dialog about-dialog"
    bind:this={aboutDialog}
    aria-labelledby="about-title"
  >
    <div class="dialog-heading">
      <div>
        <p class="about-kicker">Unofficial RuneScape fan project</p>
        <h2 id="about-title">About Compass</h2>
      </div>
      <IconButton
        framed={false}
        label="Close About"
        onclick={() => aboutDialog.close()}><X size={20} /></IconButton
      >
    </div>
    <p class="about-lead">
      Plan preparation for all current free-to-play quests, miniquests and
      sagas, plus training for all 29 skills. Seasonal content and the tutorial
      are labelled. Members coverage is still selective. Use the Wiki or in-game
      quest helper for walkthroughs.
    </p>
    <section class="about-section">
      <h3>Your data</h3>
      <p>
        Hiscores supplies public levels and statistics. Jagex's Adventurer's Log
        supplies available quest status and recent events; unavailable data
        never clears existing checks. Regular and Ironman accounts are detected
        from the Ironman Hiscores on each refresh; membership and Group Ironman
        are planning choices. Sample profiles are fictional.
      </p>
      <p>
        Progress stays in this browser. A functional cookie remembers the
        selected player name for later visits; no Jagex login is used.
        Saved-player management can switch, refresh or remove local profiles.
      </p>
    </section>
    <section class="about-section">
      <h3>Artwork and scope</h3>
      <p>
        RuneScape artwork belongs to Jagex and loads from RuneScape Wiki. No
        artwork is bundled. Shared boards, task claiming and shared supplies are
        not included; exports are not compatible with the original Ironbound
        guide.
      </p>
    </section>
    <div class="about-footer">
      <Button onclick={controller.exportProgress}
        ><ArrowDownToLine size={16} /> Export progress</Button
      ><Button
        onclick={() => {
          aboutDialog.close();
          importInput.click();
        }}><ArrowUpFromLine size={16} /> Import progress</Button
      >{#if canRestore}<Button onclick={restore}
          >Restore previous progress</Button
        >{/if}
      <div class="credit-links">
        <a href="https://runescape.wiki/" target="_blank" rel="noreferrer"
          >RuneScape Wiki ↗</a
        ><a
          href="https://ironbound-rs3-alex.alexmollard93.chatgpt.site/guide/"
          target="_blank"
          rel="noreferrer">Original guide ↗</a
        >
      </div>
    </div>
  </dialog>
  <dialog
    class="app-dialog lookup-dialog"
    bind:this={lookupDialog}
    aria-labelledby="lookup-title"
    oncancel={(event) => {
      event.preventDefault();
      closeLookup();
    }}
  >
    <div class="dialog-heading">
      <h2 id="lookup-title">Look up a player</h2>
      <IconButton
        framed={false}
        label="Close player lookup"
        onclick={closeLookup}><X size={20} /></IconButton
      >
    </div>
    <p class="muted">
      Imports public Hiscores and Adventurer's Log data. Your checks and notes
      are kept.
    </p>
    <form
      onsubmit={(event) => {
        event.preventDefault();
        void lookup(lookupName);
      }}
    >
      <label class="lookup-field"
        >Player name<input
          required
          maxlength="12"
          autocomplete="off"
          bind:value={lookupName}
          readonly={lookupLoading}
          aria-busy={lookupLoading}
        /></label
      >
      <label class="lookup-field"
        >Account type<select bind:value={lookupKind} disabled={lookupLoading}
          ><option value="Regular account">Detect from Hiscores</option><option
            value="Group Ironman">Group Ironman (can't be detected)</option
          ></select
        ></label
      >
      <p class="meta">
        {chosenMode
          ? `Planning as ${chosenMode === "f2p" ? "F2P" : "Members"}`
          : "F2P or Members follows your account"} · change it later from the player
        menu
      </p>
      {#if lookupError}<p role="alert">{lookupError}</p>{/if}
      {#if lookupLoading}<p role="status">Looking up player…</p>{/if}
      <div class="detail-actions">
        <Button type="submit" variant="primary" disabled={lookupLoading}
          >Import player</Button
        ><Button onclick={closeLookup}>Cancel</Button>
      </div>
    </form>
  </dialog>
</div>
