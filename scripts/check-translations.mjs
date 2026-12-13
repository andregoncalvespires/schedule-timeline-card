import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../schedule-timeline-card.js", import.meta.url), "utf8");
const match = source.match(
  /const DEFAULT_LANGUAGE = "([^"]+)";\s+const TRANSLATIONS = (\{[\s\S]*?\n\});\s+const LANGUAGE_NAMES = (\{[\s\S]*?\n\});/
);

if (!match) throw new Error("Could not find DEFAULT_LANGUAGE, TRANSLATIONS and LANGUAGE_NAMES.");

const defaultLanguage = match[1];
const translations = vm.runInNewContext(`(${match[2]})`);
const languageNames = vm.runInNewContext(`(${match[3]})`);
const base = translations[defaultLanguage];

if (!base) throw new Error(`Default language '${defaultLanguage}' is missing.`);

const baseKeys = Object.keys(base).sort();
const placeholders = (value) => [...String(value).matchAll(/\{(\w+)\}/g)].map((item) => item[1]).sort();
const errors = [];

for (const [language, translation] of Object.entries(translations)) {
  const keys = Object.keys(translation).sort();
  const missing = baseKeys.filter((key) => !keys.includes(key));
  const extra = keys.filter((key) => !baseKeys.includes(key));
  if (missing.length) errors.push(`${language}: missing keys: ${missing.join(", ")}`);
  if (extra.length) errors.push(`${language}: unknown keys: ${extra.join(", ")}`);

  for (const key of baseKeys) {
    if (typeof translation[key] !== "string" || !translation[key]) {
      errors.push(`${language}.${key}: value must be a non-empty string`);
      continue;
    }
    const expected = placeholders(base[key]);
    const actual = placeholders(translation[key]);
    if (expected.join("|") !== actual.join("|")) {
      errors.push(`${language}.${key}: expected placeholders {${expected.join("}, {")}}, got {${actual.join("}, {")}}`);
    }
  }
}

for (const language of Object.keys(translations)) {
  if (!languageNames[language]) errors.push(`${language}: missing native name in LANGUAGE_NAMES`);
}

for (const language of Object.keys(languageNames)) {
  if (!translations[language]) errors.push(`${language}: LANGUAGE_NAMES entry has no translation`);
}

if (errors.length) throw new Error(`Translation validation failed:\n- ${errors.join("\n- ")}`);

console.log(`Validated ${Object.keys(translations).length} languages and ${baseKeys.length} keys.`);
