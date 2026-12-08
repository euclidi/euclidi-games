# Euclidi Games — repository development rules

These rules apply to all current and future projects in this repository and every contributing agent or harness. Follow narrower project instructions and explicit user decisions first; never infer approval of a changed scope.

## Mandatory project records

Every game directory with an entry index.html, including separately listed release directories, MUST have a substantive README.md, SPEC.md, ROADMAP.md and STATUS.md before first publication. Read them before editing. Create them at project inception, keep them current in the same change as relevant implementation, and link them from the root documentation index and public catalog. Use [templates](docs/templates/) and the [documentation standard](docs/PROJECT_DOCUMENTATION.md). Do not let a roadmap masquerade as implemented functionality. Preserve prior approved specifications and version history.

## Project workflow

- Development deployment is the handoff for owner playtesting, not its reward. Run available automated engineering checks and fix known critical launch/security defects; unavailable or unverified manual visual, gameplay, usability, hardware, performance and cross-device checks are NOT deployment prerequisites. Publish the playable development build with honest caveats and direct launch link, then the owner conducts hands-on playtesting. Do not hold deployment for subjective quality approval or lack of access to physical hardware unless the owner explicitly imposes that gate. This explicit owner decision (2026-11-28) supersedes conflicting older workflow, specification and roadmap language across all projects.

- Establish requirements, visual direction, scope and strongest feasible project-specific stack. Evaluate mature reusable engines/assets first. Obtain approval for consequential architectural choices; do not silently substitute low-fidelity fallbacks.
- Once scope and stack are agreed, implement the complete agreed experience to the maximum feasible extent, then iterate through playtesting. Internal milestones are not approval gates unless explicitly requested (e.g. Dojo X Stage 1). Honor those gates.
- Use authentic, original or properly licensed assets; record provenance, inspect visual alignment, texture quality, contact and animation. Do not publish new cover art without owner approval.
- Maintain real gameplay, controls, audio, saves and performance checks as relevant; don't replace a game with a reduced demo. Do not touch unrelated projects, erase archives, or restore delisted games without approval.
- Run project tests and catalog checks; report actual tested, static-inspected, and unverified features separately. Save failures and corrective evidence. Add project-specific browser smoke coverage for each new launch path; do not claim all games were tested when a check omits one.
- Before owner playtesting, use the existing GitHub Pages catalog at https://euclidi.github.io/euclidi-games/ unless explicitly instructed otherwise. Keep launch routes, public documentation links, version labels and source records consistent; verify deployed version separately from Git commit. Never allow one project workflow to replace the whole site.
- Do not claim future work was completed or a deployment is live until evidence exists. Record blockers and decisions in STATUS.md.

## Mandatory visual development reporting

The owner's reporting standard applies to all new, existing, resumed and archived projects when development resumes, regardless of project type or contributing agent. Every substantive user-facing development update must be visual-first, compact, and evidence-based. It is a reporting requirement, not a substitute for implementation.

- Start with a graphical dashboard showing actual revision/commit, current phase and playtest readiness.
- Show the development pipeline visually with distinct completed, active, pending and blocked states. Separate implementation from verification and deployment.
- Show what changed since the previous checkpoint using visual before/after comparisons; include actual gameplay screenshots or rendered output when available. Identify reference images as references, never as actual output.
- Use real charts or graphical status components for test counts, performance, measured feature coverage and other meaningful quantities. Label denominators, revision and measurement context. Do not fabricate percentages, progress scores, performance data or screenshots; avoid ASCII progress bars and text pretending to be charts. When quantitative data is absent, use categorical status visualization.
- Show failures, blockers, unresolved decisions and unverified changes separately from completed work. A previous revision's successful test must not be attributed to a newer revision.
- Show next actions visually in dependency/priority order, with a clear playtest handoff state. Include a prominent clickable Play button linking directly to the specific verified live game on Euclidi Games once its route and catalog entry have been verified. Never substitute the catalog homepage, source link or an unverified route for this button.
- Keep reports succinct and readily interpretable. Prefer actual visual components in chat-capable interfaces; where the host cannot render them, use a rendered report or supported graphical format when feasible, disclose the limitation and do not simulate graphics with text bars.
- Preserve verifiable evidence in project STATUS.md and QA artifacts so subsequent agents can reconstruct the dashboard accurately. Do not require the owner to perform engineering or automated QA; the owner provides hands-on playtesting and feedback unless they explicitly request otherwise.

Catalog interface palette: use neutral grayscale for shared backgrounds, panels, borders, text, buttons, focus states and browser theme colors (equal RGB channels). Preserve approved logo assets and project-specific cover art/accents. Do not reintroduce an olive or other color cast into the shared interface without owner approval.

Catalog typography: use neutral system sans-serif throughout the Games catalog, including all headings, game titles, navigation, controls and metadata. The owner rejected Sinistre's gothic appearance even when limited to display headings. Do not reintroduce decorative gothic or blackletter fonts without explicit approval. Preserve approved logos, project artwork and game-specific interfaces.

Catalog cover requirement: every current and future listed game MUST have a genuine gameplay screenshot from its primary playable release or owner-approved simplified stylized box art. No text-only placeholders, mock screenshots, unrelated stock art, or fabricated gameplay. Follow [docs/COVERS.md](docs/COVERS.md); maintain the local cover file and provenance in covers/manifest.json, and pass the strict cover audit before release. Gameplay screenshots are authorized by the owner's standing instruction; original stylized box art still requires approval before publication.

