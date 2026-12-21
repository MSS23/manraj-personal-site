// Claude Code PreToolUse hook: blocks force pushes, hook bypasses, secret files, deletes and writes outside
// the repo, pipe-to-shell and disk/power commands. Reads the hook JSON on stdin. Exit 2 = deny, exit 0 = allow.
// It stops mistakes, not an adversary: a script file or an obfuscated command can still do any of these.
import { readFileSync, realpathSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = real(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."));
const WRITABLE = [ROOT, real(path.join(os.homedir(), ".t3", "grokbot-briefs")), real(os.tmpdir())];

const ENV_TEMPLATE = /^\.env\.(example|sample|template|schema|defaults)$/;
const SECRET = /^(\.env(\..*)?|.*\.pem|.*\.key|id_rsa.*|id_ed25519.*|credentials\.json|\.npmrc|\.netrc|secrets\..*)$/;
const DOT_SECRETS = [".env", ".env.local", ".npmrc", ".netrc"];

const SHELLS = new Set(["sh", "bash", "zsh", "dash", "ksh", "cmd", "powershell", "pwsh"]);
const EVALUATORS = new Set(["eval", "trap", "iex", "invoke-expression"]);
const DOWNLOADERS = new Set(["curl", "wget", "iwr", "irm", "invoke-webrequest", "invoke-restmethod"]);
const DELETERS = new Set(["rm", "remove-item", "ri", "rmdir", "rd", "del", "erase"]);
const GO_BACK = new Set(["popd", "pop-location"]);
const CHANGE_DIR = new Set(["cd", "chdir", "pushd", "set-location", "sl", "push-location", ...GO_BACK]);
const LOOPS = new Set(["for", "while", "until", "do", "foreach", "foreach-object", "%", "function", "trap"]);
const SYSTEM = new Set(["format", "diskpart", "shutdown"]);
const INTERPRETERS = new Set(["node", "python", "python3", "py", "perl", "ruby"]);
// These run the command that follows them, sometimes after options of their own.
const WRAPPERS = new Set([
  "sudo", "env", "command", "exec", "builtin", "nohup", "coproc", "time", "timeout", "nice", "xargs", "find", "start",
  "foreach-object", "%", "for", "if", "then", "else", "elif", "while", "until", "do", "!",
]);
const KNOWN = new Set([
  "git", ...SHELLS, ...EVALUATORS, ...DOWNLOADERS, ...DELETERS, ...CHANGE_DIR, ...SYSTEM, ...INTERPRETERS,
]);
const INLINE_DOWNLOAD =
  /\b(?:sh|bash|zsh|dash|ksh|iex|invoke-expression|eval|source)\b[^|;&\n]*(?:\(|`)\s*(?:(?:curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b|new-object\b[^\n]*download)/i;

class Denied extends Error {}
const deny = (reason) => {
  throw new Denied(reason);
};

// ---------- paths ----------

/** Resolve links on the part of the path that exists, so a junction inside the repo cannot lead out of it. */
function real(p) {
  try {
    return realpathSync.native(p);
  } catch {
    const parent = path.dirname(p);
    return parent === p ? p : path.join(real(parent), path.basename(p));
  }
}

function inside(dir, p) {
  const rel = path.relative(dir, p);
  return rel !== ".." && !rel.startsWith(".." + path.sep) && !path.isAbsolute(rel);
}

/** Absolute path for a shell word, or null when it depends on something only the shell knows. */
function resolveWord(word, dir) {
  const home = os.homedir();
  let p = word
    .replaceAll("\\", "/")
    .replace(/^(?:~|\$HOME|\$\{HOME\}|\$USERPROFILE|\$env:USERPROFILE|%USERPROFILE%)(?=$|\/)/i, () => home)
    .replace(/^(?:\$PWD|\$\{PWD\})(?=$|\/)/, () => dir ?? "$PWD");
  if (process.platform === "win32") p = p.replace(/^\/([a-z])(?=$|\/)/i, "$1:/").replace(/^([a-z]:)$/i, "$1/");
  else if (/^[a-z]:/i.test(p)) return null; // a Windows drive means nothing here
  if (/[$%`{}]|^~/.test(p)) return null;
  if (!path.isAbsolute(p) && !dir) return null;
  return real(path.resolve(dir ?? ROOT, p));
}

function isSecret(p) {
  // Windows ignores trailing dots and spaces, and "::$DATA" names the same file.
  const name = p.trim().split(/[\\/]/).pop().toLowerCase().replace(/::?\$data$/, "").replace(/[. ]+$/, "");
  if (ENV_TEMPLATE.test(name)) return false;
  if (SECRET.test(name)) return true;
  if (!name.startsWith(".") || !/[*?[]/.test(name)) return false;
  const glob = name.replace(/[.+^${}()|\\[\]]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
  return DOT_SECRETS.some((s) => new RegExp(`^${glob}$`).test(s));
}

const denySecrets = (words) => {
  for (const word of words) if (isSecret(word)) deny(`access to a secret file (${word})`);
};
/** Quoted names inside a longer text, such as the script in `node -e "..."`. */
const quotedParts = (text) => [...text.matchAll(/(["'`])(.*?)\1/g)].map((m) => m[2]);
/** A word, plus the path in `HEAD:.env`, `--env-file=.env` or `-d @.env`. */
const wordParts = (word) => [word, ...(/\s/.test(word) ? [] : word.split(/[=:@,]/)), ...quotedParts(word)];

// ---------- shell parsing ----------

/**
 * Split a command into segments { words, redirects, heredocs, nested, op }. `op` is the operator that ends the
 * segment. `nested` holds the parsed segments of each command substitution in it; the word keeps a "$()" marker.
 * `ps` picks PowerShell quoting (backtick escapes, backslash is plain) over Bash quoting.
 */
function parse(src, ps) {
  return parser(src, ps).commands(false);
}

/** Substitutions in text that is otherwise literal, such as an unquoted heredoc body. */
function substitutionsIn(text) {
  const nested = [];
  parser(text, false).expand(undefined, () => {}, nested);
  return nested;
}

function parser(src, ps) {
  let i = 0;

  /** Read text up to `close`, or to the end without one, the way double quotes do. */
  function expand(close, add, nested) {
    while (i < src.length && !(close && src.startsWith(close, i))) {
      const next = src[i + 1] ?? "";
      if (ps ? src[i] === "`" : src[i] === "\\" && /["\\$`]/.test(next)) {
        add(next);
        i += 2;
      } else if (!substitution(add, nested)) {
        add(src[i++]);
      }
    }
    i += close?.length ?? 0;
  }

  /** Read `$(...)` or a Bash backtick pair at the cursor, if there is one. */
  function substitution(add, nested) {
    if (src.startsWith("$(", i)) {
      i += 2;
      nested.push(commands(true));
    } else if (!ps && src[i] === "`") {
      const [all, body] = /^`((?:\\[\s\S]|[^`\\])*)`?/.exec(src.slice(i));
      i += all.length;
      nested.push(parse(body.replace(/\\([\\`$])/g, "$1"), false));
    } else {
      return false;
    }
    add("$()");
    return true;
  }

  /** Read commands to the end of the text or, when `inner`, to the ")" that closes the substitution. */
  function commands(inner) {
    const segments = [];
    const pending = []; // heredocs whose body starts after the next newline
    const newSegment = () => ({ words: [], redirects: [], heredocs: [], nested: [], op: "" });
    let seg = newSegment();
    let word = null;
    let redirect = false;
    let depth = 0;

    const add = (s) => {
      word = (word ?? "") + s;
    };
    function endWord() {
      if (word === null) return;
      (redirect ? seg.redirects : seg.words).push(word);
      word = null;
      redirect = false;
    }
    function endSegment(op) {
      endWord();
      seg.op = op;
      segments.push(seg);
      seg = newSegment();
    }
    /** Take the text up to `close`, then skip past it. */
    function literal(from, close) {
      const end = src.indexOf(close, from);
      const stop = end === -1 ? src.length : end;
      add(src.slice(from, stop));
      i = stop + close.length;
    }
    function heredocBodies() {
      for (const doc of pending.splice(0)) {
        const lines = src.slice(i).split("\n");
        const end = lines.findIndex((line) => line.trim() === doc.tag);
        if (end === -1) continue; // not a heredoc after all (`1<<3`), so the lines are commands
        const body = lines.slice(0, end).join("\n");
        doc.seg.heredocs.push({ body, literal: doc.literal });
        i += lines.slice(0, end + 1).join("\n").length + 1;
      }
    }

    while (i < src.length) {
      const c = src[i];
      const next = src[i + 1] ?? "";
      const rest = src.slice(i, i + 80);
      let m;
      if (inner && c === ")" && depth === 0) {
        i++;
        break;
      }
      if ((m = (ps ? /^`\r?\n/ : /^\\\r?\n/).exec(rest))) {
        i += m[0].length; // line continuation
      } else if (ps && (m = /^@(['"])[ \t]*\r?(?=\n)/.exec(rest))) {
        // Here-string. Start on the newline, because the closing mark of an empty one needs it.
        if (m[1] === "'") {
          literal(i + m[0].length, "\n'@");
        } else {
          add("");
          i += m[0].length;
          expand('\n"@', add, seg.nested);
        }
      } else if (ps && rest.startsWith("<#")) {
        const end = src.indexOf("#>", i);
        i = end === -1 ? src.length : end + 2;
      } else if (ps && (m = /^\$\{[^}]*\}/.exec(rest))) {
        add(m[0]);
        i += m[0].length;
      } else if (ps && c === "`") {
        add(next);
        i += 2;
      } else if (!ps && c === "$" && /['"]/.test(next)) {
        i++; // $'...' and $"..." are quotes
      } else if (c === "'") {
        literal(i + 1, "'");
      } else if (c === '"') {
        add("");
        i++;
        expand('"', add, seg.nested);
      } else if (!ps && c === "\\" && /[\s"'\\$`&|;()<>#]/.test(next)) {
        add(next); // any other backslash stays, so Windows paths survive
        i += 2;
      } else if (ps ? c === "(" : /[<>]/.test(c) && next === "(") {
        i += ps ? 1 : 2; // in PowerShell every "(...)" is an expression inside its command
        seg.nested.push(commands(true));
        add("$()");
      } else if (substitution(add, seg.nested)) {
        // the cursor is already past it
      } else if (c === "#" && word === null) {
        while (i < src.length && src[i] !== "\n") i++;
      } else if (!ps && (m = /^<<-?[ \t]*(\\|["']?)([\w.-]+)["']?/.exec(rest))) {
        endWord();
        pending.push({ seg, tag: m[2], literal: m[1] !== "" });
        i += m[0].length;
      } else if ((m = /^(?:<<<|&>>?|>\||[<>]{1,2}(?:&[\d-]*)?)/.exec(rest))) {
        if (/^\d$/.test(word ?? "")) word = null; // the 2 in 2>
        endWord();
        redirect = !/&[\d-]+$/.test(m[0]);
        i += m[0].length;
      } else if (c === "\n") {
        i++;
        if (word !== null || seg.words.length) endSegment(";"); // a line may end in "|" and go on
        heredocBodies();
      } else if ((m = /^(?:&&|\|\||\|&|[;|&()])/.exec(rest))) {
        if (c === "(") depth++;
        if (c === ")") depth--;
        endSegment(m[0]);
        i += m[0].length;
      } else if (/[{}]/.test(c) && (ps || (word === null && /^.(?:[\s;)&|]|$)/.test(rest)))) {
        endSegment(c);
        i++;
      } else if (/\s/.test(c)) {
        endWord();
        i++;
      } else {
        add(c);
        i++;
      }
    }
    endSegment("");
    return segments;
  }

  return { commands, expand };
}

const commandName = (word) => word.split(/[\\/]/).pop().toLowerCase().replace(/\.(exe|com|cmd|bat)$/, "");

/**
 * The command a segment really runs, past `X=1`, `$x =`, `sudo`, `xargs` and the like. `wrapped` means a word such
 * as `!` or `if` may change what its exit status says; `moved` means a wrapper runs it in another folder.
 */
function commandOf(segmentWords, ps) {
  let words = segmentWords;
  if (ps && /^\$/.test(words[0] ?? "")) {
    words = /^\+?=$/.test(words[1] ?? "") ? words.slice(2) : [words[0].replace(/^\$[\w:.]+\+?=/, ""), ...words.slice(1)];
    if (words[0] === "") words = words.slice(1);
  }
  let i = 0;
  while (i < words.length && /^\w+=/.test(words[i])) i++;
  const first = i;
  if (i < words.length && WRAPPERS.has(commandName(words[i]))) {
    const found = words.findIndex((w, n) => n > i && KNOWN.has(commandName(w)));
    if (found !== -1) i = found;
  }
  const moved = words.slice(first, i).some((w) => /^(-C.*|--chdir(=.*)?|-execdir|\/d)$/.test(w));
  return { name: commandName(words[i] ?? ""), args: words.slice(i + 1), wrapped: i > first, moved };
}

// ---------- command rules ----------

function checkGit(args) {
  let i = 0;
  while (i < args.length && args[i].startsWith("-")) {
    if (args[i] === "-c" && /^core\.hookspath=/i.test(args[i + 1] ?? "")) deny("git -c core.hooksPath skips the hooks");
    i += /^(-C|-c|--git-dir|--work-tree|--namespace)$/.test(args[i]) ? 2 : 1;
  }
  const sub = args[i];
  const rest = args.slice(i + 1);
  const end = rest.indexOf("--");
  const options = end === -1 ? rest : rest.slice(0, end);
  // git accepts any unambiguous prefix of a long option, so these match the prefixes too.
  if (options.some((a) => /^--no-veri/.test(a))) deny(`git ${sub} --no-verify skips the hooks`);
  if (sub === "commit" && options.some((a) => /^-[^-mFCcStu]*n/.test(a))) deny("git commit -n skips the hooks");
  if (sub === "push") {
    if (options.some((a) => /^--for/.test(a) || /^-[^-o]*f/.test(a))) deny("git push --force rewrites remote history");
    if (rest.some((a) => /^\+./.test(a))) deny("git push +<ref> is a force push");
  }
  if (sub === "reset" && options.some((a) => /^--h(a(rd?)?)?$/.test(a))) deny("git reset --hard discards work");
}

function checkDelete(name, args, dirs) {
  const isSwitch = (a) => a.startsWith("-") || (name !== "rm" && /^\/{1,2}[a-z]$/i.test(a));
  const isRecursive = (a) =>
    /^(--r.*|-r[a-z]*(:.*)?|-(?=[a-z]*r)[rfivd]+)$/i.test(a) || (name !== "rm" && /^\/{1,2}s$/i.test(a));
  if (!args.some(isRecursive)) return;
  const targets = args.filter((a) => !isSwitch(a)).flatMap((a) => a.split(",")).filter(Boolean);
  if (!targets.length) deny("recursive delete with no visible target");
  const hint = dirs.size > 1 ? "; an earlier cd may not have run, so join it with && or use a full path" : "";
  for (const target of targets) {
    for (const dir of dirs) {
      const p = resolveWord(target.replace(/(?<=[\\/])\*+$/, ""), dir); // `x/*` empties x
      if (!p) deny(`recursive delete of a path the guard cannot resolve (${target})${hint}`);
      if (!inside(ROOT, p)) deny(`recursive delete outside the repo (${target})${hint}`);
      const top = path.relative(ROOT, p).toLowerCase();
      if (top === "" || top === ".git" || /^\*+$/.test(top)) deny(`recursive delete of the repo itself (${target})${hint}`);
    }
  }
}

/** The command text handed to `bash -c`, `powershell -Command` or `cmd /c`. */
function inlineScript(args) {
  const i = args.findIndex((a) => /^(-[a-z]*c|-command|\/{1,2}[ck])$/i.test(a));
  return (i === -1 ? args.filter((a) => !a.startsWith("-")) : args.slice(i + 1)).join(" ");
}

const isPipe = (op) => op === "|" || op === "|&";

/** Every folder in the given sets. Past 32 the exact list stops helping, so it becomes "unknown" (null). */
function union(...sets) {
  const all = new Set(sets.flatMap((s) => [...s]));
  return all.size > 32 ? new Set([null]) : all;
}

/** True when a cd may run more than once, or after code written above it: in a loop, function or trap. */
function movesRepeatedly(segments, ps) {
  const isLoop = ({ words, op }, n) =>
    LOOPS.has(commandName(words[0] ?? "")) ||
    (op === "(" && words.length === 1 && /^[\w-]+$/.test(words[0]) && segments[n + 1]?.op === ")" && !segments[n + 1].words.length);
  const moves = ({ words, nested }) =>
    words.some((w) => CHANGE_DIR.has(commandName(w))) || (ps && nested.flat().some(moves));
  return segments.some(moves) && segments.some(isLoop);
}

/**
 * Check segments that start in one of the folders `start`; `piped` means their input is a download.
 * A cd can fail, be skipped, or run in a subshell, so this tracks every folder the shell may be in: `ok` if the last
 * command succeeded, `fail` if it failed. A delete must be safe from all of them.
 * Returns the folders the shell may end in, and whether a download ran.
 */
function checkSegments(segments, start, ps, piped = false) {
  let ok = movesRepeatedly(segments, ps) ? union(start, [null]) : start;
  let fail = ok;
  let prev = ";";
  let downloaded = piped; // the next command reads a download
  let fetched = false; // a download ran in this group
  const groups = [];
  const subshells = !segments.some(({ words }) => words[0] === "case"); // `a)` in a case closes no subshell
  let output = []; // literal text the earlier commands of this pipeline may print

  for (const { words, redirects, heredocs, nested, op } of segments) {
    const { name, args, wrapped, moved } = commandOf(words, ps);
    const runsText = SHELLS.has(name) || EVALUATORS.has(name);
    const here = prev === "&&" ? ok : prev === "||" ? fail : union(ok, fail);
    let commandDirs = moved ? new Set([null]) : here;
    let okNext = here;
    let failNext = here;

    /**
     * Check commands this one runs, in the order the shell runs them. `stays` means they run in this shell, so a cd
     * in them moves the ones after it, this command, and whatever follows.
     */
    const run = (inner, innerPs, stays) => {
      const result = checkSegments(inner, commandDirs, innerPs, downloaded);
      fetched ||= result.fetched;
      if (stays) {
        commandDirs = union(commandDirs, result.dirs);
        okNext = failNext = union(okNext, result.dirs);
      }
      return result.fetched;
    };

    let feedsDownload = DOWNLOADERS.has(name) || words.some((w) => /\.downloadstring/i.test(w));
    for (const inner of nested) if (run(inner, ps, ps)) feedsDownload = true;
    if (runsText && (downloaded || feedsDownload)) deny("running a download in a shell");
    if (SYSTEM.has(name)) deny(`system command ${name}`);
    if (name === "git") checkGit(args);
    if (DELETERS.has(name)) checkDelete(name, args, commandDirs);

    const isMessage = (n) => name === "git" && /^(-[a-z]*m|--message)$/.test(words[n - 1] ?? "");
    denySecrets([...words.filter((_, n) => !isMessage(n)), ...redirects].flatMap(wordParts));

    if (runsText) {
      const stays = EVALUATORS.has(name);
      const textPs = stays ? ps : /^(cmd|powershell|pwsh)$/.test(name);
      const input = isPipe(prev) ? output : [];
      const texts = [stays ? args.join(" ") : inlineScript(args), ...redirects, ...heredocs.map((d) => d.body), ...input];
      for (const text of texts) if (run(parse(text, textPs), textPs, stays)) feedsDownload = true;
    }
    for (const { body, literal } of heredocs) {
      if (!literal) for (const inner of substitutionsIn(body)) if (run(inner, false, false)) feedsDownload = true;
      if (INTERPRETERS.has(name)) denySecrets(quotedParts(body));
    }

    if (CHANGE_DIR.has(name)) {
      const target = args.find((a) => !/^-|^\/d$/i.test(a));
      const unknown = args.includes("-") || GO_BACK.has(name);
      const there = union([...commandDirs].map((dir) => (unknown ? null : resolveWord(target ?? "~", dir))));
      const certain = !wrapped && !isPipe(prev); // a cd in a pipeline moves only its own subshell
      okNext = certain ? there : union(okNext, there);
      failNext = certain ? failNext : okNext;
    }
    const closesGroup = !words.length && /^[)}]$/.test(prev); // the `&&` in `(...) &&`: keep the group's status
    if (!closesGroup) {
      ok = prev === "||" ? union(ok, okNext) : okNext;
      fail = prev === "&&" ? union(fail, failNext) : failNext;
    }
    output = [...(isPipe(prev) ? output : []), ...words, ...heredocs.map((d) => d.body)];
    fetched ||= feedsDownload;
    const readsDownload = downloaded;
    downloaded = isPipe(op) ? downloaded || feedsDownload : piped;

    if (op === "(" || op === "{") {
      groups.push({ close: op === "(" ? ")" : "}", ok, fail, piped, fetched });
      ok = fail = union(okNext, failNext);
      fetched = false;
      piped = downloaded = readsDownload;
    } else if (groups.at(-1)?.close === op) {
      const outer = groups.pop();
      const end = subshells && op === ")" ? [] : union(ok, fail);
      ok = union(outer.ok, end);
      fail = union(outer.fail, end);
      downloaded = piped || fetched;
      piped = outer.piped;
      fetched ||= outer.fetched;
    }
    prev = op;
  }
  return { dirs: union(ok, fail), fetched };
}

// ---------- entry ----------

const FIELD = {
  Bash: "command",
  PowerShell: "command",
  Read: "file_path",
  Edit: "file_path",
  Write: "file_path",
  MultiEdit: "file_path",
  NotebookEdit: "notebook_path",
};

const isText = (v) => typeof v === "string" && v !== "";
const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);

/** { tool, value, cwd } from the hook JSON; `value` is the command or file path, absent for tools with no rules. */
function readEvent(text) {
  const event = JSON.parse(text);
  if (!isObject(event)) deny("malformed event: not an object");
  const { tool_name: tool, tool_input: input, cwd = ROOT } = event;
  if (!isText(tool)) deny("malformed event: tool_name");
  if (!isObject(input)) deny("malformed event: tool_input");
  if (!isText(cwd)) deny("malformed event: cwd");
  if (!Object.hasOwn(FIELD, tool)) return { tool, cwd };
  const value = input[FIELD[tool]];
  if (!isText(value)) deny(`malformed event: ${tool} needs ${FIELD[tool]}`);
  return { tool, value, cwd };
}

function check({ tool, value, cwd }) {
  if (value === undefined) return;
  if (FIELD[tool] === "command") {
    if (INLINE_DOWNLOAD.test(value)) deny("running a download in a shell");
    const ps = tool === "PowerShell";
    checkSegments(parse(value, ps), new Set([real(cwd)]), ps);
    return;
  }
  const p = resolveWord(value, real(cwd)) ?? real(path.resolve(cwd, value));
  denySecrets([value, p]);
  if (tool !== "Read" && !WRITABLE.some((d) => inside(d, p))) deny(`${tool} outside the repo (${value})`);
}

try {
  check(readEvent(readFileSync(0, "utf8")));
} catch (error) {
  // Any other exit code lets the call through, so a crash or unreadable input denies too.
  const reason = `safety-guard: ${error instanceof Denied ? error.message : `could not check this call (${error.message})`}`;
  console.log(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
    }),
  );
  console.error(reason);
  process.exitCode = 2;
}
