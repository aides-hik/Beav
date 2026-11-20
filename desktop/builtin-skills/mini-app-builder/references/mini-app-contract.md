# Beav Mini App Contract

## Package

```text
miniapp://<app-id>/
  manifest.json
  icon.svg | icon.png | icon.webp
  host.json
  versions/<version>/
    index.html
    styles.css
    app.js
    assets/
    tasks/
    skills/<skill-id>/SKILL.md
```

`manifest.json` must be written last. Version directories are immutable. A new version directory remains an unpublished draft until the final manifest points to it, so leave the current manifest unchanged while writing and reading back the new files. The Host records validated published manifests in private global `host.json` metadata and can atomically roll back the pointer without changing app state.

Installer-bundled packages use the same manifest and immutable version layout. Their `bundled` provenance is private Host metadata rather than a manifest field, so package code cannot claim built-in status. The Host owns their install and upgrade pointer; the authoring Agent must not edit them in place.

State is not part of the global package. `window.redbox.state` stores one bounded JSON object in the Space captured when the app opens. Capability grants are isolated by that same Space. Never create or edit package-local `data/state.json` or `data/host.json`.

Editability is Host-owned provenance, not a Manifest field. Only packages created through Beav's Create flow are authorable from Home. Imported, bundled, unknown, or marketplace-origin packages cannot make themselves editable by changing JSON.

## Manifest schema

```json
{
  "schemaVersion": 2,
  "id": "topic-helper",
  "name": "选题助手",
  "description": "整理和筛选创作选题",
  "version": "1.0.0",
  "entry": "versions/1.0.0/index.html",
  "icon": "icon.svg",
  "iconText": "💡",
  "capabilities": ["topicCenter.read"],
  "sdk": { "min": 2, "max": 2 },
  "stateSchemaVersion": 1,
  "privateSkills": [],
  "agentTasks": [],
  "status": "ready"
}
```

- `id`: lowercase ASCII letters and digits, with non-leading `-` or `_`; maximum 64 characters.
- `entry`: safe relative path inside `versions/<version>/`.
- `icon`: safe package-relative PNG, JPG, WebP, GIF, SVG, or AVIF; maximum 2 MiB. Existing root-level icons remain compatible, but new releases should place the icon inside their immutable `versions/<version>/` directory so rollback restores the matching asset.
- `capabilities`: unique exact Action Catalog names from the invoke list below; maximum 64 entries. Declarations request permission but do not grant it.
- `sdk`: v2 packages declare the compatible Host SDK range. Schema v1 packages remain supported with SDK v1 defaults.
- `privateSkills`: at most 8 release-local declarative Skill bundles. They may contain `SKILL.md`, `references/`, `templates/`, and static assets, but never scripts, hooks, remote includes, symlinks, binaries, or executable code.
- `agentTasks`: at most 16 immutable Agent Tasks with prompt/input/output schema assets, a capability ceiling, up to 4 Skill refs, and explicit background eligibility.
- `status`: `draft` or `ready`; omitted values default to `ready`. Host-created drafts start at `0.0.1`, have no capabilities, and may omit `icon` to use the standard blank-app icon.
- Entry document: UTF-8 and at most 512 KiB. Manifest: at most 64 KiB. State: at most 256 KiB.

## Two catalogs

The **authoring Agent** writes the package with `List` / `Read` / `Write` / `Patch` on `miniapp://` paths and optional `image.generate`. That chat tool surface is not what the Mini App can call.

The **running Mini App** may only `window.redbox.invoke` the dotted actions in the live capability catalog. Do not use `tool_search`, `browser.*`, `exec_command`, shell, Tauri, `fetch`, or video-editor snake_case actions (`video_project_read`, `timeline_read`, …) as Mini App capabilities.

## Live capability catalog (authoritative)

The Host generates the catalog from the same admission rules it enforces when the manifest is written and when an action is invoked. Read it instead of guessing:

- `miniapp://<app-id>/.redbox/capabilities.json` (task hint `miniApp.capabilitiesRef`) — every declarable action with namespace, `risk` (`read_only` / `workspace_write`), `backgroundEligible`, and a description.
- `miniapp://<app-id>/.redbox/capabilities/<action>.json` — one action's exact `inputSchema` and `outputSchema`. Read it before using an action whose payload you have not used before.

Descriptions are shared with the chat Agent. Inside a Mini App, ignore advice about chat tools (`Read` on a resourceRef, `tool_search`, `ui.workspace.open`); render the returned data, poll with the matching status/job action, or hand refs to `window.redbox.ui.*`.

`ui.capabilities.inspect(redbox.sandbox.web@1)` returns the same catalog plus the package/SDK summary.

Writing a manifest that declares an action outside this catalog is rejected by the Host with `capability ... is not supported by this Host`.

Grants: the user grants the declared capabilities once when they open the app (per Space). There is no per-call confirmation; a revoked grant or a changed release fails closed at execution time. A capability added in a revision stays unavailable until the user grants it when they next open the app.

## Namespace guide

The catalog is the source of truth; this guide only says what each area is for.

| Namespace | Use it for |
| --- | --- |
| `capture` | `capture.collect` saves a public content/profile URL (and supported media); `capture.status` polls it. This is how a Mini App gets platform video from a link. |
| `social` | Platform metadata and records: profile resolve/list, search, detail, comments, trends, research, collect, subscriptions, `social.job.get`. |
| `accounts` | The Space's bound creator accounts: list/read/search, `accounts.sync` refresh. |
| `profile` | `profile.read` / `profile.manage` on the Space's profile documents (for example `CreatorProfile.md`). |
| `knowledge` | 知识库 search/list/read/create/update/delete/attach/folders/organize, `knowledge.inspectVisual`. |
| `assets` | 素材库 files, folders, text assets, categories, import, trash/restore. |
| `manuscripts` | 稿件 projects, write/patch, variants, folders, 素材包 packages. |
| `topicCenter` | 选题中心 read/manage. |
| `memory` | Long-term memory list/search/recall/read/add/update/archive. |
| `media` | `media.transcribe`, `media.edit`, `media.bind`, `media.waveform` (details below). |
| `image` / `video` / `voice` | `image.generate`, `video.generate`, `video.editor.project.create`, `voice.list/get/speech/clone/bindAsset/delete`. Paid; spend user credits. |
| `ai` | `ai.generate` / `ai.analyze`: one provider-routed model call, no Agent, no tools. The cheapest way to add “AI 写/改/总结/打分” to a tool. `ai.decide`: batch yes/no, choice or score judgments on the user's decision model for many items at once. |
| `web` | `web.fetch`: read one exact public http/https page as text through the Host (the sandbox itself has no network). |
| `agent` | `agent.run/get/events/cancel`, `agent.runTask`: durable autonomous work whose `allowedCapabilities` must be a subset of the manifest. |
| `automations` | Host-owned event automations for a manifest Agent Task. |

### media

`media.transcribe` — timed transcript/SRT/VTT from an existing Host asset or Host-issued temporary capture artifact. Mini Apps must pass an exact `assets://` or `miniapp-media://` value in `resourceRef`; `sourcePath`, `toolPath`, and output directories are rejected. `format: "srt"` requests subtitles. The Host resolves the physical file internally for the confirmed call and strips paths from the result. Do not ask the user to paste an absolute filesystem path.
`media.bind`, `media.edit` — `media.edit` also accepts a Host-issued exact image `resourceRef` (`assets://` or app-owned `miniapp-media://`). For metadata-only 去AI水印, pass `operations: [{ type: "image_remove_ai_watermark" }]`. PNG/JPEG/WebP only; writes a separate same-format asset without changing encoded pixels. Ordinary descriptive metadata is also removed; visible logos and pixel watermarks are not processed, and platform detection is unknown. Use returned `assets[].assetRef` / `outputs` resource refs; do not mix resourceRef with native input paths or output directories.

