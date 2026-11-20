---
name: mini-app-builder
description: Create or update a durable Beav Mini App (小工具) when the user explicitly asks to create, build, revise or install one. Keeps the package, avatar, capability grants, sandbox, versions and completion evidence aligned with the Mini App contract.
allowedRuntimeModes: [redclaw, chatroom]
directActions: [image.generate]
hookMode: inline
autoActivate: false
activationScope: task
activationHint: Only activate for an explicit request to create or modify a reusable Beav 小工具. Do not activate for a temporary chat UI, ordinary webpage, manuscript, or one-off calculation.
contextNote: A Mini App is a durable global sandbox package addressed by miniapp://, not a Space workspace file.
---

# Mini App Builder

Build the smallest useful installed Mini App that satisfies the user's real workflow. Read [the Mini App contract](references/mini-app-contract.md) before writing package files. That contract is the Mini App invoke catalog. Do not use `tool_search` or the chat Agent tool list to choose Mini App capabilities. For visible UI, read [the UI reference](references/mini-app-ui.md) and copy [shell.css](references/shell.css) into the version. Host Tailwind, React, and lucide are not available in the sandbox.

Authoring tools for this Skill are `List`, `Read`, `Write` and `Patch` on `miniapp://` paths, plus `image.generate`. Use `List` then `Read` on concrete files. Do not use `exec_command`, shell, browser, or chat media/social wrappers to build the package.

## Environment

Everything the tool can do at runtime comes from the Host, not from the chat tool list. These read-only resources describe the real environment; read them instead of guessing:

| Resource | What it tells you |
| --- | --- |
| `miniApp.capabilitiesRef` = `miniapp://<app-id>/.redbox/capabilities.json` | Every action the app may declare and `window.redbox.invoke`, generated from the live Host catalog, plus which SDK methods need which grant. |
| `miniapp://<app-id>/.redbox/capabilities/<action>.json` | One action's exact input/output schema. Read before using an action you have not used before. |
| `miniApp.diagnosticsRef` = `miniapp://<app-id>/.redbox/runtime-log.json` | What happened when the user ran the current version: invoke results, errors, console output, timings. |
| `miniapp://subtitle-extractor/`, `miniapp://image-metadata-cleaner/`, `miniapp://media-transcriber/` | Built-in reference packages (read-only). Read `manifest.json`, then `versions/<version>/`. |

The sandbox is static HTML/CSS/JS with `window.redbox` SDK v2: no network, no Tauri, no remote assets. When the job needs AI text use `ai.generate`; a web page, `web.fetch`; a local file, `ui.pickResources` with `source: "computer"` (declare `assets.list`). If the catalog has no action for a step, the step cannot be built; say so.

## Draft bootstrap

When typed task hints contain `miniApp.launchMode: draft_bootstrap`:

- Treat `miniApp.appId` and `miniApp.rootRef` as the existing draft. Never create a second app or choose a new id.
- If the user's first message already states an executable change, act on it. A rename, avatar change, or sufficiently described tool does not need another input/output question.
- Otherwise, on the Host startup directive, do not read or modify package files. Ask exactly one concise question: each time the user opens this tool, what do they put in, and what should come out? Then wait.
- A name-only request is metadata, not a release: read `manifest.json`, change only `name`, write the complete manifest with `Write`, then read it back. Keep the current version and do not inspect capabilities or ask what the tool inputs and outputs.
- After the user answers, replace the Host-directive Task Brief goal with that job via `taskBrief.goal` (`operation=update_objective`), inspect the existing draft, preserve its immutable `0.0.1` version, and implement the requested function as a new version in the same package.
- Keep the default blank icon until a functional version has a suitable package-local avatar. Mark the manifest `status` as `ready` only after the new entry and any declared avatar or capability have been written and read back.

## Revision

When typed task hints contain `miniApp.launchMode: revision`:

- Treat `miniApp.appId` and `miniApp.rootRef` as the existing installed app. Never create a second app or choose a new id.
- Inspect the current package first. Do not modify the published version directory in place.
- On the Host startup directive, reply in Chinese with exactly one concise question asking what to change, then wait.
- After the user answers, replace the Host-directive Task Brief goal with that change via `taskBrief.goal` (`operation=update_objective`), implement it as a new immutable version in the same package, and switch the manifest last.
- If the user's first message already states a change that is enough to implement, do not ask another question.
- When the change concerns a runtime failure, read the exact `miniApp.diagnosticsRef` from task hints before changing code. It contains the current Space's bounded capability executions, console/runtime errors, request ids, and durations. Do not ask the user to open a debug panel or paste logs that the Host already exposes there.

