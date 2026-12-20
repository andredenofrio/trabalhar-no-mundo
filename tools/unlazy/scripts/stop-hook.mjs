#!/usr/bin/env node
// Claude Code Stop hook for one unlazy pipeline. Zero dependencies. Node 16+.

import { closeSync, fstatSync, openSync, readFileSync, readSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import {
  UNLAZY_DIR, gateState, hookStatePath, parseGates, qualify, readStableRegularFile,
  resolveTarget, sha256, validateScopeId, withFileLock, writeAtomic,
} from "./lib/gates.mjs";
import { dispatchStatus } from "./lib/dispatch.mjs";

const MAX_BLOCKS = 6;
const MAX_GATE_LEDGER_BYTES = 8 * 1024 * 1024;
const MAX_HOOK_STATE_BYTES = 1024 * 1024;
const MAX_TRANSCRIPT_TAIL_BYTES = 2 * 1024 * 1024;

// Local change (projeto Trabalho no mundo): waiting on the user is not a lazy
// stop. While a reply that ended a turn asked the user a question, and the user
// has not spoken since, the turn may end; the hook loops only while the agent
// waits on its own work (subagents, other sessions). A message from another
// session, a task notification or hook feedback (all isMeta) is not an answer.
// A question in the middle of a working turn (followed by a tool result) does
// not count. The question must sit in the reply body, not in the Notas section,
// in code or inside a link.
function readTail(path) {
  const fd = openSync(path, "r");
  try {
    const size = fstatSync(fd).size;
    const start = Math.max(0, size - MAX_TRANSCRIPT_TAIL_BYTES);
    const buf = Buffer.alloc(size - start);
    readSync(fd, buf, 0, buf.length, start);
    return buf.toString("utf8");
  } finally { closeSync(fd); }
}

const blockTexts = (content) => typeof content === "string" ? [content]
  : Array.isArray(content) ? content.filter((b) => b && b.type === "text" && typeof b.text === "string").map((b) => b.text) : [];

function waitingOnUser(payload) {
  if (typeof payload.last_assistant_message === "string" && asksUser(payload.last_assistant_message)) return true;
  const path = payload.transcript_path;
  if (typeof path !== "string" || !path) return false;
  let lines;
  try { lines = readTail(path).split("\n"); } catch { return false; }
  let next = "end";
  for (let i = lines.length - 1; i >= 0; i--) {
    let entry;
    try { entry = JSON.parse(lines[i]); } catch { continue; }
    if (!entry || entry.isSidechain === true) continue;
    const content = entry.message && entry.message.content;
    if (entry.type === "user") {
      const onlyToolResults = Array.isArray(content) && content.length > 0 &&
        content.every((b) => b && b.type === "tool_result");
      if (onlyToolResults) { next = "tool_result"; continue; }
      // Only a human message answers: a task notification or a peer message carries
      // an origin of another kind (or isMeta). Entries without origin count as human.
      const origin = entry.origin && typeof entry.origin === "object" ? entry.origin.kind : entry.origin;
      if (entry.isMeta === true || (origin && origin !== "human")) { next = "meta"; continue; }
      return false; // the user spoke after any earlier question
    }
    if (entry.type !== "assistant") continue;
    const texts = blockTexts(content);
    if (texts.length && next !== "tool_result" && asksUser(texts.join("\n"))) return true;
  }
  return false;
}

function asksUser(reply) {
  const body = String(reply)
    .split(/^\s*\*\*(?:Notas|Notes)\*\*\s*$/m)[0]
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/https?:\/\/\S+/g, " ");
  return body.includes("?");
}
const safeHostText = (value, max = 500) => String(value)
  .replace(/[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/g, " ")
  .replace(/\s+/g, " ")
  .trim()
  .slice(0, max);

function normalizeHookState(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || value.schema !== 1 ||
      !value.sessions || typeof value.sessions !== "object" || Array.isArray(value.sessions)) {
    return { schema: 1, sessions: {} };
  }
  const sessions = {};
  for (const [key, current] of Object.entries(value.sessions)) {
    if (!/^[a-f0-9]{24}$/.test(key) || !current || typeof current !== "object" || Array.isArray(current) ||
        !/^[a-f0-9]{24}$/.test(String(current.hash || "")) ||
        !Number.isInteger(current.blocks) || current.blocks < 0 ||
        typeof current.updatedAt !== "string" || Number.isNaN(Date.parse(current.updatedAt))) continue;
    sessions[key] = current;
  }
  return { schema: 1, sessions };
}

