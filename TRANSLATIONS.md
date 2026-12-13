# Maintaining translations

The card ships as one JavaScript file, so all translations live in the
`TRANSLATIONS` object near the top of `schedule-timeline-card.js`. English is the
fallback and defines the complete set of required keys.

## Add a language

1. Copy the `en` entry in `TRANSLATIONS` and change its language code and texts.
2. Keep placeholders such as `{time}`, `{date}` and `{duration}` unchanged. A
   sentence may move a placeholder wherever its grammar requires.
3. Add the language's native name to `LANGUAGE_NAMES`. This makes it available
   in the visual editor and as a `language` configuration value.
4. Run `node scripts/check-translations.mjs` and
   `node --check schedule-timeline-card.js`.
5. Test `language: <code>` in the `simple`, `next` and `calendar` modes.

The validation script rejects missing or extra keys and placeholder mismatches.
At runtime, a missing translation falls back to English and produces a console
warning instead of breaking the card.

## Language selection

With `language: auto` (the default in the visual editor), the card uses
`hass.locale.language`, then the browser language, then English. Regional tags
such as `de-DE` and `es-MX` resolve to their base language. A configured
`language` value overrides Home Assistant for the card, including weekday names.