## Edit, publish, and what the sidebar shows

The sidebar and Home both open the **published global package**: whatever `miniapp://<app-id>/manifest.json` currently points to (`version` + `entry` + `icon`). There is no separate preview runtime. Files sitting in an unreferenced `versions/<next>/` directory are an unpublished draft and will not appear in the sidebar, on Home, or after a reload.

**Where to edit**

| Path | Role |
| --- | --- |
| `miniapp://<app-id>/manifest.json` | Published pointer. Read it first. Write it last. |
| `miniapp://<app-id>/versions/<current>/` | Immutable live version. Never patch in place. |
| `miniapp://<app-id>/versions/<next>/` | The only place to write HTML/CSS/JS/icon for this change. |
| `miniapp://<app-id>/host.json` | Host release history. Do not edit. |

UI state is not a package file. `window.redbox.state` is stored by the Host in the currently bound Space container. The same globally installed app therefore has independent state and capability grants in every Space. Never create or edit `data/state.json` inside the package.

Read the current manifest before writing. Keep the same `id`. Bump `version` (for example `1.0.3` → `1.0.4`). Copy the current icon into the new version unless the change is the avatar itself. `entry` and `icon` must stay inside that new `versions/<next>/` directory.

Renaming is the exception: change only `name` in the current manifest and keep `version`, `entry`, `icon`, `status`, and capabilities unchanged. Use `Write` with the complete manifest; do not use `Patch` on the published pointer. A UI, behavior, icon, capability, or package-file change is a release and must use a new version.

**How to publish**

1. Write every file for `versions/<next>/` (entry, scripts, styles, icon).
2. Read each file back. Do not continue if a read-back is missing or truncated.
3. Leave the current manifest untouched until that directory is complete.
4. Write `manifest.json` once, with `version`, `entry`, `icon`, and `status: "ready"` all pointing at `<next>`.
5. Read the manifest back. Publish is not done until `version` and `entry` match `<next>`.
6. Only then tell the user it is published. An open sidebar reloads that published entry automatically (it may show “已更新到 v…”). Home uses the same pointer.

Writing `versions/1.0.4/` without switching the manifest leaves the user on the previous version. That is an unpublished draft, not a release. Do not claim the sidebar will show the new files until step 5 succeeds.

## Ask only enough to execute

The job is executable when you know the primary input and the visible result. Local history is assumed whenever the job will be run more than once. If the first answer supplies those, do not ask another question.

Never ask about retry, refresh, empty/error states, copy, paste parsing, share-copy / noisy clipboard, duplicates, delete, or whether to keep a local history. Those are default completeness, not product questions. Never ask about colors, fonts, extra settings, dashboards, or hypothetical features. Use the UI shell.

Ask at most one follow-up only when it would change the invoke catalog or a Host side effect (for example: is the job to extract a result, or to write into 知识库 / 资产库?).

## Job completeness

Users name the job. They should not have to specify ordinary product completeness. Ship the following unless the user explicitly forbids it.

**Input.** Real pastes are messy: share copy, surrounding sentences, punctuation, extra tokens. Extract the URL or identifier the invoke needs, write the cleaned value back into the field, then submit. Do not require a perfectly clean string. On failure, keep the input so the same primary button retries.

**Progress and retry.** Empty, working, ready, and failed live on the same surface. A failed invoke shows the error and retries from the same action. A long Host job shows a short status line and a refresh; reopening the tool resumes in-flight work. Never mark done until the result is on screen. If the tool keeps records, persist them and read them back.

**Takeaway.** The primary output can be copied. If there is a second durable format (plain text vs SRT, title vs body), copy that too. Do not add export settings.

**Records the tool owns.** If the job will be run more than once, keep a bounded local list in `window.redbox.state`: open an item, see its last result, delete it. Same source (same URL/id) reopens the existing item instead of cloning. If the job is itself a list (tasks, items the user manages here), ship create / open / update / delete on that list. Rename only when items have user-facing names. This list is UI state, not a second Knowledge or Assets database.

**Host side effects.** Fetching or transforming in order to show a result is not the same as writing 知识库 / 资产库 / 文稿. When the job is extract, convert, or preview, default Host ingest **off** and expose one short checkbox if they might want to keep it. When the job is “save into the library”, ingest is the job — do it, no checkbox. Do not make the user explain this distinction, and do not write Host stores just to have a history.

**Do not** add a settings page, onboarding, or help essay to cover any of the above. Completeness is behavior, not extra chrome.

## Workflow