function readHookState(path, root) {
  let text;
  try {
    text = readStableRegularFile(path, {
      root, maxBytes: MAX_HOOK_STATE_BYTES, label: "hook state",
    });
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return { missing: true, state: { schema: 1, sessions: {} } };
    }
    throw error;
  }
  try { return { missing: false, state: normalizeHookState(JSON.parse(text)) }; }
  catch { return { missing: false, state: { schema: 1, sessions: {} } }; }
}

const args = process.argv.slice(2);
const scopeIndex = args.indexOf("--scope");
const scopeArg = scopeIndex === -1 ? null : args[scopeIndex + 1];

const allow = (message) => {
  if (message) console.log(JSON.stringify({ systemMessage: message }));
  process.exit(0);
};

if (scopeIndex !== -1 && (!scopeArg || validateScopeId(scopeArg))) {
  allow("unlazy: installed hook has an invalid --scope value; not blocking.");
}

let payload = {};
try { payload = JSON.parse(readFileSync(0, "utf8") || "{}"); }
catch { allow(null); }

const root = resolve(typeof payload.cwd === "string" && payload.cwd ? payload.cwd : process.cwd());
const sessionId = payload.session_id || payload.sessionId || "anonymous";
const target = resolveTarget({ root, scope: scopeArg, sessionId });

if (target.ambiguous) {
  allow("unlazy: " + target.ambiguous.length + " pipelines under " + UNLAZY_DIR +
    "/ (" + target.ambiguous.join(", ") + ") and none bound to this session; not blocking.");
}
if (target.error && !target.ambiguous) allow("unlazy: " + safeHostText(target.error) + "; not blocking.");

const discoveryErrors = target.discoveryErrors || [];
// An invalid named scope cannot safely hold its own hook-state file. Keep its
// bounded loop-guard state at the real repository root and include the target
// identity in the session key so it cannot collide with another scope.
const statePath = hookStatePath(root, discoveryErrors.length ? null : target.scope);
const sessionKey = sha256(String(sessionId) + "\0" + String(target.scope || "unscoped")).slice(0, 24);

async function clearSessionState() {
  try { if (readHookState(statePath, root).missing) return; }
  catch { return; }
  try {
    await withFileLock(root, statePath, () => {
      const loaded = readHookState(statePath, root);
      if (loaded.missing) return;
      const state = loaded.state;
      delete state.sessions[sessionKey];
      if (!Object.keys(state.sessions).length) {
        try { unlinkSync(statePath); } catch { /* already absent */ }
      } else writeAtomic(statePath, JSON.stringify(state, null, 2) + "\n", { root });
    }, { timeoutMs: 10000 });
  } catch {
    // State cleanup must never trap a session after the gates are complete.
  }
}

// Do not even open dispatch state through a scope path already proven unsafe.
const dispatch = discoveryErrors.length
  ? { blocking: [], abandoned: [], resolved: [] }
  : dispatchStatus(root, target.scope);

if (!target.files.length && !discoveryErrors.length && !dispatch.blocking.length && !dispatch.abandoned.length) {
  await clearSessionState();
  allow(null);
}

