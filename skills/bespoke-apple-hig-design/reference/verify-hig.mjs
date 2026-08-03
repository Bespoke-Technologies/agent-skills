/**
 * Bespoke Apple HIG evidence gate.
 *
 * Takes a Playwright `Page` that is already navigated and settled, and returns
 * a structured report. Nothing here infers intent: every finding names the
 * element and the measured value so the result can be checked by hand.
 *
 *   import { verifyHIGCompliance } from "./verify-hig.mjs";
 *   const report = await verifyHIGCompliance(page);
 *   if (!report.passed) throw new Error(report.summary);
 *
 * Run it at 390px and 1440px in both colour schemes. A single-viewport run is
 * not evidence for a responsive claim.
 */

const TOUCH_TARGET_MIN = 44;
const GRID_STEP = 8;
const BODY_TEXT_CONTRAST = 4.5;
const LARGE_TEXT_CONTRAST = 3;
/** Below this the element is treated as invisible rather than undersized. */
const VISIBILITY_EPSILON = 1;

function channelLuminance(value) {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance([r, g, b]) {
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [high, low] = a > b ? [a, b] : [b, a];
  return (high + 0.05) / (low + 0.05);
}

/** Composites a partially transparent foreground over an opaque backdrop. */
export function flatten([r, g, b, alpha = 1], backdrop) {
  return [r, g, b].map((channel, index) =>
    Math.round(channel * alpha + backdrop[index] * (1 - alpha)),
  );
}

function parseColour(value) {
  const match = String(value).match(/rgba?\(([^)]+)\)/);
  if (!match) return null;
  const parts = match[1].split(/[,/]/).map((part) => Number.parseFloat(part.trim()));
  if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return null;
  return [parts[0], parts[1], parts[2], parts.length > 3 ? parts[3] : 1];
}

/**
 * Collects every measurement in one page evaluation. Doing this per element
 * over the wire is slow enough to change what a reviewer is willing to run.
 */
function collectSamples() {
  const CONTROL = 'a, button, input, select, textarea, [role="button"], [role="link"], summary';
  const TEXT_FLOW = new Set(["P", "LI", "TD", "TH", "DD", "DT", "FIGCAPTION", "BLOCKQUOTE"]);

  const isVisible = (element, style) =>
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    Number.parseFloat(style.opacity) > 0 &&
    element.getClientRects().length > 0;

  const effectiveBackground = (element) => {
    let node = element;
    while (node && node !== document.documentElement.parentElement) {
      const style = window.getComputedStyle(node);
      const colour = style.backgroundColor;
      if (colour && colour !== "transparent" && !colour.startsWith("rgba(0, 0, 0, 0)")) {
        return colour;
      }
      node = node.parentElement;
    }
    return "rgb(255, 255, 255)";
  };

  const controls = [];
  for (const element of document.querySelectorAll(CONTROL)) {
    const style = window.getComputedStyle(element);
    if (!isVisible(element, style)) continue;
    const rect = element.getBoundingClientRect();

    // An anchor sitting inside running text cannot be padded to 44px without
    // breaking the paragraph. HIG's target rule is about standalone controls.
    const parent = element.parentElement;
    const inlineInText =
      element.tagName === "A" &&
      style.display.startsWith("inline") &&
      parent !== null &&
      TEXT_FLOW.has(parent.tagName) &&
      (parent.textContent ?? "").trim().length > (element.textContent ?? "").trim().length;

    controls.push({
      label: element.tagName.toLowerCase() + (element.id ? `#${element.id}` : ""),
      text: (element.textContent ?? "").trim().slice(0, 40),
      width: rect.width,
      height: rect.height,
      inlineInText,
    });
  }

  const spacing = [];
  for (const element of document.querySelectorAll(
    "[data-hig-grid], .hig-container, .hig-surface",
  )) {
    const style = window.getComputedStyle(element);
    for (const property of [
      "paddingTop",
      "paddingRight",
      "paddingBottom",
      "paddingLeft",
      "gap",
      "rowGap",
      "columnGap",
    ]) {
      const raw = style[property];
      if (!raw || raw === "normal" || raw === "auto") continue;
      const px = Number.parseFloat(raw);
      if (Number.isNaN(px) || px === 0) continue;
      spacing.push({
        label: element.tagName.toLowerCase() + (element.id ? `#${element.id}` : ""),
        property,
        px,
      });
    }
  }

  const text = [];
  for (const element of document.querySelectorAll(
    "p, li, span, h1, h2, h3, h4, h5, h6, a, label",
  )) {
    const style = window.getComputedStyle(element);
    if (!isVisible(element, style)) continue;
    const own = Array.from(element.childNodes).some(
      (node) => node.nodeType === 3 && (node.textContent ?? "").trim().length > 0,
    );
    if (!own) continue;
    text.push({
      label: element.tagName.toLowerCase() + (element.id ? `#${element.id}` : ""),
      sample: (element.textContent ?? "").trim().slice(0, 40),
      colour: style.color,
      background: effectiveBackground(element),
      fontSizePx: Number.parseFloat(style.fontSize),
      fontWeight: Number.parseInt(style.fontWeight, 10) || 400,
    });
  }

  return { controls, spacing, text };
}

