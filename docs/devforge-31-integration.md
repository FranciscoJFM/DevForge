# DevForge 3.1 integration notes

DevForge 3.1 is an incremental preview. Existing routes remain in place; the work below adds private local workflows and an experimental Wanchinchon trace explanation without claiming a production-ready legal records system or a complete new language runtime.

## Routes and components

| Route | Responsibility |
| --- | --- |
| `/` | Goal-oriented entry points, Wanchinchon preview, and links to work tools |
| `/devhub` | Local dashboard for projects, tasks, favorites, and recent search resources |
| `/devforge31` | Incremental preview hub; the existing `/devforge-3` route remains available |
| `/trabajo-sostenible` | Meeting preparation, workplace notes, and DevProtect |
| `/devevidence` | Private work contributions, outcomes, and validation notes |
| `/devtime` | User-started timer and manual time entries |
| `/wanchinchon` | Language story and learning paths |
| `/wanchinchon/docs` | 0.4 reference, 0.5/0.6 checks, and 0.7 integer/list syntax |
| `/wanchinchon/playground` | 0.7 experimental execution, neon editor styling, and versioned engines |

App Router pages remain Server Components. Interactive forms, browser storage, timers, Web Crypto, and the Wanchinchon Worker stay in client components. The same private workspace payload is shared by DevProtect, DevEvidence, and DevTime through `PrivateWorkspaceVault`.

## Private workspace and data migration

- New records are kept only in the browser's local storage and encrypted with AES-256-GCM. A non-extractable AES key is derived from the user's passphrase with PBKDF2/SHA-256 and a random salt.
- The passphrase and decrypted records are not sent to an application server. The derived key is held in memory while the vault is unlocked and discarded from React state when locked.
- The earlier `devforge-work-protect` storage key may contain plaintext. Migration is explicit: the user can choose to encrypt and import it during setup or after unlocking. The old key is removed only after the encrypted save succeeds. If migration is skipped, the UI warns that the old copy remains unencrypted.
- Backups contain the encrypted envelope, not plaintext. Restore requires the backup passphrase and asks before replacing an existing vault. Text/CSV/Markdown exports from the productivity tools are plaintext and display a warning.
- Deleting the workspace requires confirmation. Losing the passphrase means the encrypted data cannot be recovered.

This design is not a security certification. Encryption does not protect an unlocked device from malware, hostile browser extensions, screen capture, or someone using the open browser profile. Do not store employer-confidential data, customer data, credentials, medical information, or material you are not authorized to retain. The tools do not create legally immutable evidence and are not legal advice.

DevHub is separate from the encrypted work vault. Its project summaries and tasks are stored as ordinary browser-local JSON under `devforge-hub-v1`; they are not synchronized or encrypted. The dashboard warns users not to enter secrets or confidential work data. Its recent and favorite links reuse the existing local search keys.

## Wanchinchon version boundary

The 0.5 selector remains experimental and runs the 0.4 grammar/runtime with basic symbol checks and trace explanations. The 0.6 selector adds `mientras`, inclusive `para`, `rompe`, `continua`, and the one-Unicode-scalar `caracter` type. The 0.7 selector adds safe `entero` values and dynamic lists with bounded length, indexing, `longitud`, `agrega`, and `quita`. New features remain version-gated; 0.1–0.6 do not enable list syntax. Neither preview is a complete type or control-flow checker. Wanchinchon still has no step debugger, modules, native compilation, `.exe` generation, CLI distribution, or VS Code extension. See [`wanchinchon-0.6.md`](wanchinchon-0.6.md) and [`wanchinchon-0.7.md`](wanchinchon-0.7.md) for the experimental specifications.

Programs still execute in a Web Worker with existing size, event, step, and timeout limits. A Worker is not a certified security sandbox.

## Incremental migration and rollback

1. Keep the existing route URLs and global layout; new evidence/time pages are additive.
2. Deploy to a preview environment and check the new routes before changing any production navigation.
3. If reverting the preview, remove links to the new pages and restore the previous component revision. Existing routes and the 0.4 engine remain independently usable.
4. Do not remove the legacy DevProtect storage key until a successful encrypted migration has been confirmed in the browser.
5. Before any production rollout, run the checks below and review the privacy copy, local-storage migration, encrypted restore, and export warnings on a real browser.

## Validation and acceptance criteria

Run the focused checks from the repository root:

```sh
npm run typecheck
npm run wanchinchon:test
npm run wanchinchon:learning:test
./node_modules/.bin/tsx --test scripts/private-workspace-vault.test.ts
./node_modules/.bin/tsx --test scripts/devhub-store.test.ts
```

Acceptance checks:

- The vault round-trips valid data, rejects an incorrect passphrase, and never stores a plaintext record in the encrypted envelope.
- Legacy notes are not silently migrated or deleted; a successful opt-in migration encrypts them before removing the old copy.
- DevEvidence and DevTime use the same encrypted vault; manual time entry works without starting a timer, and the timer only records after the user stops it.
- The 0.5 preview executes the supported 0.4 grammar, rejects undefined symbols and invalid `crea` targets before execution, and explains real trace entries; 0.1–0.4 compatibility tests continue to pass.
- The 0.6 preview executes bounded `mientras`/`para` loops and validates `caracter` literals; its new syntax stays disabled in 0.1–0.5.
- The 0.7 preview validates safe integers and list operations, rejects invalid indexes and circular list references, and keeps list syntax disabled in 0.1–0.6.
- DevHub validates local project/task data, keeps saved links on the same origin, and does not send its workspace data to a server.
- Each new route has a unique title, labeled controls, visible keyboard focus, and status/error announcements. Validate keyboard navigation and a narrow mobile viewport before production.
- The integration has not been certified against WCAG 2.2 AA, Lighthouse, or production performance budgets; run those audits before a full rollout.