Not Mini App actions: `media.import`, `media.search`, `media.get`, `media.inspect` (library namespace), `video.analyze` (`video_analysis` namespace).

### agent

`agent.run`, `agent.get`, `agent.events`, `agent.cancel` — durable autonomous work whose `allowedCapabilities` must be a subset of the app manifest.

`agent.runTask` — run one immutable `agentTasks[]` declaration. The Host validates its input schema, capability ceiling, `backgroundEligible` flag, app-private Skills, and exact installed Skill bindings before starting the owned Agent run.

### Direct AI and owned jobs

- `ai.generate`, `ai.analyze` — one provider-routed request with no Agent and no tools. Inputs include `prompt`, optional `systemPrompt`, `resourceRefs`, `responseFormat`, `responseSchema`, `reasoningEffort`, and bounded sampling/output fields. Referenced content requires the matching read grant. JSON success requires schema validation.
- `ai.decide` — one question applied to up to 200 items on the user's decision model: `{ context?, items: [text | {id, text}], question: { type: "yesno" | "choice" | "score", instructions, whenTrue?, whenFalse?, options?, levels? } }`. Returns `answers` keyed by item `id` (`probability`, `choice`, or `level`/`score`) plus `missing`. Advisory only; it fails with `DECISION_MODEL_UNAVAILABLE` when the user has no decision model, so keep an `ai.generate` fallback. Worth it for lists (filter comments, tag notes, rank topics), not single items.
- `jobs.list`, `jobs.get`, `jobs.events`, `jobs.cancel` — read or cancel only this app's durable executions. Agent, transcription, image, video, and voice work project through the same owned result boundary.

### Events and automations

- `events.subscribe({ types, after?, limit? })`, `events.unsubscribe(subscriptionId)` — live filtered projection while the iframe is open. Event types must fit the app's resource grants.
- `automations.preview(definition)` — validate a manifest Agent Task, event filters, background actions, version fingerprint, daily run budget, and concurrency; returns an expiring preview token.
- `automations.create(previewToken)`, `list()`, `update(id, previewToken)`, `disable(id)`, `runs(id)`, `retry(runId)` — Host-owned durable event automation. Creation/update/retry requires confirmation. Package code never runs in the background.

### Host UI

- `ui.notify({ message, tone?, durationMs? })` — app-local typed result bubble. A string remains compatible. It is not the notification center.
- `ui.copy({ text })`, `ui.openExternal({ url })` — clipboard and system browser (http/https only). No declaration needed.
- `ui.pickResources`, `ui.openResource`, `ui.previewResource`, `ui.exportResource` — Host-mediated handoff. Resource methods use canonical refs and never reveal paths. These SDK methods are not declared themselves, but they only work when the matching list action is declared and granted:
  - picking `knowledge` / `asset` / `manuscript` kinds needs `knowledge.list` / `assets.list` / `manuscripts.list`;
  - computer upload (`source: "computer"`), `ui.exportResource`, inline `ui.previewResource`, and opening an `assets://` folder need `assets.list`;
  - opening a `knowledge://` folder needs `knowledge.read`.
  Without that grant the call fails with `RESOURCE_UNAVAILABLE`.

The Host captures bounded `console.*` messages, uncaught JavaScript errors, unhandled promise rejections, and SDK request timing without adding a debug panel to the user interface. During authoring, the bound Agent can read the exact `miniApp.diagnosticsRef` supplied in task hints. The virtual JSON resource is scoped to the bound app and active Space and combines recent durable executions with redacted runtime trace records. Never put credentials, full source documents, provider responses, or binary data into console messages.

## Recipes