export async function verifyHIGCompliance(page, options = {}) {
  const { checkGrid = true, checkContrast = true, checkTouchTargets = true } = options;
  const { controls, spacing, text } = await page.evaluate(collectSamples);

  const violations = [];
  const checked = { touchTargets: 0, spacing: 0, text: 0 };

  if (checkTouchTargets) {
    for (const control of controls) {
      if (control.inlineInText) continue;
      if (control.width < VISIBILITY_EPSILON || control.height < VISIBILITY_EPSILON) continue;
      checked.touchTargets += 1;
      if (control.width < TOUCH_TARGET_MIN || control.height < TOUCH_TARGET_MIN) {
        violations.push(
          `Touch target ${control.label} "${control.text}" is ${Math.round(control.width)}x${Math.round(control.height)}px, below ${TOUCH_TARGET_MIN}x${TOUCH_TARGET_MIN}px.`,
        );
      }
    }
  }

  if (checkGrid) {
    for (const entry of spacing) {
      checked.spacing += 1;
      if (entry.px % GRID_STEP !== 0) {
        violations.push(
          `Spatial rhythm: ${entry.label} ${entry.property} is ${entry.px}px, not a multiple of ${GRID_STEP}px.`,
        );
      }
    }
  }

  if (checkContrast) {
    for (const entry of text) {
      const foreground = parseColour(entry.colour);
      const background = parseColour(entry.background);
      if (!foreground || !background) continue;
      checked.text += 1;

      const backdrop = [background[0], background[1], background[2]];
      const ratio = contrastRatio(flatten(foreground, backdrop), backdrop);
      // WCAG large text: >=24px, or >=18.66px when semibold or heavier.
      const isLarge =
        entry.fontSizePx >= 24 || (entry.fontSizePx >= 18.66 && entry.fontWeight >= 600);
      const required = isLarge ? LARGE_TEXT_CONTRAST : BODY_TEXT_CONTRAST;

      if (ratio < required) {
        violations.push(
          `Contrast: ${entry.label} "${entry.sample}" measures ${ratio.toFixed(2)}:1 against its background, below the ${required}:1 required at ${entry.fontSizePx}px/${entry.fontWeight}.`,
        );
      }
    }
  }

  const passed = violations.length === 0;
  const summary = passed
    ? `[HIG verification passed] ${checked.touchTargets} controls, ${checked.spacing} spacing values, ${checked.text} text nodes checked.`
    : `[HIG verification failed] ${violations.length} violation(s) across ${checked.touchTargets} controls, ${checked.spacing} spacing values, ${checked.text} text nodes:\n${violations.join("\n")}`;

  return { passed, violations, checked, summary };
}
