# Viewer, Color, and Print Acceptance

**Visual theme determines how graphics are designed; color mode determines how color is rendered; quality constraints determine acceptance; edit permission determines available operations; output format determines final delivery.**

All configurations use the same hardware semantics, scene model and interactive interface. Every theme supports editing, every architecture diagram supports print preview, and no delivery format may alter hardware design facts.

## Default diagrams

For overviews, put related modules in a group and use a bus row for an actual shared interconnect. The default paper rendering uses a subdued region and a matching dark title based on the most common direct child type (first declared wins ties). Inner blocks are neutral unless explicitly recolored. Expand the confirmed representative and retain the chosen representation for its peers. Ordered omission keeps member IDs and positions available for expansion.

For datapaths, declare FIFO ports in lane order and connect real MAC, multiply and add pins. FIFO cells illustrate queue access only. A MAC shows its internal product feeding the sum, never extra graph nodes. Automatic layout tries a compact grid and aligns facing port banks when the entire bank fits in order. Fixed pins and manual canvas coordinates stay put. Leave room for a larger routing gap when labels need it. Use existing `main` only for confirmed priority paths. The default marks data in red and control in dashed blue. Check labels, arrows and crossings in the browser and inspect grayscale before printing.

## Recommended Configuration

Generate only one editable HTML by default. The example below explicitly enables batch export for a confirmed version 3 drawing.

```json
{
  "theme": "academic",
  "colorMode": "color",
  "permission": "editable",
  "quality": {
    "publication": true,
    "printWidthPt": 510.24,
    "minFontPt": 8,
    "minStrokePt": 0.5,
    "maxMainPathCrossings": 0,
    "minGrayDelta": 12,
    "grayPolicy": "warn"
  },
  "export": ["html", "readonly", "svg", "pdf", "gray", "report"]
}
```

- Visual design comprises theme and colorMode. color preserves theme colors; grayscale converts vector fills and strokes to gray; bw thresholds at 128 and inverts dark backgrounds. bw may merge categories, so inspect symbols, line styles, and text. mono is a theme and can still use any output mode.
- Delivery configuration comprises permission and export. HTML pages default to editable; permission: readonly restricts them to viewing. readonly in export always generates a read-only copy. Both permissions support pan, zoom, instance-representation switching, layer filtering, theme/color selection, preview, printing, and SVG/PNG download.
- "Export Read-Only Page" in an editable page's Export menu preserves the current view. Saving a copy from a read-only page keeps it read-only. **Offline HTML embeds IR to switch views. Read-only restricts UI operations but does not protect confidential design data.** Review content before external sharing; when necessary, send only a reviewed static image.
- Choose **Preview** to check the design width, 85 mm, 180 mm, or a custom width. Screens use 96 CSS pixels per inch; physical size depends on display and system scaling. During preview, all exports share the current width, and HTML and IR quality.printWidthPt store that value. Exiting preview restores the drawing width. If the current width violates enforced quality constraints, adjust and re-export. Disable headers and footers and use actual size when printing.

## Academic Specification

White background, dark text, and low-saturation fills. Prefer Arial and Helvetica, with Microsoft YaHei as the Chinese fallback. Bold titles and module names; keep descriptive text at lower visual hierarchy. Automatic layout uses 22, 16, 14, and 12 design units for the title, regular module name, instance cell name, and description respectively; final font size converts to pt at the target width. Use right-angle modules and clean elbows; solid arrows for data paths, dashed lines for control, and bold bidirectional lines or bus symbols for interfaces. Add no shadows or gradients inside figures. Label cycles as T1, T2, T3. Preserve text in vector output.

Themes never force changes to layout, edit permission, publication gates, or export lists. Enable print acceptance with quality.publication; check font size, stroke width, figure height, and crossings at the target size, and recheck browser text bounds in finalize. Default thresholds are project recommendations; verify against the target journal before submission.

## Automatic Grayscale Check

Each compilation statically checks visible module categories against theme colors. report.gray lists levels, issues, policy, and ok. Grayscale is round(0.2126R + 0.7152G + 0.0722B), range 0 to 255. Pure black-and-white checks use thresholded output.

| Check | Default criterion | Remedy |
|---|---|---|
| GRAY_FILL | Fill grayscale difference between two categories is at least 12 | Increase lightness separation; add labels, distinct outlines, or line styles |
| GRAY_CONTRAST | Contrast of primary text against background and module fill is at least 4.5 | Adjust text or fill |
| GRAY_CONTRAST | Contrast of border against fill and wire against background is at least 3 | Darken borders or adjust background |

Contrast converts grayscale values to linear luminance and computes the light/dark ratio, adding 0.05 to numerator and denominator. grayPolicy defaults to warn; error blocks noncompliant delivery. minGrayDelta accepts 0 to 255. quality.grayscale requests browser preview; gray in export independently saves a grayscale PNG. This check estimates category-color risk; it does not measure every actual pixel, overprint, texture, or printing device, so manual review remains required. When pure black-and-white output intentionally shares fills, keep shapes and labels unambiguous.