- **Link in, SRT out:** `capture.collect` with the video URL, `platform: "auto"`, and `downloadMedia: true`, then `media.transcribe` with `format: "srt"` on the captured media ref. Declare both capabilities plus `knowledge.read` if the tool keeps a history. Do not ship a “paste local path” form. The bundled `subtitle-extractor` template is the reference package.
- **Search knowledge or topics:** `knowledge.search` or `topicCenter.read`.
- **Save a note into the library:** `knowledge.create` from fields the user typed in the Mini App.
- **AI text step (rewrite, summarize, score, title ideas):** `ai.generate` (or `ai.analyze` with `responseFormat: "json"` and a `responseSchema`). No Agent needed.
- **Read a public web page:** `web.fetch` with the exact URL; the sandbox itself cannot `fetch`.
- **Upload a local file, then process it:** declare `assets.list` plus the processing action; `ui.pickResources({ kinds: ["asset"], source: "computer", extensions: [...] })` returns an `assets://` ref to pass on.
- **Generate media:** `image.generate` / `video.generate` / `voice.speech` return `assets://` refs; show them with `ui.previewResource` (declare `assets.list`).
- If the live catalog has no action for a requested step, omit it and say so. Do not fake it with chat Agent tools.

## Sandbox and SDK

The runtime allows scripts and package-relative assets but denies same-origin privilege, Tauri APIs, credentials, direct network, popups, downloads, frames, and form submission. Remote image, media, font, stylesheet and script URLs are not package assets and will be blocked. Materialize required resources inside the immutable version directory or obtain typed Host resource references through `window.redbox`. Absolute paths in invoke results are stripped; render resource refs, not `/Users/...` files.

```js
const permissions = window.redbox.capabilities.list();
const captured = await window.redbox.invoke('capture.collect', {
  url,
  downloadMedia: true,
});
const source = captured.items?.[0]?.evidenceRef
  || captured.knowledge?.entryIds?.[0];
const result = await window.redbox.invoke('media.transcribe', {
  resourceRef: source,
  format: 'srt',
});
const srt = result.transcript || result.text || result.contentPreview || '';

const state = window.redbox.state.get();
window.redbox.state.set({ ...state, lastUrl: url });

window.redbox.ui.notify('已保存');
window.redbox.ui.close();
```

Every declared action, read-only or write, runs only after the user grants it on open.

SDK requests time out after 2 minutes, 15 minutes for Host jobs (capture, social, media, image, video, voice, ai, agent, imports, packages, `web.fetch`), and 30 minutes for user pickers and export. A timeout does not cancel the Host work: on bootstrap, reconcile with `window.redbox.jobs.list()` and show the finished result.

## UI baseline

Visual language lives in [mini-app-ui.md](mini-app-ui.md). Copy [shell.css](shell.css) into the version. The Host design system is not injected into the iframe.

- One primary job and one obvious primary action.
- System font, warm paper + frost + one amber CTA, accessible contrast, visible focus, and keyboard-operable controls.
- Sidebar-first single column (~280–420px). No remote CSS/fonts, Tailwind CDN, React, or lucide.
- Clear empty, loading, success, and failure states without full-screen explanatory copy.
- Responsive from a compact modal width upward; no fixed wide admin layout.
- No fake completion states. Render returned typed data or durable resource references.

### Computer upload file selection

Use `ui.pickResources({ kinds: ["asset"], source: "computer", extensions: ["png", "jpg", "jpeg", "webp"], multiple: false, max: 1 })`. Computer uploads require explicit supported extensions, without dots or wildcards (1–32 entries, each 1–12 alphanumeric characters). Choose the formats accepted by the tool capability. Missing or invalid formats are rejected; file contents are still validated by the processing capability. Label the page entry 上传. Library selection does not require extensions.

For direct local export, `ui.exportResource({ resourceRef, destinationRef: "downloads" })` saves to Downloads. To let the user choose first, call `ui.exportResource({ operation: "chooseDestination" })`, keep the returned `destinationRef` for this window session, and pass it with `resourceRef` or `resourceRefs`. Cancellation preserves the current destination. Never persist this reference across renderer restarts or construct native paths. Without destinationRef, the existing save dialog remains available.
