# Google Calendar UI — Documentation for Building a Replica

This document describes the interaction flows, dialogs, and fields observed while exploring the Google Calendar web app (calendar.google.com), intended as a reference for building a clone.

## 1. Calendar Grid Interactions

- Single click on an empty time cell (in Day/Week view) opens a Quick-Create popup anchored near the clicked cell, with the title field auto-focused. The event defaults to a 1-hour block starting at the clicked time, snapped to 15/30-min increments.
- Click-drag on the grid (mousedown + drag before release) selects a custom time range, then opens the Quick-Create popup with that range pre-filled.
- Drag an existing event vertically/horizontally moves it to a new time/day. A toast ("Event rescheduled to ...") appears at the bottom with an Undo action.
- Drag the bottom edge of an existing event resizes its duration (grabbing a small hit-zone at the bottom border). An "Event saved" toast with Undo appears after release.
- Both move and resize auto-save immediately (no separate confirmation step) and show a bottom-left snackbar/toast with Undo.
- Right-click on an **event** opens a custom context menu: RSVP (Yes / No / Maybe), Join meeting, Delete, and a colour swatch palette. Right-click on an **empty cell** does nothing custom (browser default only).

## 2. Quick-Create Popup (small floating dialog)

Triggered by clicking a grid cell. Contains:

- Drag handle top-left, Close (X) top-right.
- Title textbox ("Add title"), auto-focused.
- Type tabs: Event, Task, Out of office, Focus time, Working location, Appointment schedule — switching tabs changes the whole form below (see Section 5).
- Date/time row (collapsed by default, shows e.g. "Wednesday, July 29  10:00 – 11:00 / Time zone · Does not repeat"). Clicking it expands inline into:
  - Editable date field
  - Start time and End time comboboxes (typeable, with a time-suggestion dropdown)
  - All day checkbox
  - Time zone link (opens time zone picker)
  - Recurrence dropdown (see Section 4)
- Add guests row (icon + text link)
- Add Google Meet video conferencing row
- Add location row
- Add description or a Google Drive attachment row
- Calendar/visibility summary row: shows selected calendar name + colored dot, and a summary line "Busy · Default visibility · Notify 10 minutes before"
- Footer buttons: More options (expands to the full-page editor, Section 3) and Save (primary, blue).

## 3. Full Event Editor (opened via "More options")

Full-page view at /calendar/u/0/r/eventedit. Layout:

### Header
- X (close/discard) top-left
- Title textbox ("Add title"), large, underlined
- Save button (top, primary)
- Help and Google apps grid icons, account avatar (top-right, persistent chrome nav)

### Date/Time bar (always visible, below header)
- Start date field, Start time, "to", End time, End date
- Time zone link — opens a time zone selector (for meetings across zones)
- All day checkbox — toggling removes the time fields, event becomes date-only
- Recurrence dropdown (default "Does not repeat") — see Section 4

### Left panel — two tabs: "Event details" | "Find a time"

Event details tab:
- Add Google Meet video conferencing — clicking shows a transient "Adding conferencing details..." spinner, then resolves to:
  - "Join with Google Meet" link + generated meet.google.com/xxx-xxxx-xxx URL
  - Copy-link icon
  - Settings (gear) icon → opens a separate "Google Meet – Video call options" modal with left-nav sections: Host controls, Waiting room, Meeting records, Guests, Breakout rooms, Gemini. Each section has various on/off toggles (e.g. Host management, screen-share permission, chat moderation). Has Cancel/Save footer.
  - Chevron (down arrow) — likely collapses/expands extra meet info
  - X — removes the conferencing link
- Add location — plain text field; once filled, a small map-pin icon appears at the row's right edge (opens a map/preview)
- Notification row — composed of three controls: a type dropdown (Email / Notification), a numeric input, and a unit dropdown (minutes / hours / days / weeks), plus an X to remove that reminder. "Add notification" link below adds another reminder row (multiple reminders supported).
- Calendar selector — shows the owning calendar's name (e.g. "Clarke SP") with a colored dot + dropdown arrow. Clicking the dot/dropdown opens a color palette popover (about 22 swatches in 2 rows) plus a "Default" option and an edit (pencil) icon.
- Busy/Free dropdown (Busy / Free) sits beside a Visibility dropdown (Default visibility / Public / Private), and a help icon explaining visibility.
- Description — rich-text editor with a toolbar: format-paint (clear/apply style), Bold, Italic, Underline, numbered list, bullet list, insert link, clear-formatting. Includes a "Create meeting notes" chip button (creates/links a Google Doc for notes) above the free-text "Add description" area.

