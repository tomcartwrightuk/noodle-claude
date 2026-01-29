# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

1. Product Overview

The Noodle Notes app is a lightweight, fast, offline-first note-taking system designed for:

Rapid capture (text, drawings, photos, scans)

Progressive organisation (folders, tags, smart folders)

Cross-device sync via iCloud

Deep OS integration (share sheet, Siri, Spotlight, lock screen)

Privacy controls (locking, encryption)

It prioritises low friction over power-user complexity, while quietly supporting advanced features.

1.1 Technology
It should be built in react using redux for state management and sagas for handling side effects.

2. Core Concepts & Data Model
2.1 Note

A note is a container of heterogeneous content blocks, ordered linearly.

Attributes

id (UUID)

title (derived automatically from first non-empty text line)

body (rich text + attachments)

created_at

updated_at

folder_id

is_pinned (bool)

is_locked (bool)

lock_type (device passcode / Face ID / Touch ID)

tags (derived from inline hashtags)

mentions (optional future extensibility)

attachments[]

deleted_at (for soft delete / Recently Deleted)

2.2 Content Blocks (Implicit Model)

Notes behave like a block editor, but without explicit block UI.

Supported block types:

Plain text (rich text formatting)

Checklists

Tables

Images

Scanned documents (PDF/image)

Drawings (vector-based)

Links

Inline attachments

Blocks are:

Vertically ordered

Keyboard-navigable

Mergeable (backspace joins blocks)

Paste-aware (preserves structure when possible)

2.3 Folder

Folders provide hierarchical organisation.

Attributes

id

name

parent_folder_id (nullable)

type (standard | smart)

sort_order

Folders may contain:

Notes

Subfolders

2.4 Smart Folder

A saved query over notes.

Rules include:

Contains tag(s)

Is locked / unlocked

Has attachments

Created or edited within timeframe

Folder scope (optional)

Rules are AND-combined, not OR.

3. Navigation & App Structure
3.1 Primary Screens

Folders List

Notes List

Note Editor

Search (Global)

Recently Deleted

Settings (via system Settings app)

Navigation uses:

UINavigationController

Swipe-back gestures

Split View on iPad (Folders | Notes | Editor)

3.2 Folders List

Default folders

iCloud

On My iPhone

Recently Deleted

Notes (root)

Interactions

Tap → open folder

Long press → rename, delete, move

Edit mode → reorder folders

New Folder button

3.3 Notes List

Layout

Vertical list

Each cell shows:

Title (bold)

Preview text

Thumbnail if image exists

Lock icon if locked

Pin icon if pinned

Date (relative formatting)

Sorting

Date edited

Date created

Title

Interactions

Swipe right → pin/unpin

Swipe left → delete

Multi-select mode

Search scoped to folder

Pinned notes float to top, separated visually.

4. Note Creation & Editing
4.1 Creating a Note

Entry points:

New Note button

Share Sheet

Siri (“Create a note saying…”)

Lock Screen quick note

Apple Pencil tap (iPad)

Default behaviour:

Cursor placed at top

Keyboard shown

No explicit title field

4.2 Title Logic

First line of text becomes title

Updates dynamically

Formatting ignored for title

Empty note → “New Note” placeholder

4.3 Rich Text Editing

Supported formatting:

Bold

Italic

Underline

Strikethrough

Monospaced

Headings (H1–H3)

Bulleted lists

Numbered lists

Formatting toolbar:

Appears above keyboard

Context-sensitive

Horizontal scroll

4.4 Checklists

Toggle list style to checklist

Each item has:

Checkbox

Text

Checked items:

Greyed out

Remain inline (not auto-moved)

New checklist item created on return

4.5 Tables

Insert table (default 2×2)

Rows/columns dynamically addable

Cells support:

Plain text

Paste

No formulas

Horizontal scroll if wide

5. Attachments & Media
5.1 Images

Insert from camera or library

Inline rendering

Tap → full screen preview

Resize by drag handles

Long press → copy, share, delete

5.2 Scanned Documents

Camera-based edge detection

Auto-crop + perspective correction

Multiple pages per scan

Stored as PDF-like bundle

Markup supported

5.3 Drawings

PencilKit-powered canvas

Tools:

Pen

Marker

Pencil

Eraser

Lasso

Vector-based

Inline or full-screen

Apple Pencil pressure & tilt supported

6. Search & Discovery
6.1 In-App Search

Searches:

Titles

Body text

Handwriting (OCR)

Scanned documents (OCR)

Checklists

Tables

Results grouped by:

Folder

Recency

Highlight matched terms inline.

6.2 System Search (Spotlight)

Notes indexed

Deep link into note

Respects locked notes visibility rules

7. Tags & Metadata
7.1 Tags

Defined by #hashtag

Parsed dynamically

Auto-suggest when typing #

Tap tag → tag search view

7.2 Tag Browser

Lists all tags

Shows count

Tap to filter notes

8. Security & Privacy
8.1 Locking Notes

Lock per-note

Authentication via:

Face ID

Touch ID

Device passcode

Locked notes:

Hidden preview content

Require auth to open

Cannot be indexed for search previews

8.2 Recently Deleted

Notes retained for 30 days

Can be restored or permanently deleted

Locked notes remain locked

9. Sync & Persistence
9.1 iCloud Sync

Near real-time

Conflict resolution:

Last-write-wins

Occasionally duplicates with “(2)” suffix

Offline-first

Background sync

9.2 On-Device Notes

Separate storage silo

Not synced

Same feature set

10. System Integrations
10.1 Share Sheet

Accepts:

Text

URLs

Images

PDFs

Options:

Append to existing note

Create new note

Choose folder

10.2 Siri

Examples:

“Create a note”

“Add this to my notes”

“Show my notes about X”

10.3 Lock Screen Quick Notes

Swipe gesture

Opens directly into new note

Optionally appends to last note

11. Accessibility

Full VoiceOver support

Dynamic Type

Reduce Motion

High contrast mode

Pencil alternatives for drawing

12. Non-Functional Requirements

Launch time < 300ms

Zero data loss on crash

Graceful sync conflicts

Undo/redo stack per note

Battery efficient background sync

13. Suggested Ticket Breakdown (Example)

Epic: Notes Core

Create note data model

Implement folder hierarchy

Implement pinned notes

Epic: Editor

Rich text engine

Checklist support

Table editor

Epic: Media

Image attachments

Scanning pipeline

Drawing canvas

Epic: Sync & Storage

Local persistence

iCloud sync

Conflict handling

Epic: Search

Text indexing

OCR pipeline

Tag extraction

# Command Execution Policy

Claude is allowed to run the following commands without asking for confirmation:

- npm install
- npm run build
- npm test