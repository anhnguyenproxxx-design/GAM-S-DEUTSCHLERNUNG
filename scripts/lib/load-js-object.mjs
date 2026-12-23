// Loads a `const NAME = {...};` JS file exactly the way a browser would
// (same engine, same semantics) and returns the evaluated object as plain
// JSON-safe data. This is deliberately NOT a hand-written parser: the four
// source files we migrate (conv.js, exam.js, grammar.js) were written over
// many build sessions and mix JSON-style and bare-JS-object-literal style
// freely (quoted vs unquoted keys, single vs double quotes). Evaluating them
// for real is the only way to guarantee zero silent data loss.
//
// Safety: these files are Claude's own generated content (not user-supplied,
// not fetched from the network), so running them in a VM context is safe
// here. No network/fs access is exposed to the evaluated code.
import vm from "node:vm";
import fs from "node:fs";

export function loadJsObject(filePath, globalName) {
  const src = fs.readFileSync(filePath, "utf8");
  const sandbox = {};
  vm.createContext(sandbox);
  // `const`/`let` declared at the top level of a vm script do NOT become
  // properties of the context object (only `var` does) — wrap in an IIFE and
  // return the binding by name instead of relying on it leaking as a global.
  const wrapped = `(function(){ ${src}\nreturn ${globalName}; })()`;
  const value = vm.runInContext(wrapped, sandbox, { filename: filePath });
  if (value === undefined) {
    throw new Error(`${filePath}: \`${globalName}\` was not defined after evaluation`);
  }
  // Round-trip through JSON to guarantee the result is plain, JSON-safe data
  // (no functions, no undefined, no cycles) before we ever write it out.
  return JSON.parse(JSON.stringify(value));
}
