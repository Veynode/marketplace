/** Whether the list is as Veynode reads it: `bun check.ts`. The same rules are in Veynode, which leaves out what breaks them. */
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";

const MOST = 150_000;
const root = join(import.meta.dir, "public/v1");
const text = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";
const https = (value: unknown): boolean => typeof value === "string" && /^https:\/\//.test(value) && URL.canParse(value);
const file = (value: unknown): boolean => {
  const path = join(root, String(value));
  return /^(icons|pictures)\/[\w-]+\.(svg|png|webp)$/.test(String(value)) && existsSync(path) && statSync(path).size <= MOST;
};

type Rule = { is: (value: unknown) => boolean; optional?: true };
const rules: Record<string, Rule> = {
  id: { is: (value) => /^[a-z][a-z0-9-]*$/.test(String(value)) },
  name: { is: (value) => text(value) && String(value).length <= 40 },
  by: { is: text },
  what: { is: text },
  website: { is: https },
  license: { is: text, optional: true },
  needs: { is: text, optional: true },
  icon: { is: file, optional: true },
  picture: { is: file, optional: true },
  npm: { is: (value) => /^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/.test(String(value)), optional: true },
  args: { is: (value) => Array.isArray(value) && value.every((one) => /^[\w@./:=-]+$/.test(one)), optional: true },
  url: { is: https, optional: true },
};

const SYSTEMS = ["mac", "linux", "windows"];

const { apps, systems = {}, when = {} } = (await Bun.file(join(root, "apps.json")).json()) as {
  apps: Record<string, unknown>[];
  systems?: Record<string, unknown>;
  when?: Record<string, unknown>;
};
const wrong: string[] = [];
for (const app of apps) {
  const at = String(app.id ?? app.name);
  for (const [name, { is, optional }] of Object.entries(rules))
    if (app[name] === undefined ? !optional : !is(app[name])) wrong.push(`${at}: ${name} is not as it should be`);
  for (const name of Object.keys(app)) if (!Object.hasOwn(rules, name)) wrong.push(`${at}: ${name} is not a field`);
  if ((app.npm === undefined) === (app.url === undefined)) wrong.push(`${at}: it has either npm or url`);
  if (app.args !== undefined && app.npm === undefined) wrong.push(`${at}: args are only for npm`);
}
for (const name of ["id", "name", "npm", "url"]) {
  const all = apps.flatMap((app) => (app[name] === undefined ? [] : [String(app[name]).toLowerCase()]));
  for (const one of new Set(all.filter((value, i) => all.indexOf(value) !== i))) wrong.push(`${name} ${one} is there twice`);
}
for (const [id, on] of Object.entries(systems)) {
  if (!apps.some((app) => app.id === id)) wrong.push(`systems: there is no App ${id}`);
  if (!Array.isArray(on) || on.length === 0 || !on.every((one) => SYSTEMS.includes(one)))
    wrong.push(`systems: ${id} has one or more of ${SYSTEMS.join(", ")}`);
}
for (const [id, fit] of Object.entries(when)) {
  if (!apps.some((app) => app.id === id)) wrong.push(`when: there is no App ${id}`);
  if (!text(fit) || String(fit).length > 200) wrong.push(`when: ${id} has up to 200 characters`);
}
console.log(wrong.length > 0 ? wrong.join("\n") : `${apps.length} Apps, all well`);
process.exit(wrong.length > 0 ? 1 : 0);
