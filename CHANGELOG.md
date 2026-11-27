# Changelog

## 1.2.3

- Add a Windows setup program. It installs once and creates Start menu and desktop shortcuts. Later launches do not unpack the app again.
- Ask for confirmation before delete, then move the entry to the trash. Trash shows only the name, address, and username until the entry is restored.

## 1.2.2

- Add Paper and Night skins. Paper is the default.

## 1.2.1

- Open the unpacked app directly. The old single-file exe unpacked itself on every launch.
- Keep Vite and other build tools out of the packaged app.
- Add card/list view switching.
- Add a read-only entry detail view so viewing data no longer requires entering edit mode.
- Add a close behavior setting for exiting or minimizing to the system tray.

## 1.2.0

- Add print preview for a plaintext paper backup. Confirm writes a local PDF or PNG, then opens the system print dialog.

## 1.1.0

- Add tags on site entries, with reuse, custom tags, and list filtering.
- Keep search and tag filters independent: both must match.
- Load older vault files that have no tags.
- Bundle `@keyvault/core` into the Electron main process so the desktop app starts from a production build.
- Confirm imports, keep existing sites, and reject truncated or unreadable backups.
- Lock the vault when the window closes.
- Attach the Windows build to GitHub Releases on `v*` tags.

## 1.0.0

- First public desktop release: local AES-256-GCM vault, layered site/account/binding model, export/import.
