# Expand thinking by default

**English** | [简体中文](README.md)

A DeepSeek Harness (DSH) bundle that opens every **Think** row in Chat by default, so reasoning is readable without a click. Clicking a row still collapses it.

## What it solves

Chat renders each assistant reasoning block as a collapsed Think row. This bundle opens a row once when it appears, including rows restored from earlier Turns; long restored sessions are expanded in small batches so the interface stays responsive.

## Install

1. Requires **DeepSeek Harness 0.3.0-rc.2 or newer**.
2. In DSH, open **Plugins**, choose **Add plugin**, and select this repository directory.
3. Enable the row **Expand thinking by default** (Chinese UI: 「默认展开思考」).

Disabling or removing the row restores the shipped behavior immediately; the bundle stores no preferences.

## Behavior

- A row is opened once when it appears; rows that are already open are not clicked again.
- A row you collapse stays collapsed until Chat re-creates it (for example when a completed Turn is folded and unfolded again).
- Rows opened per animation frame are capped at 12, so a long restored Session stays responsive.
- It changes only presentation: it reads no session content and sends nothing anywhere.

## How it works

Chat builds a Think row from the shared disclosure primitive, whose open state is component-local with no Host-backed preference. The Client half therefore watches the transcript with a `MutationObserver`:

- it treats a collapsed `[data-variant="think"] [data-disclosure-row][aria-expanded="false"]` as a row to open;
- it remembers each element in a `WeakSet` and clicks it once;
- it opens at most 12 rows per animation frame and schedules the remainder for the next one.

On disposal it disconnects the observer and cancels any scheduled frame, restoring the shipped behavior immediately.

## Compatibility and limits

- The behavior depends on the accessibility attributes of the shipped row (`data-variant="think"`, `data-disclosure-row`, `aria-expanded`). A DSH release that renames them stops expansion; removing the bundle is always safe.
- Rows are opened once per element, so collapsing a row that Chat keeps mounted stays collapsed until the Turn is re-rendered.
- Presentation only: it never rewrites replies or session data.

## Layout

```
index.js            Host entry (empty)
client.js           Client module with the expansion logic
cordis.patch.yml    bundle loader patch
package.json        bundle manifest
locale/             English and Chinese titles and descriptions
icon.svg            plugin icon
```

## License

[MIT](LICENSE)
