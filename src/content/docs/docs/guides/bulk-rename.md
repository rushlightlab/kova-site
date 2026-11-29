---
title: Bulk Rename
description: Rename many files at once with find and replace, added text, or a case change, and check every new name in a live preview first.
---

Bulk rename changes the names of many files in one go. You see every new name before anything changes, and the renames run as a [background job](/docs/guides/folders-background-jobs/).

## Opening it

Select two or more files or folders and click **Rename** in the selection bar. (With a single item selected, **Rename** renames or moves just that item.)

Bulk rename changes file names only. Folder paths stay the same, so files stay in the folder they're in. If you selected folders, turn on **Include files inside the selected folders** to rename the files in them too. Up to 5,000 files are taken from folders.

## Ways to rename

Pick one of three modes at the top of the **Bulk rename** dialog:

- **Find & replace:** replace text in each name. **Case sensitive** is on by default. Turn on **Regular expression** to match a pattern and use capture groups in **Replace with**, for example find `IMG_(\d+)` and replace with `photo-$1`.
- **Add text:** add text with **Add before** and **Add after**. With **Add after the name, before the extension** on (the default), `report.pdf` becomes `report-final.pdf` rather than `report.pdf-final`.
- **Change case:** make names **lowercase** or **UPPERCASE**.

## The preview

The preview updates as you type and lists each file's **Current name** and **New name** with a status:

- **Rename:** the file will be renamed.
- **No change:** the new name is the same as the old one.
- **Exists:** a file with the new name is already in the folder.
- **Duplicate:** two selected files would end up with the same name.
- **Invalid:** the new name isn't a valid object name, or the pattern is invalid.

Problems are listed first, and the preview shows up to 200 rows. Duplicate and invalid names are never renamed.

## When a new name already exists

Under **If a new name already exists**, choose:

- **Skip that file:** rename the others and leave that file alone.
- **Stop without renaming anything:** cancel the whole rename if any name is taken.
- **Replace the existing file:** overwrite the file that has that name. This needs `objects:edit`.

Click **Rename N files** to start. Each file is copied to its new name, checked, and then removed from its old name.

## Permissions and limits

- The **Rename** button needs rename access in the folder: `objects:read`, `objects:edit`, and `objects:delete`. Writing the new names also needs `objects:upload`. See [RBAC & Per-Scope Rules](/docs/security/rbac-scopes/).
- Up to 10,000 files can be renamed at once.
- Renames are recorded in the [activity log](/docs/security/activity-log-webhooks/) as `object.rename`.
