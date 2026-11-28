---
title: Shortcuts & Navigation
description: Keyboard shortcuts, the command palette, pinned folders, and shareable browser links in Kova.
---

On macOS use <kbd>⌘</kbd>; on Windows and Linux use <kbd>Ctrl</kbd>. Shortcuts that act on files are ignored while you type in a text field or while a dialog is open.

## Keyboard shortcuts

| Keys                      | Action                                                             |
| :------------------------ | :----------------------------------------------------------------- |
| <kbd>⌘</kbd> <kbd>K</kbd> | Open or close the command palette                                  |
| <kbd>/</kbd>              | Focus the filter box for the current folder                        |
| <kbd>⌫</kbd> Backspace    | Go up one folder                                                   |
| <kbd>↑</kbd> <kbd>↓</kbd> | Move through files and folders                                     |
| <kbd>Enter</kbd>          | Open the focused folder, or open the focused file in the Inspector |
| <kbd>Space</kbd>          | Quick look: preview the focused file, press again to close         |
| <kbd>Shift</kbd> + click  | Select a range of rows                                             |
| <kbd>⌘</kbd> <kbd>B</kbd> | Show or hide the sidebar                                           |
| <kbd>⌘</kbd> <kbd>S</kbd> | Save the file you're editing in the Inspector                      |
| <kbd>Esc</kbd>            | Close the palette, a dialog, or the full-screen preview            |
| <kbd>←</kbd> <kbd>→</kbd> | Previous and next page in the PDF viewer                           |

## Command palette

Press <kbd>⌘</kbd> <kbd>K</kbd> anywhere in the browser to:

- **Search indexed files** across your buckets (see [Global Search](/docs/guides/global-search/)).
- **Jump to a pinned folder.**
- **Switch connection.**
- **Run an action:** upload to the current folder, manage pinned folders, switch light or dark mode, or open Settings.

## Pinned folders

Pin any folder with the star next to the breadcrumb (**Pin folder**). Pins appear in the sidebar and the palette. The scope toggle above the list shows either the pins for **this connection only** or for **all connections**. Rename or remove pins in **Manage pinned folders**.

## Links to a folder or file

The address bar follows what you're looking at, so you can bookmark it, use the browser's back and forward buttons, or send the link to a teammate who has access:

| Parameter | Meaning                             |
| :-------- | :---------------------------------- |
| `c`       | Connection ID                       |
| `b`       | Bucket                              |
| `p`       | Folder prefix, e.g. `reports/2026/` |
| `f`       | File key to open in the Inspector   |

For example, `https://kova.example.com/?c=<connection-id>&b=assets&p=releases/&f=releases/manifest.json` opens the `releases/` folder in `assets` with `manifest.json` selected. The link only works for people whose [scope rules](/docs/security/rbac-scopes/) allow that bucket and folder. To share with someone outside Kova, use a [share link](/docs/guides/scoped-shares/) instead.
