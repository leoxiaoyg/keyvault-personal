# Test plan

## Automated

`npm test` covers vault-core and the Android phone-shell contract:

- encrypt / decrypt round-trip
- wrong password, flipped ciphertext, flipped auth tag
- lock wipes in-memory access
- tag trim, case-insensitive dedupe, max 3
- legacy entries without tags
- import merge with the same key, including tags
- merge a backup from another vault when the password matches, even if the salt differs; reject a truncated file and a different password
- documented header lengths (must stay aligned with Android)

Desktop production build: `npm run build`.

CI (`.github/workflows/ci.yml`) runs tests on Ubuntu and the desktop build on Windows. A `v*` tag also packages the Windows setup program and zip, then attaches both to the GitHub Release.

## P0 smoke (desktop)

1. Create a vault with a long master password.
2. Add an entry with one account and one tag. Save. The card shows the tag.
3. Add a second entry with a different tag. Filter by tag. Only matching cards remain.
4. Keep a tag filter on, search a username that exists under another tag. Result is empty.
5. Export `.kvault`. Import it into the same vault. Existing sites stay; new sites are added.
6. Import a truncated or foreign-password backup. The vault stays unchanged and shows an error.
7. Close the window. Re-open. Unlock is required.
8. Click print. The preview lists every site, including passwords, and no file is created yet. Cancel. Confirm no new PDF or PNG appeared.
9. Open print again. Confirm as PDF, cancel the save dialog. Still no file. Confirm again, save a PDF, then cancel the system print dialog. The PDF exists and contains the passwords in plaintext.
10. Repeat confirm as PNG for a short vault. The image is readable. Close the vault; print is gone until unlock.
11. Switch between card and list views. The same filtered entries remain visible.
12. Open an entry's detail view. Confirm site, tags, accounts, bindings, notes, password reveal, and copy work without opening the edit form. Close it without changing data.
13. Open Settings and select Exit. Close the window; the process exits.
14. Open Settings and select Minimize to system tray. Close the window; the window hides, the vault locks, and the tray menu can show the window or exit the app.
15. Open Settings and switch between Paper and Night. The list, dialogs, and unlock screen follow the same skin. Restart the app; the choice remains.
16. Delete an entry and cancel the confirmation. The entry stays. Confirm it. The entry leaves the list and appears in the trash with only its name, address, and username. Restore it and confirm the password is visible again. Permanently delete another trashed entry and confirm it is gone after restart.

## P0 smoke (Android, still experimental)

1. Build a debug APK (`docs/ANDROID-PACKAGING.md`).
2. Create a vault on desktop, export `.kvault`.
3. Import on the phone with the same master password. Tags and accounts survive.
4. Edit a tag on the phone, export, import back on desktop.

Until those four steps pass on a physical device, keep the Android status as experimental.