const unmet = [...dispatch.blocking];
const invalid = discoveryErrors.map((error) => "discovery:PARSE " + safeHostText(error));
const handoffs = [...dispatch.abandoned];
const handoffMessage = () => {
  if (!handoffs.length) return "";
  const shown = handoffs.slice(0, 5).join(", ") +
    (handoffs.length > 5 ? ", +" + (handoffs.length - 5) + " more" : "");
  return " HANDOFF REQUIRED: " + handoffs.length + " abandoned item(s): " + safeHostText(shown) + ".";
};
// The loop guard compares resolved gate state between stops, not raw bytes.
// Byte comparison counted any edit as progress: a comment, a reflowed line, or
// the checker rewriting an evidence line with a fresh PATH hash. That rearmed
// the guard indefinitely, so the six-block release could only ever fire for an
// agent doing literally nothing, which is the one case least in need of it.
// Dispatch issue strings encode only canonical state and counts, not raw JSON
// bytes or timestamps, so metadata-only edits do not reset the same guard.
const resolved = [...dispatch.resolved];
if (discoveryErrors.length) resolved.push("discovery:PARSE=invalid");
for (const file of [...target.files].sort()) {
  let text;
  try {
    text = readStableRegularFile(file, {
      root, maxBytes: MAX_GATE_LEDGER_BYTES, label: "gate ledger",
    });
  }
  catch (error) {
    invalid.push(qualify(file, "PARSE") + " unreadable: " + safeHostText(error.message));
    resolved.push(qualify(file, "PARSE") + "=unreadable");
    continue;
  }
  const doc = parseGates(text);
  if (doc.errors.length) {
    invalid.push(qualify(file, "PARSE") + " " + doc.errors.slice(0, 2).map((error) => safeHostText(error)).join("; "));
    // Record only that the ledger is invalid. Diagnostic text carries line
    // numbers, which shift on an unrelated edit and would restore byte coupling.
    resolved.push(qualify(file, "PARSE") + "=invalid");
    continue;
  }
  for (const gate of doc.gates) {
    const state = gateState(gate, doc.abandoned);
    resolved.push(qualify(file, gate.id) + "=" + state);
    if (state === "abandoned") handoffs.push(qualify(file, gate.id));
    else if (state !== "met") unmet.push(qualify(file, gate.id));
  }
}

if (!unmet.length && !invalid.length) {
  await clearSessionState();
  if (!handoffs.length) allow(null);
  const where = target.scope ? " [scope " + target.scope + "]" : "";
  allow("unlazy" + where + ":" + handoffMessage());
}

if (waitingOnUser(payload)) {
  await clearSessionState();
  allow(null);
}

const progressHash = sha256(resolved.sort().join("\0")).slice(0, 24);
let sessionState;
try {
  sessionState = await withFileLock(root, statePath, () => {
    const state = readHookState(statePath, root).state;
    let current = state.sessions[sessionKey];
    if (!current || current.hash !== progressHash) current = { hash: progressHash, blocks: 0 };
    current.blocks += 1;
    current.updatedAt = new Date().toISOString();
    state.sessions[sessionKey] = current;
    // Bound abandoned session debris without mixing counters between sessions.
    const entries = Object.entries(state.sessions).sort((a, b) => String(b[1].updatedAt).localeCompare(String(a[1].updatedAt)));
    state.sessions = Object.fromEntries(entries.slice(0, 64));
    writeAtomic(statePath, JSON.stringify(state, null, 2) + "\n", { root });
    return current;
  }, { timeoutMs: 10000 });
} catch (error) {
  if (discoveryErrors.length) {
    console.log(JSON.stringify({
      decision: "block",
      reason: "unlazy: invalid named scope input must be repaired before Stop: " +
        safeHostText(discoveryErrors[0]),
    }));
    process.exit(0);
  }
  allow("unlazy: could not update the serialized hook state (" + safeHostText(error.message) + "); not blocking to avoid a trap.");
}

const where = target.scope ? " [scope " + target.scope + "]" : "";
const outstanding = [...invalid, ...unmet].map((item) => safeHostText(item));
if (sessionState.blocks > MAX_BLOCKS) {
  allow("unlazy: releasing after " + MAX_BLOCKS + " blocks without gate progress" + where +
    "; " + outstanding.length + " item(s) remain (" + outstanding.slice(0, 4).join(", ") + ")." +
    handoffMessage());
}

const list = outstanding.slice(0, 5).join(", ") + (outstanding.length > 5 ? ", +" + (outstanding.length - 5) + " more" : "");
console.log(JSON.stringify({
  decision: "block",
  reason: "unlazy" + where + ": " + outstanding.length + " gate/ledger/dispatch item(s) need work: " + list +
    ". Run gate-check.mjs --status to inspect without execution. To run inherited CHECK lines, inspect them and use --approve. " +
    "Use ABANDON: <id> <non-blank reason> only when a gate is genuinely impossible. " +
    "If the next step depends on the user, end the reply with the question to them; a reply that asks the user is not blocked." +
    handoffMessage(),
}));
process.exit(0);
