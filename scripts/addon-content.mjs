/**
 * Rules data that installed addons bring. An addon's client.js runs before the ruleset and adds one object to the list
 * `globalThis.SRD5E_ADDON_CONTENT`; each property is a table by key. Nothing here belongs to the ruleset itself.
 * Read at call time, so without the addon the tables are simply empty.
 */
const given = () => globalThis.SRD5E_ADDON_CONTENT || [];

/** One entry of a table, or undefined when no active addon has it. */
export function addonEntry(table, key) {
  return given().find((content) => content[table] && Object.hasOwn(content[table], key))?.[table][key];
}

/** Every [key, value] of a table, across the active addons. */
export const addonEntries = (table) => given().flatMap((content) => Object.entries(content[table] || {}));

/** The SRD name of a spell that an addon names in another language. */
export function srdSpellName(name) {
  const own = String(name || '').trim();
  return addonEntry('spellNames', own.toLowerCase()) || own;
}
