// conduct-preamble.test.js — every SKILL.md begins with the verbatim
// Conduct preamble. Drift between the canonical preamble and what's in
// any SKILL.md fails the test loudly.
//
// The canonical preamble is sourced from references/principles.md, which
// is the single source of truth.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = resolve(__dirname, "..");

const SKILLS_DIR = join(PLUGIN_ROOT, "skills");
const PRINCIPLES_PATH = join(PLUGIN_ROOT, "references/principles.md");

// Extract canonical Conduct preamble from principles.md — between the
// "## Conduct" heading and the next "---" or "##".
//
// CRLF/LF normalization: every read here strips \r\n → \n so regex anchors
// and `raw.includes(canonical)` checks work the same on Windows-checked-in
// SKILL.md files (CRLF) as on Unix (LF). Without this, every Windows-
// authored SKILL.md fails the frontmatter `/^---\n/` regex + the verbatim-
// preamble `includes` check.
async function readNormalized(path) {
  const raw = await readFile(path, "utf8");
  return raw.replace(/\r\n/g, "\n");
}

async function loadCanonicalConduct() {
  const raw = await readNormalized(PRINCIPLES_PATH);
  const m = raw.match(/##\s+Conduct\n\n([\s\S]+?)\n---\n/);
  assert.ok(m, "principles.md must contain a '## Conduct' section terminated by '---'");
  return m[1].trim();
}

async function listSkills() {
  const entries = await readdir(SKILLS_DIR, { withFileTypes: true });
  return entries.filter((e) => e.isDirectory()).map((e) => e.name);
}

// 2026-06-11 rebuild Phase 4: the full Conduct prose lives ONCE at
// principles.md `## Conduct`; every SKILL.md cites it by reference instead
// of duplicating ~290 words ×11 (the v0.13.3 consolidation finished). This
// test enforces: (a) principles.md still carries the canonical Conduct
// section, (b) every SKILL.md has a `## Conduct` section that cites
// principles.md, (c) NO SKILL.md carries the full duplicate anymore.
test("every SKILL.md cites the canonical Conduct (no verbatim duplicates)", async () => {
  const canonical = await loadCanonicalConduct();
  assert.ok(canonical.includes("diligent partner"), "principles.md Conduct must be the canonical prose");
  const skills = await listSkills();
  assert.ok(skills.length >= 9, `expected at least 9 skills, found ${skills.length}`);
  const failures = [];
  for (const skill of skills) {
    const skillPath = join(SKILLS_DIR, skill, "SKILL.md");
    let raw;
    try {
      raw = await readNormalized(skillPath);
    } catch (err) {
      failures.push(`${skill}: cannot read SKILL.md — ${err.message}`);
      continue;
    }
    if (!/## Conduct\n/.test(raw)) {
      failures.push(`${skill}: SKILL.md has no '## Conduct' section`);
      continue;
    }
    if (!raw.includes("references/principles.md")) {
      failures.push(`${skill}: Conduct section does not cite references/principles.md`);
    }
    if (raw.includes("You are a diligent partner")) {
      failures.push(`${skill}: still carries the full Conduct duplicate — cite, don't copy`);
    }
  }
  if (failures.length > 0) {
    assert.fail(
      `Conduct citation drift in ${failures.length} skill(s):\n  ${failures.join("\n  ")}`,
    );
  }
});

test("every SKILL.md frontmatter has required fields", async () => {
  const skills = await listSkills();
  const failures = [];
  for (const skill of skills) {
    const skillPath = join(SKILLS_DIR, skill, "SKILL.md");
    const raw = await readNormalized(skillPath);
    const fm = raw.match(/^---\n([\s\S]+?)\n---/);
    if (!fm) {
      failures.push(`${skill}: missing frontmatter`);
      continue;
    }
    const body = fm[1];
    for (const required of ["name:", "description:", "version:", "schema_version:"]) {
      if (!body.includes(required)) {
        failures.push(`${skill}: frontmatter missing ${required}`);
      }
    }
    // Name must equal directory.
    const nameLine = body.match(/^name:\s*(\S+)/m);
    if (!nameLine || nameLine[1] !== skill) {
      failures.push(`${skill}: frontmatter name "${nameLine && nameLine[1]}" must equal directory name "${skill}"`);
    }
  }
  if (failures.length > 0) {
    assert.fail(`SKILL.md frontmatter issues:\n  ${failures.join("\n  ")}`);
  }
});

// 0.28.0: the four-line reminder block every skill, agent and artifact used to
// carry is retired. It said nothing about how the pipeline works, and each copy
// asked for more copies. This test keeps it out of every file Claude reads as
// an instruction. (Older briefs that still hold it are accepted: see
// test/task-spec-write-section.test.cjs.)
const RETIRED_BLOCK = new RegExp(
  [
    "limits[- ]awareness",
    "positive[- ]mindset",
    "quality[- ]ownership",
    "propagation[- _](?:requirement|block|footer|pattern)",
    "read this before doing anything",
    "about your (?:limits|mindset)",
    "same (?:four|4) instructions",
  ].join("|"),
  "i",
);
const INSTRUCTION_DIRS = ["agents", "commands", "docs", "references", "skills"];
const INSTRUCTION_DOCS = ["CLAUDE.md", "README.md", "SECURITY.md", "TRUST.md"];

test("no instruction file carries or demands the retired reminder block", async () => {
  const files = [...INSTRUCTION_DOCS];
  for (const dir of INSTRUCTION_DIRS) {
    const entries = await readdir(join(PLUGIN_ROOT, dir), { recursive: true });
    files.push(...entries.map((e) => join(dir, e)).filter((f) => /\.(?:md|ya?ml)$/.test(f)));
  }
  assert.ok(files.length > 40, `expected the sweep to cover the plugin, saw only ${files.length} files`);
  const failures = [];
  for (const file of files) {
    const lines = (await readNormalized(join(PLUGIN_ROOT, file))).split("\n");
    lines.forEach((line, i) => {
      if (RETIRED_BLOCK.test(line)) failures.push(`${file}:${i + 1}: ${line.trim().slice(0, 100)}`);
    });
  }
  assert.deepEqual(failures, [], `retired reminder block found:\n  ${failures.join("\n  ")}`);
});

test("expected skills present: elicit, research, triage, architect, build, review, verify, context, heal", async () => {
  const skills = new Set(await listSkills());
  for (const expected of [
    "elicit",
    "research",
    "triage",
    "architect",
    "build",
    "review",
    "verify",
    "context",
    "heal",
  ]) {
    assert.ok(skills.has(expected), `missing skill: ${expected}`);
  }
});
