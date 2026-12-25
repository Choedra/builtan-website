# Dashboard design rules

Every page under `/dashboard` follows these rules. Use the shared components named here; a page never adds its own layout CSS. All values come from `src/features/admin/ui/tokens.css`.

Validation, permissions, API calls and save logic are not part of the design: restyling never changes them.

## Page frame (every page)

- Same content width, left edge and top spacing as Overview. No narrower centred columns.
- The breadcrumb in the top bar is the only page title, and it is the `<h1>`. Below it, in the page, one line of description at most.
- Top bar, left to right: breadcrumb, search, theme toggle, save status, "View page" (only when the page has a public page), one primary action.
- No save bar at the bottom on desktop. On mobile, a solid full-width bar fixed to the bottom; the page reserves space for it, so it never covers content.
- Cards: 24px apart, 24px padding, 8px radius, 1px border. The same section heading style everywhere.

Components: `PageHeader`, `Card`.

## Save button

- No changes: neutral grey with readable grey text. Unsaved changes: gold with charcoal text, with "Discard" beside it.
- Status text, one of: "Saved 24 Dec, 7:41 pm" (year only when it isn't this year), "Unsaved changes", "Saving…", "Couldn't save".
- Warn before leaving with unsaved changes: an in-page dialog for links inside the dashboard, and the browser's own warning for reloading or closing the tab.
- After a failed save, scroll to the first field with an error, open its row if needed, and show the message beside it.

Components: `SaveControls` (top bar on desktop, bottom bar on mobile, leave warning).

## Three page types

### A. Editor: Home page, About page, Page banners, Enquiry band, Contact details

- Two columns: fields on the left (60%), photo or live preview on the right (40%). Stacked on mobile.
- The right column stays in view while scrolling and updates as you type.
- Photos are at most 260px tall, with "Replace photo" on the photo's bottom-right corner and the file hint in small text below.
- Text boxes start at 3 rows and grow with the text; no resize handle.
- On/off settings use the one switch style, never checkboxes.

Components: `EditorCard` (or `EditorColumns` inside an open list row), `PreviewPanel`, `PhotoField`, `AutoTextArea`, `SwitchField`, `FieldPair`, `FieldGrid`, `FieldError`.

### B. List: Services, Projects, Our Values, Users, Audit log

- Compact rows: the same row height, badges and actions on every list.
- "Add" is the top bar's primary action wherever adding is allowed.
- Services, Projects and Our Values: a show/hide switch and an Edit button on each row. Edit opens the row in place, one row at a time.

- Rows that open in place save on their own (`SaveButton` and Cancel at the row's foot, via `RowEditorActions`). Switching to another row asks before dropping unsaved changes.
- Filters sit above the list in `ListToolbar` (`Segmented` tabs on the left, `ListSearch` on the right). The Audit log is a `DataTable` with the list's row height, and `Pager` below.

Components: `RowList`, `ListRow` (`thumb` or `lead` for an avatar), `RowBadge`, `Switch`, `RowEditorActions`, `ListToolbar`, `Segmented`, `ListSearch`, `DataTable`, `CellNote`, `Pager`.

### C. Settings: My profile, Settings

- Section name and help text on the left, fields on the right.

Components: `SettingsSection`, `LinkRows`, `LinkButton`.

## Page details

- **Home page:** text fields on the left, the main photo on the right.
- **Enquiry band:** wording and visibility in one card, preview on the right. When the band is switched off, the preview is dimmed and labelled "Hidden on website".
- **Contact details:** the right column previews the footer contact block, using the real website component.

## Colour and text

- Gold (`--accent`) is a fill, marker or thin accent. Never gold text on light backgrounds, never white text on gold: gold buttons have charcoal text.
- Status colours always come with a text label.
- Text passes WCAG AA in light and dark.