Find a time tab:
- Mini scheduling grid for the event's day (or Day/Week toggle), with Today and prev/next date arrows.
- The proposed event's time slot is highlighted as a gray band overlaid on the grid, useful for visually adjusting time against attendees' busy blocks.
- A settings/sliders icon (top-right of this panel) for view options.

### Right panel — two tabs: "Guests" | "Suggested times"

Guests tab:
- Add guests input — free-text/email autocomplete; typing shows matching contacts (name, email, avatar) from the user's contacts/directory.
- Guest permissions — three checkboxes: Modify event, Invite others, See guest list (all unchecked = guests can only see their own invite, cannot edit or see other guests).

Suggested times tab: (not fully explored) — presumably surfaces free/busy-based time suggestions once guests are added.

## 4. Recurrence ("Does not repeat" dropdown)

Options shown:
- Does not repeat
- Daily
- Weekly on [current weekday]
- Monthly on the [nth/last] [weekday]
- Annually on [date]
- Every weekday (Monday to Friday)
- Custom... → opens Custom recurrence modal:
  - "Repeat every" — numeric stepper + unit dropdown (day / week / month / year)
  - "Repeat on" — day-of-week multi-select circles (M T W T F S S), shown only for weekly recurrence
  - "Ends" — radio group: Never / On [date picker] / After [n] occurrences
  - Footer: Cancel / Done

## 5. Other Event "Type" Tabs (from Create menu / quick-create tabs)

The Create button (left sidebar) opens a dropdown: Event, Task, Out of office, Focus time, Working location, Appointment schedule. Each type swaps the popup's body:

Task:
- Title, date + start/end time row ("Does not repeat" recurrence)
- Add deadline
- Description field
- Task list dropdown (defaults to "My Tasks") — lets you file the task under a specific list
- Calendar/summary row shows "Free · Private · Do not disturb is OFF"
- Single Save button (no "More options")

Out of office:
- Title pre-filled "Out of office" (auto-selected text)
- Date/time + recurrence
- Automatically decline meetings checkbox, with radio sub-options: Only new meeting invitations / New and existing meetings
- Decline message textbox (default: "Declined because I am out of office")
- Visibility dropdown (Public/etc.) with a lock icon + help tooltip
- Note: "Availability might be shown in other Google apps"

Focus time:
- Title pre-filled "Focus time"
- Date/time + recurrence
- Do not disturb checkbox ("Mute Chat notifications")
- Automatically decline meetings checkbox
- Add location / Add description
- Calendar + Busy/visibility/notification summary row

Working location:
- Date/time (recurrence not shown by default here)
- Choose a location — quick-select pill buttons: Home, Office, Other locations (dropdown for more)
- Calendar selector
- Save

Appointment schedule:
- Title pre-filled with an existing schedule's name (e.g., "30 min with Clarke")
- Date/time range
- Explanation text + "Learn more" link
- Radio: Add availability to an existing schedule (with a dropdown to pick which schedule, plus edit-pencil and delete-trash icons) vs. Create a new appointment schedule
- Calendar selector
- Primary button: Add to existing schedule (label changes based on radio choice)

## 6. Saved Event — Detail Popover (click an existing event)

Clicking a saved event (rather than an empty cell) opens a floating read-only summary popover:

- Top icon row: Edit (pencil), Delete (trash), Email guests (envelope), More (kebab menu), Close (X)
- Colored square + Title
- Date and time range
- If Meet was added: "Join with Google Meet" button, copy-link icon, dial-in phone number + PIN, "More phone numbers" link
- "Take meeting notes" — Start a new document to capture notes (with its own kebab menu)
- Location (plain text row)
- Description (plain text row)
- Notification setting (e.g., "10 minutes before")
- Calendar name row

The More (kebab) menu in this popover contains: Print, Duplicate, Publish event, Change owner.

Clicking the pencil re-opens the full editor (Section 3) pre-filled with existing data.

## 7. Notifications / Toasts

