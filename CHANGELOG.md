# Changelog

## 1.2.14

- Show the running version on the Windows and Android home screens. On Android, press Back twice within two seconds to leave the app.

## 1.2.13

- Use the Windows icon as the Android launcher icon.

## 1.2.12

- Fix the Windows setup program exiting immediately on launch. The installer now opens instead of crashing in System.dll.

## 1.2.11

- Ship a Windows setup program that includes password confirmation, clearing the vault, and importing a backup from another device with the same master password.

## 1.2.10

- Ask for the master password twice when creating a vault. Settings, and the lock screen, can clear every entry and the master password after a warning, then return to the first-run screen.

## 1.2.9

- Import a `.kvault` from another device when the master password matches. The import uses the salt inside the file. Export stays one file, not a separate same-device mode.

## 1.2.8

- Treat Android system insets as physical pixels and convert them before laying out the page. The login form sits just above the keyboard, and the list stays visible after unlock.

## 1.2.7

- Stop the Android page from collapsing when the keyboard opens. The login form stays just above the keyboard, and the list remains visible after unlock.

## 1.2.6

- Size the Android page to the phone's visible height. Keep the focused field, including its text, above the keyboard. Password fields can show what was typed.

## 1.2.5

- Keep Android inputs above the keyboard, keep the bottom bar above the navigation buttons, and match status-bar icons to the Paper and Night skins.

## 1.2.4

- Use a phone shell on Android: header, single-column list, and bottom bar. The list hides passwords. The Windows layout stays as it is.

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