Games catalog startup: open directly to the catalog, with no CRT shutter, splash screen, boot animation or replay control. Keep ordinary optional hover and cursor motion separate. Do not reintroduce startup effects without explicit owner approval.

Catalog return navigation: every current and future playable game entry (including archived versions and nested release paths) MUST provide a clearly labeled, keyboard- and touch-accessible real anchor back to the Euclidi Games catalog root. Use the correct relative path, add `data-catalog-return` and `aria-label="Back to game catalog"`, and integrate it into an existing header, menu or control bar without covering gameplay. Never rely only on browser Back or a link to a parent game version. Run `python3 tools/check_catalog_returns.py` before release; the project documentation audit checks it automatically. Do not reinstate archived games in the catalog.


Player-facing bug reporting is disabled at the owner's request. Do not restore a reporting UI or automatic telemetry without approval of a direct submission mechanism.


## Mandatory Google Drive asset-first workflow

For every new project and substantive development pass (including scheduled pursuits), use the owner's connected private Google Drive **Assets** master library as the primary asset discovery source, not merely the checked-in repository subset. Read the current catalog and asset workflow hard rules, search all relevant and adjacent categories before creating or selecting assets, and acquire/inspect/integrate the actual best compatible licensed files when feasible. Existing approved assets, scopes, stacks and explicit owner decisions remain binding. Follow the [shared asset acquisition guide](docs/ASSET_ACQUISITION.md) for retrieval, safe extraction, conversion, style/animation harmonization, licensing, provenance and verification. Document candidate coverage, actual asset use and any access/sync/transfer blockers; never claim a search, import, render or test that did not occur. Continue feasible work without silent low-fidelity substitution; preserve the existing deployment handoff and approval rules. Keep private Drive locators and credentials out of public repositories and builds.

## Shared skeletal animation production

For applicable rigged-character work, follow [shared motion production](docs/SHARED_MOTION.md). Prefer compatible existing animation clips and engine-native mixers/IK, and author sparse meaningful key poses for missing motion rather than defaulting to new asset acquisition or crude rigid-part motion. Reuse the shared versioned pose data and engine-neutral core when appropriate, calibrate each actual skeleton and preserve approved project stacks. Validate contact, weight, continuity, timing, fingers and deformation on actual rendered skinned models before claiming animation quality; numerical interpolation checks alone are insufficient. Do not globally replace working animation systems or introduce unrelated features. Record adapter and rendered validation evidence in the relevant project records.


## Mandatory automated playtesting
Follow [shared automated gameplay testing](docs/AUTOMATED_PLAYTESTING.md). For every substantive gameplay or interactive change, create/update the affected project-specific profile, execute actual browser inputs with outcome assertions and record revision-linked screenshots, traces, video, telemetry and failures. Run the shared CI workflow and existing project checks before development deployment; resolve known critical automated failures, never claim unexecuted coverage, and distinguish synthetic controller/mobile emulation from physical hardware. Review visual regression evidence against a reference when available; do not confuse absent baselines or subjective quality with confirmed success. Preserve the owner's development handoff and no-player-telemetry rules. Existing projects not yet profiled must receive a profile on their next substantive development pass. Keep the identical runner synchronized across Games and Labs.


## Mandatory storage and canonical-build policy (owner-approved 2026-11-29)

- One canonical active source directory and playable route per project. Update it in place. Preserve earlier iterations in Git commits/tags, not extra HTML copies, version folders, repeated ZIP exports, branches or duplicate deployments. A deliberately distinct experimental variant or compatibility route requires a documented reason and owner authorization; a compatibility redirect should be lightweight.
- Use the private Drive master asset library as source-of-truth where applicable; do not copy private assets into public Git without authorization. Before importing, compare content hashes, licensing, and existing canonical assets across repositories. Share assets and versioned libraries when compatible; preserve exact path semantics for packaged assets, fixtures and upstream forks. Never blindly deduplicate embedded model/texture references, serialized IDs, attribution or license files.
- Do not track build outputs, caches, dependency installs, transient screenshots, intermediate exports or duplicate archive/extracted packs unless a reproducibility/deployment requirement is documented. Keep CI evidence in bounded-retention artifacts, not accumulating binaries in source.
- For migration, preserve a redirect where appropriate and delete superseded runtime copies only after confirming the new canonical entry, dependencies, test references and provenance. Keep historical source recoverable in Git; never rewrite history, force-push, or permanently delete Drive originals to reclaim space without explicit separate authorization.
- Run the repository storage guard for every change. It rejects growth of identical blobs of 64 KiB or larger, new versioned/legacy HTML entrypoints and new archives >=1 MiB unless the exact path has an owner-approved reason in .github/storage-exceptions.json (JSON object mapping exact paths to reasons). Existing duplicate groups are grandfathered but must not grow. Generated and intentional upstream file layouts may be excepted only with documented justification. Never bypass a failing check.
- In status reports, distinguish current tracked logical bytes, duplicate bytes, compressed repository storage, Drive quota and actual measured savings. Recheck canonical launch and dependencies after consolidation.

## Owner-facing development controls (2026-12-08)
In chat, Develop must submit an in-chat instruction to resume substantive development of the named project (entire approved scope, latest project records, asset workflow, implementation, tests, commits and deployment). Never use a repository/source URL as the Develop action. Reports may open verified reports; Play opens only a verified game route. A Develop press is itself authorization to proceed, not a request for explanation or confirmation.
