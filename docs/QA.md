# QA.md

Phone test checklist. Every PR copies the relevant lines into its "How to test on a phone" section, and REVIEWER checks them.

## Every change
- [ ] Open the Pages URL for the change on a Samsung S25 (or Chrome DevTools at 412×915) in Chrome.
- [ ] Portrait: nothing is cut off and there is no sideways scrolling.
- [ ] Every button is easy to tap with a thumb (at least 44px).
- [ ] Text is readable without zooming.
- [ ] Works in both light and dark mode.
- [ ] No errors in the console.
- [ ] No tokens, keys or personal data in the diff.

## Dashboard
- [ ] Add to Home screen works and opens full-screen.
- [ ] Turn on flight mode and reopen: the dashboard loads and shows the last saved lists with the offline banner.
- [ ] With no token saved, the dashboard says so and links to Settings instead of erroring.

## Apps and games
- [ ] Opens from the gallery link.
- [ ] Touch controls work; nothing depends on a keyboard or mouse hover.
- [ ] Saves progress (if it has any) and keeps it after closing the tab.
