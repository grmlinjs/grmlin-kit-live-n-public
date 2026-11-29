const { hairlineWidth, platformSelect } = require('nativewind/theme');
const funnelFontPlugin = require('./plugins/funnel-font-plugin.js');

// Grmlin's mobile tokens (grmlin-mobiles/zbox/theme-base.md). Colours come from
// global.css; sizes, spacing and corners are here. Screens use these names,
// never raw sizes or palette colours.
// <alpha-value> lets `bg-primary/20` and `active:bg-primary/90` work.
const color = (name) => `hsl(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        border: color('border'),
        input: color('input'),
        ring: color('ring'),
        background: color('background'),
        foreground: color('foreground'),
        primary: { DEFAULT: color('primary'), foreground: color('primary-foreground') },
        secondary: { DEFAULT: color('secondary'), foreground: color('secondary-foreground') },
        destructive: { DEFAULT: color('destructive'), foreground: color('destructive-foreground') },
        muted: { DEFAULT: color('muted'), foreground: color('muted-foreground') },
        accent: { DEFAULT: color('accent'), foreground: color('accent-foreground') },
        popover: { DEFAULT: color('popover'), foreground: color('popover-foreground') },
        card: { DEFAULT: color('card'), foreground: color('card-foreground') },
        // Green as text (links, the selected tab's label): the green itself is
        // too light to read on a light page (section 6.2).
        'brand-text': color('brand-text'),
        success: color('success'),
        warning: color('warning'),
        info: color('info'),
      },

      // Section 2.3: named by job. Body is 17 on iOS, 16 on Android.
      fontSize: {
        display: ['34px', { lineHeight: '40px', letterSpacing: '-0.5px' }],
        title: ['28px', { lineHeight: '34px', letterSpacing: '-0.5px' }],
        heading: ['22px', { lineHeight: '28px' }],
        subheading: ['18px', { lineHeight: '24px' }],
        body: [platformSelect({ ios: '17px', default: '16px' }), { lineHeight: '24px' }],
        callout: ['15px', { lineHeight: '20px' }],
        caption: ['13px', { lineHeight: '18px' }],
        micro: ['12px', { lineHeight: '16px' }],
      },

      // Section 3.2. Small phones (under 360 wide) get 16 from the Screen
      // wrapper; the class is the usual 24.
      spacing: {
        screen: '24px',
        section: '32px',
        item: '16px',
        group: '8px',
        line: '4px',
      },

      // Section 4.2: phone-soft, pill buttons (rounded-full). lg/md/sm are
      // what the kit's components use: 12, 10, 8.
      borderRadius: {
        field: '12px',
        card: '12px',
        sheet: '20px',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },

      borderWidth: {
        hairline: hairlineWidth(),
      },
    },
  },
  plugins: [funnelFontPlugin],
};
