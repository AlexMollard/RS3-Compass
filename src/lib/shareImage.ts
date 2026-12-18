/**
 * Draws a summary card straight onto a canvas, in the active theme, and hands
 * it to the clipboard (or a download). The layout is plain data in, pixels out:
 * the page builds a CardModel (see shareCards.ts), this module knows nothing
 * about players or activity.
 */

import { wikiImage } from "../wiki";

export interface CardPlayer {
  name: string;
  /** Any CSS colour, `var(--hue-*)` included. Drawn only as a small square by the name. */
  colour: string;
}

export interface CardRow {
  label: string;
  /** One cell per player: the value, or running text in a `wrap` section. */
  cells: string[];
  /** Cells to draw in the accent colour (the leaders). */
  best?: boolean[];
  /** 0..1 per cell: a thin bar under the value, sized against the best. */
  bars?: number[];
  /** A big figure above each cell's text (wrap sections). */
  heads?: string[];
  /** Wiki file names of the label icon, and per cell a row of icons (wrap sections). */
  icon?: string;
  icons?: string[][];
  /** Right-hand aside, e.g. the size of a gap. */
  note?: string;
}

export interface CardSection {
  title: string;
  rows: CardRow[];
  /** Larger figures for the headline numbers. */
  big?: boolean;
  /** Cells are rows of icons under a big figure, rather than a single value. */
  wrap?: boolean;
}

export interface CardModel {
  title: string;
  subtitle: string;
  players: CardPlayer[];
  sections: CardSection[];
}

const PAD = 28;
const LABEL_W = 158;
const COL_W = 196;
const NOTE_W = 84;
const MIN_W = 560;
const ICON = 20;
const SCALE = 2;

interface Palette {
  bg: string;
  card: string;
  text: string;
  muted: string;
  faint: string;
  acc: string;
  line: string;
  lineStrong: string;
  track: string;
  sans: string;
  mono: string;
}

/** Resolves any CSS colour (var(), rgb(var(--ink) / .1), color-mix) through the browser. */
function resolveColour(value: string): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

function readPalette(): Palette {
  const root = getComputedStyle(document.documentElement);
  const font = (name: string) => root.getPropertyValue(name).trim();
  const c = (name: string) => resolveColour(`var(${name})`);
  return {
    bg: c("--bg"),
    card: c("--card"),
    text: c("--text"),
    muted: c("--muted"),
    faint: c("--faint"),
    acc: c("--acc"),
    line: c("--line"),
    lineStrong: c("--line-strong"),
    track: resolveColour("rgb(var(--ink) / 0.07)"),
    sans: font("--font-sans"),
    mono: font("--font-mono"),
  };
}

function fit(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
): string {
  if (ctx.measureText(text).width <= width) return text;
  let end = text.length;
  while (end > 1 && ctx.measureText(text.slice(0, end) + "…").width > width)
    end--;
  return text.slice(0, end).trimEnd() + "…";
}