- Any inline change made directly on the grid (drag-move, drag-resize) is auto-saved and produces a bottom snackbar: "Event saved" or "Event rescheduled to <date, time>", with an Undo button and a dismiss (X).
- Saving via the editor's Save button navigates back to the grid view and shows a similar "Event saved" / Undo snackbar.

## 8. Sidebar Elements (for context, not part of the event dialogs)

- Mini month calendar (date picker) for jumping the main view.
- World clock / current time-zone display.
- "Meet with..." — search for people to check their calendars.
- "Booking pages" — list of appointment-schedule booking pages the user has published.
- "Time Insights" — meeting-time analytics widget.
- "My calendars" / "Other calendars" checklists — toggle visibility of each calendar layer on the grid.

## 9. Editing a Recurring Event — the scope dialog

**The single most important recurring interaction, and the one this document
originally missed.** Editing or deleting any occurrence of a repeating event
interrupts with a modal radio group before anything is saved:

```
○ This event
○ This and following events
○ All events
        [Cancel]  [OK]
```

- **This event** — writes an *exception*: a separate row linked to the master by
  `recurringEventId` + `originalStartTime`.
- **This and following events** — ends the original series (`UNTIL` on its RRULE)
  and creates a new master from that point.
- **All events** — edits the master in place.

Delete shows the same three choices. **A single cancelled occurrence is an
exception row with `status: cancelled`** — not a deleted row.

## 10. Guest Invitation Emails

Saving an event that has guests triggers a second prompt:

```
Would you like to send invitation emails to Google Calendar guests?
        [Send]  [Don't send]  [Back to editing]
```

- The same prompt fires again on **edit** ("update" wording) and on **delete**
  ("Cancel event and notify guests?").
- The saved-event popover (Section 6) has a dedicated **envelope icon — "Email
  guests"** — for sending a message to attendees outside of a change.
- Guests receive an email carrying the event detail plus an `.ics` attachment; a
  re-sent invitation **updates the recipient's existing entry rather than
  creating a duplicate**, which is what `iCalUID` + `sequence` are for.

## 11. Grid Chrome, Views and Shortcuts

- **View switcher** (top-right): Day · Week · Month · Year · Schedule · 4 days.
- **All-day row** — a separate band pinned above the scrolling time grid; all-day
  and multi-day events render there as horizontal bars, not in the hour columns.
- **Current-time line** — a red horizontal line across today's column, with a dot
  at the left edge.
- **Multi-day events** span columns in the all-day row rather than repeating.
- **Keyboard shortcuts:** `d` `w` `m` `y` `a` switch views · `t` today ·
  `j` / `k` (or arrows) previous/next period · `c` create · `/` search ·
  `Esc` back to the grid.
- **Search** — magnifying glass in the top bar, opens a query field with an
  expandable advanced-search panel.

## 12. Summary of Key Data Fields to Model in a Replica

| Field | Type | Notes |
|---|---|---|
| title | string | defaults to "(No title)" if blank |
| startDate/time, endDate/time | datetime | supports all-day flag |
| timezone | string | per-event override |
| recurrence | RRULE-like | freq, interval, byday, until/count |
| guests | array of {email, permissions} | permissions: modify/invite/seeGuestList |
| conferencing | object {provider, url, phone, pin, settings} | Meet-specific sub-settings object |
| location | string | plain text, optionally geocoded |
| description | rich text (HTML) | supports bold/italic/underline/lists/links |
| reminders | array of {method, minutes} | API values are `email` and **`popup`** — "Notification" is only the UI label. The API stores **`minutes` only** (0–40320); the minutes/hours/days/weeks dropdown is a UI convenience that multiplies on the way in. Do not store `amount` + `unit`. |
| calendarId / color | string | color overridable per-event |
| transparency | busy or free | API: `opaque` / `transparent` |
| visibility | default, public, or private | API also has `confidential` |
| eventType | `default` · `birthday` · `focusTime` · `fromGmail` · `outOfOffice` · `workingLocation` | The real API enum. **`task` and `appointmentSlot` are NOT eventTypes** — Tasks is a separate Google product with its own API, and appointment schedules are their own resource. `birthday` and `fromGmail` are real eventTypes with no entry in the create menu. Section 5's tabs are a UI menu spanning three products, not one column. |
