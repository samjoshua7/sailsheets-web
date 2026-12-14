# SailSheets UI Brief

Adds to PLAN.md (step 7 and the client screens). Deadline pressure: working app first.

## Who and why
Users are college students, mostly on phones. SailSheets is named for Joshua's college gang,
the Blazing Pirates. It should feel like a clean modern product with a pirate personality,
not a costume.

## Style
Inspiration: the Nomu landing page on Awwwards (airy layout, faint grid background, floating
rounded bars, one big headline with a highlighted pill, small tilted colourful tags).
Take the mood only. Do not copy its layout, logo, mascot or text.

Pirate touches (colours from assets/THEME.md):
- Light: parchment surface with a faint nautical-chart grid, brown text, gold highlights.
- Dark: night sea (deep navy background), parchment-gold text and accents.
- Big headline on WorkBoard, for example "Today's haul: 3 tasks".
- Subjects as slightly tilted tags. A completed task gets a gold "X marks the spot" stamp.
- Friendly empty state: "Calm seas. No work today!"
- Buttons and form labels stay plain ("Logout", "Save"). Readability beats theme.

## Layout
- Mobile: fixed bottom bar with WorkBoard, Profile, Logout.
- Desktop (768px and up): left side nav with the same items.
- Both render from one list of nav items, so "Study Materials" can be added later in one line.
  Do not build placeholder pages for future features.
- Admins also get an "Admin" item.
- Logout asks for confirmation, because it sits next to other buttons on mobile.
- Profile: name, email, role, theme toggle.

## Theme toggle
Light / dark using CSS variables. Follow the system setting first, remember the user's choice
in localStorage. No other personalisation in this version.

## PWA
Installable only: manifest, icons from assets/, standalone display, theme colour
(vite-plugin-pwa is fine). No offline homework and do not cache API responses.

## Motion
Small CSS transitions only. Respect prefers-reduced-motion. No physics or scroll animations.

## Done when
Works at 360px and 1440px wide, both themes are readable, keyboard focus is visible,
and the app can be installed on an Android phone from the live link.

## Future (list in README, do not build)
Study Materials, more personalisation, notifications.