function paint(
  ctx: CanvasRenderingContext2D,
  model: CardModel,
  p: Palette,
  players: string[],
  W: number,
  art: Map<string, HTMLImageElement>,
  draw: boolean,
): number {
  const colX = (i: number) => PAD + LABEL_W + i * COL_W;
  const rule = (y: number, colour: string) => {
    if (!draw) return;
    ctx.fillStyle = colour;
    ctx.fillRect(PAD, y, W - PAD * 2, 1);
  };
  const text = (
    value: string,
    x: number,
    y: number,
    font: string,
    colour: string,
    maxW?: number,
    align: CanvasTextAlign = "left",
  ) => {
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    if (draw) {
      ctx.fillStyle = colour;
      ctx.fillText(maxW ? fit(ctx, value, maxW) : value, x, y);
    }
  };
  const icon = (file: string, x: number, y: number, size: number) => {
    const img = art.get(file);
    if (draw && img)
      ctx.drawImage(
        img,
        x,
        y,
        size,
        size * (img.naturalHeight / img.naturalWidth),
      );
  };
  /** Row label; a small icon sits before it when the row has one. */
  const label = (row: CardRow, base: number) => {
    if (row.icon && art.has(row.icon)) icon(row.icon, PAD, base - 16, 20);
    text(
      row.label,
      PAD + (row.icon ? 28 : 0),
      base,
      `400 13px ${p.sans}`,
      p.muted,
      LABEL_W - 40,
    );
  };
  const bar = (
    x: number,
    y: number,
    w: number,
    fraction: number,
    lead: boolean,
  ) => {
    if (!draw) return;
    ctx.fillStyle = p.track;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 4, 2);
    ctx.fill();
    if (fraction > 0) {
      ctx.fillStyle = lead ? p.acc : p.muted;
      ctx.beginPath();
      ctx.roundRect(x, y, Math.max(4, w * Math.min(1, fraction)), 4, 2);
      ctx.fill();
    }
  };

  if (draw) {
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, 100000);
  }
  let y = PAD + 18;
  text(model.title, PAD, y, `600 20px ${p.sans}`, p.text);
  text(
    model.subtitle,
    W - PAD,
    y,
    `400 12px ${p.sans}`,
    p.muted,
    W / 2 - PAD,
    "right",
  );
  y += 30;

  // Player header: an 8px square by each name, on a raised strip.
  if (draw) {
    ctx.fillStyle = p.card;
    ctx.beginPath();
    ctx.roundRect(PAD, y - 14, W - PAD * 2, 34, 3);
    ctx.fill();
  }
  model.players.forEach((player, i) => {
    if (draw) {
      ctx.fillStyle = players[i];
      ctx.fillRect(colX(i), y - 1, 8, 8);
    }
    text(
      player.name,
      colX(i) + 14,
      y + 7,
      `600 14px ${p.sans}`,
      p.text,
      COL_W - 30,
    );
  });
  y += 20;

  for (const section of model.sections) {
    y += 24;
    text(section.title.toUpperCase(), PAD, y, `600 10.5px ${p.sans}`, p.faint);
    rule(y + 8, p.lineStrong);
    y += 8;
    for (const row of section.rows) {
      const valueFont = `500 ${section.big ? 19 : 14}px ${p.mono}`;
      let height: number;
      if (section.wrap) {
        const per = Math.floor((COL_W - 20) / (ICON + 4));
        const rows = Math.max(
          0,
          ...(row.icons ?? []).map((l) =>
            Math.ceil(Math.min(l.length, per * 2) / per),
          ),
        );
        const top = y + 14;
        label(row, top + 17);
        row.cells.forEach((_, i) => {
          text(
            row.heads?.[i] ?? "–",
            colX(i),
            top + 19,
            `500 19px ${p.mono}`,
            row.best?.[i] ? p.acc : p.text,
          );
          const list = row.icons?.[i] ?? [];
          // Two lines of icons at most; the last slot says how many more.
          const shown = list.length > per * 2 ? per * 2 - 1 : list.length;
          list
            .slice(0, shown)
            .forEach((file, n) =>
              icon(
                file,
                colX(i) + (n % per) * (ICON + 4),
                top + 32 + Math.floor(n / per) * (ICON + 4),
                ICON,
              ),
            );
          if (shown < list.length)
            text(
              `+${list.length - shown}`,
              colX(i) + ((per * 2 - 1) % per) * (ICON + 4),
              top + 32 + (ICON + 4) + 15,
              `400 12px ${p.mono}`,
              p.faint,
            );
        });
        height = 14 + 28 + (rows ? 8 + rows * (ICON + 4) : 0) + 10;
      } else {
        height = row.bars ? (section.big ? 56 : 46) : 36;
        const base = y + (section.big ? 28 : row.bars ? 22 : 23);
        label(row, base);
        row.cells.forEach((cell, i) => {
          const lead = !!row.best?.[i];
          text(
            cell,
            colX(i),
            base,
            valueFont,
            lead ? p.acc : p.text,
            COL_W - 28,
          );
          if (row.bars)
            bar(colX(i), base + 9, COL_W - 28, row.bars[i] ?? 0, lead);
        });
        if (row.note)
          text(
            row.note,
            W - PAD,
            base,
            `400 12px ${p.mono}`,
            p.faint,
            NOTE_W - 4,
            "right",
          );
      }
      y += height;
      rule(y, p.line);
    }
  }
  y += 22;
  text(
    "RS3 Compass",
    W - PAD,
    y,
    `400 11px ${p.sans}`,
    p.faint,
    undefined,
    "right",
  );
  return y + PAD - 6;
}

/** Wiki art by file name; the wiki sends CORS headers, so the canvas stays exportable. Missing files are skipped. */
async function loadArt(model: CardModel) {
  const files = new Set(
    model.sections.flatMap((s) =>
      s.rows.flatMap((r) => [r.icon, ...(r.icons ?? []).flat()]),
    ),
  );
  const art = new Map<string, HTMLImageElement>();
  await Promise.all(
    [...files]
      .filter((f): f is string => !!f)
      .map(
        (file) =>
          new Promise<void>((done) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => (art.set(file, img), done());
            img.onerror = () => done();
            setTimeout(done, 6000);
            img.src = wikiImage(file);
          }),
      ),
  );
  return art;
}

/** Renders the model in the current theme at 2x. */
export async function renderCard(model: CardModel): Promise<HTMLCanvasElement> {
  const palette = readPalette();
  // Webfonts must be loaded before canvas can use them.
  await Promise.all(
    [
      `600 14px ${palette.sans}`,
      `400 13px ${palette.sans}`,
      `500 14px ${palette.mono}`,
    ].map((f) => document.fonts.load(f).catch(() => [])),
  );
  const art = await loadArt(model);
  const players = model.players.map((player) => resolveColour(player.colour));
  const note = model.sections.some((s) => s.rows.some((r) => r.note))
    ? NOTE_W
    : 0;
  const W = Math.max(
    MIN_W,
    PAD * 2 + LABEL_W + model.players.length * COL_W + note,
  );
  const canvas = document.createElement("canvas");
  canvas.width = W * SCALE;
  const ctx = canvas.getContext("2d")!;
  // Measure pass: the height depends on how much text wraps.
  ctx.scale(SCALE, SCALE);
  const height = paint(ctx, model, palette, players, W, art, false);
  canvas.height = Math.ceil(height * SCALE);
  ctx.scale(SCALE, SCALE);
  paint(ctx, model, palette, players, W, art, true);
  return canvas;
}

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("No image"))),
      "image/png",
    ),
  );

/** Copies the card as a PNG, or downloads it when the browser can't write images to the clipboard. */
export async function deliverCard(
  canvas: HTMLCanvasElement,
  filename: string,
): Promise<"copied" | "saved"> {
  const blob = await toBlob(canvas);
  if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      return "copied";
    } catch {
      // Denied or unsupported: fall through to the download.
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "saved";
}