1. Establish the job.
   - Keep the UI single-purpose. Do not add dashboards, onboarding copy, settings, or entities the job does not need.
   - Apply Job completeness by default. Do not wait for the user to mention retry, history, copy, or dirty paste.
   - Compose the job from the Mini App invoke catalog in the contract. If a requested step has no matching action, say so and ship the closest honest subset. Do not invent a filesystem-path or download workaround the sandbox cannot perform.

2. Choose an avatar.
   - Every ready app must declare an `icon` file. A Host-created blank draft intentionally uses the standard missing-icon treatment until its first functional version. `iconText` is only a fallback.
   - Default to a simple, recognizable square SVG avatar stored inside the new `versions/<version>/` directory so rollback restores the matching avatar. Use a visual metaphor rather than letters when possible.
   - If the user asks for an AI-generated avatar, call `image.generate` with `aspectRatio: "1:1"`, one image, and no text in the image. Treat the result as an avatar candidate; only declare it in the manifest after a package-local image file has actually been materialized and read back. Never point the manifest at a temporary URL or invent a file path.

3. Select capabilities by exact invoke name from the contract.
   - Start with no capabilities. Add only actions the implemented UI will call through `window.redbox.invoke`.
   - Pick names from `miniApp.capabilitiesRef`; if a payload field is uncertain, read that action's schema file. The Host rejects a manifest that declares an unsupported action.
   - Declare the list action that unlocks any `ui.*` resource method you call (for example `assets.list` for upload, export and inline preview).
   - Do not request internal Agent control, Team, runtime, shell, browser, plugin, Skill, credential, direct-network, or raw-filesystem control planes.
   - Use `agent.run/get/events/cancel` only when the tool genuinely needs durable autonomous work. The run's allowed capabilities must be a subset of the app manifest.

4. Build an immutable version.
   - Use a lowercase stable app id. Existing apps keep the same id.
   - Create a new `versions/<version>/` directory. Never modify an already installed version in place.
   - For a Host-created draft, leave `versions/0.0.1/` untouched and create the first functional version separately.
   - Use only static HTML, CSS, and JavaScript. Use `window.redbox` for state and host actions; do not use direct fetch, Tauri APIs, popups, forms, or external frames.
   - Copy `references/shell.css` into the version as `styles.css` (or inline the same tokens). Follow [mini-app-ui.md](references/mini-app-ui.md): paper wash, frosted chips, one warm primary, sidebar-first column. For density and material, read a built-in reference package (see Environment). A list or capture tool should still feel like the same family, not the same screen.
   - New functional versions always use the shell. On revision, keep the current look unless the user asked to restyle, the UI is still the blank draft, or it is a generic gray/black admin skin.
   - Keep app state small and store only UI state with `window.redbox.state`. Existing Beav stores remain authoritative for business records. Pass Host resource refs (`knowledge://`, `assets://`, capture receipts), never ask the user to paste an absolute filesystem path.

5. Publish by switching the manifest.
   - Write and read back the version files first.
   - Write and read back the package-local avatar.
   - Keep the previous manifest unchanged until every file in the new immutable version has passed read-back. The unreferenced directory is the unpublished draft and is invisible in the sidebar.
   - Write `miniapp://<app-id>/manifest.json` last. That single write is the publish: it is what Home and the sidebar load.
   - The final manifest switch causes an open sidebar to reload the new published entry. It will not show the unpublished directory. Do not create a second mutable draft package.
   - Set `status` to `ready` in that final manifest only after the app performs its requested job.
   - Read back the manifest and entry after installation. Do not report completion until id, version, entry, icon, and every declared capability match the package on disk. If the read-back `version` is still the old one, you did not publish.

## Completion response

Keep the response brief. State the installed tool name, what it does, its `miniapp://<app-id>/` package reference, and any capability the user will be asked to grant on first open. If a requested step was omitted because it is not in the Mini App invoke catalog, say that in one sentence. If avatar generation produced only a candidate and not an installed local file, say so explicitly and retain the valid package-local SVG avatar.

## Non-negotiable boundaries

- Do not use `tool_search` to discover Mini App capabilities.
- Do not create package-local state or a second business source of truth. UI state must go through `window.redbox.state` so the Host can isolate it by Space.
- Do not write the manifest before all referenced files exist.
- Do not claim success from generated code in chat, a tool-call transport success, or an unverified path.
- Do not add dependencies or a build step unless the requested interaction cannot be implemented safely with the built-in SDK and static files.
- Do not load remote CSS, fonts, or JS. Do not import Host Tailwind, React, or lucide.
