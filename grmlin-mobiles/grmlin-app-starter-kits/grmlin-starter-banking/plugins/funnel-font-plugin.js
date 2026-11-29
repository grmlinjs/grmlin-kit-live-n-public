// React Native needs a font file per weight: `font-semibold` alone wouldn't
// pick Funnel's semibold. These classes name the file (loaded in app/_layout.tsx).
// Grmlin uses no 700 (theme-base.md 2.4), so bold maps to semibold.
const plugin = require('tailwindcss/plugin');

module.exports = plugin(function ({ addUtilities }) {
  addUtilities({
    '.font-sans': { fontFamily: 'FunnelSans_400Regular' },
    '.font-normal': { fontFamily: 'FunnelSans_400Regular' },
    '.font-medium': { fontFamily: 'FunnelSans_500Medium' },
    '.font-semibold': { fontFamily: 'FunnelSans_600SemiBold' },
    '.font-bold': { fontFamily: 'FunnelSans_600SemiBold' },
    '.font-display': { fontFamily: 'FunnelDisplay_600SemiBold' },
  });
});
