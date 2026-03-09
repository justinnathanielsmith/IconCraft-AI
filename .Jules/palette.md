## 2025-05-02 - Icon-Only Button Accessibility
**Learning:** The application frequently uses icon-only buttons (e.g., history items) that lack descriptive `aria-label`s, relying instead on generic `alt` text like "History" which provides poor context for screen reader users.
**Action:** Always verify `aria-label` and `title` presence on icon-only interactive elements, and ensure `alt` text is specific to the content (e.g., using the prompt text) rather than the component type.

## 2025-05-02 - Form Label Association and Interactive Element Names
**Learning:** Key form inputs (Prompt, Style, Instructions) relied on implicit or visual-only labeling, and interactive elements like color presets and sliders lacked accessible names, making them difficult for screen reader users to navigate and understand.
**Action:** Enforce strict `htmlFor`/`id` association for all form labels and ensure all interactive elements (especially icon-only buttons or sliders) have descriptive `aria-label`s.

## 2025-05-02 - Slider Precision and Reset UX
**Learning:** Standard range sliders lack precision for returning to default values, which can be frustrating for users making fine adjustments (like brightness/contrast).
**Action:** When using range sliders for image adjustments, always include a way to reset the specific parameter to its default value (e.g., a small reset button next to the value) to improve control and user confidence.

## 2026-03-09 - Interactive Element Keyboard Accessibility
**Learning:** Clustered custom interactive elements (like the Undo, Redo, and Close buttons in the Icon Editor) without clear keyboard focus indicators can be inaccessible and confusing for non-mouse users.
**Action:** When creating custom interactive buttons (especially icon-only ones), ensure they receive focus states (e.g., using `focus-visible:ring-2` and `outline-none`) and have descriptive `aria-label` attributes to enable both screen reader and keyboard accessibility.
