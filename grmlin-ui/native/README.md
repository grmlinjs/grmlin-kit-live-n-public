# Grmlin UI for React Native (coming)

A placeholder for the native side of Grmlin UI: the same components and look for **Expo** and
native apps, built with:

- [NativeWind](https://www.nativewind.dev/): Tailwind classes in React Native, so the same tokens
  (`bg-primary`, `text-muted-foreground`, `rounded-md`…) work on the phone.
- [NativeWind UI](https://nativewindui.com/): ready-made native components (sheets, lists,
  pickers, alerts) that feel at home on iOS and Android.

## The plan

1. **One theme for web and native.** Grmlin's colours, fonts and radii (`grmlin/app/app.css`)
   exported as NativeWind tokens, so a change shows up in the web app, the website and the phone app.
2. **The same names as the web kit.** `Button`, `Input`, `Select`, `Card`, `Badge`… with the
   same props where the platforms allow, so code and docs carry across.
3. **Native where it matters.** Bottom drawers, action sheets and pickers are what phone users expect,
   so the native kit uses them; the web app keeps `SharedFullscreenDialog`.
4. **Docs and install here.** Each native component gets a page beside its web version on
   ui.grmlin.org, and installs from the same `@grmlin` registry.

The Expo starter it will pair with: `zbox/sys-mobile/expo/` in the workspace.
