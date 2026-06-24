"use client";

import { useState, useCallback, useEffect, useRef } from "react";

// ─── Password Generation Logic ───────────────────────────────────────────────

const CHAR_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
};

const WORD_LIST = [
  "alpha", "brave", "coral", "delta", "ember", "frost", "gleam", "haven",
  "ivory", "jewel", "karma", "lunar", "maple", "noble", "ocean", "pearl",
  "quest", "raven", "solar", "tiger", "ultra", "vivid", "woven", "xenon",
  "yield", "zephyr", "amber", "blaze", "charm", "drift", "eagle", "flame",
  "grape", "haste", "indie", "jazz", "knot", "lemon", "mango", "nexus",
  "oasis", "prism", "quilt", "ridge", "stone", "trail", "unity", "vault",
  "whirl", "yacht", "zinc", "aster", "brook", "cedar", "dawn", "echo",
  "forge", "glyph", "heron", "iris", "jade", "kite", "latch", "mirth",
  "nova", "olive", "plume", "reign", "spark", "thorn", "umbra", "vigor",
  "wisp", "axis", "bloom", "crest", "dune", "fable", "guild", "haven",
  "ink", "joust", "kelp", "lotus", "moose", "night", "orbit", "petal",
  "rune", "sage", "twist", "urge", "vine", "wander", "yoke", "zenith",
  "acorn", "birch", "cliff", "dome", "elk", "fjord", "grove", "hawk",
  "isle", "juniper", "keen", "lark", "moss", "niche", "onyx", "pine",
  "quartz", "reef", "swift", "tempo", "umber", "vale", "wave", "yew",
];

function getSecureRandom(max: number): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
}

function generatePassword(
  type: string,
  length: number,
  options: { uppercase: boolean; lowercase: boolean; numbers: boolean; symbols: boolean },
  wordCount: number,
  separator: string
): string {
  if (type === "passphrase") {
    const words: string[] = [];
    for (let i = 0; i < wordCount; i++) {
      const word = WORD_LIST[getSecureRandom(WORD_LIST.length)];
      words.push(word.charAt(0).toUpperCase() + word.slice(1));
    }
    return words.join(separator);
  }

  if (type === "pin") {
    let pin = "";
    for (let i = 0; i < length; i++) {
      pin += CHAR_SETS.numbers[getSecureRandom(CHAR_SETS.numbers.length)];
    }
    return pin;
  }

  // Standard or memorable
  let charset = "";
  if (options.uppercase) charset += CHAR_SETS.uppercase;
  if (options.lowercase) charset += CHAR_SETS.lowercase;
  if (options.numbers) charset += CHAR_SETS.numbers;
  if (options.symbols) charset += CHAR_SETS.symbols;

  if (charset.length === 0) charset = CHAR_SETS.lowercase;

  let password = "";
  for (let i = 0; i < length; i++) {
    password += charset[getSecureRandom(charset.length)];
  }

  // Ensure at least one char from each selected set
  const ensureChars: string[] = [];
  if (options.uppercase) ensureChars.push(CHAR_SETS.uppercase[getSecureRandom(CHAR_SETS.uppercase.length)]);
  if (options.lowercase) ensureChars.push(CHAR_SETS.lowercase[getSecureRandom(CHAR_SETS.lowercase.length)]);
  if (options.numbers) ensureChars.push(CHAR_SETS.numbers[getSecureRandom(CHAR_SETS.numbers.length)]);
  if (options.symbols) ensureChars.push(CHAR_SETS.symbols[getSecureRandom(CHAR_SETS.symbols.length)]);

  const passwordArr = password.split("");
  ensureChars.forEach((char, idx) => {
    const pos = getSecureRandom(passwordArr.length);
    if (idx < passwordArr.length) {
      passwordArr[pos] = char;
    }
  });

  return passwordArr.join("");
}

// ─── Strength Calculator ─────────────────────────────────────────────────────

interface StrengthResult {
  score: number; // 0-4
  label: string;
  className: string;
  entropy: number;
}

function calculateStrength(password: string): StrengthResult {
  if (!password) return { score: 0, label: "None", className: "", entropy: 0 };

  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;

  const entropy = Math.floor(password.length * Math.log2(poolSize || 1));

  let score = 0;
  if (entropy >= 28) score = 1;
  if (entropy >= 45) score = 2;
  if (entropy >= 60) score = 3;
  if (entropy >= 80) score = 4;

  const labels = ["Weak", "Fair", "Good", "Strong", "Very Strong"];
  const classNames = ["weak", "fair", "good", "strong", "very-strong"];

  return {
    score,
    label: labels[score],
    className: classNames[score],
    entropy,
  };
}

// ─── Colorize password chars ─────────────────────────────────────────────────

function colorizePassword(password: string) {
  return password.split("").map((char, i) => {
    let className = "char-lower";
    if (/[A-Z]/.test(char)) className = "char-upper";
    else if (/[0-9]/.test(char)) className = "char-number";
    else if (/[^a-zA-Z0-9]/.test(char)) className = "char-symbol";
    return (
      <span key={i} className={className}>
        {char}
      </span>
    );
  });
}

// ─── Icons ───────────────────────────────────────────────────────────────────

const Icons = {
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  copy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  refresh: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  zap: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  externalLink: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  ),
};

// ─── Types ───────────────────────────────────────────────────────────────────

interface HistoryEntry {
  password: string;
  strength: StrengthResult;
  type: string;
  timestamp: number;
}

type PasswordType = "strong" | "memorable" | "pin" | "passphrase";

// ─── Main Component ──────────────────────────────────────────────────────────

export default function Home() {
  const [passwordType, setPasswordType] = useState<PasswordType>("strong");
  const [length, setLength] = useState(20);
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState("-");
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [password, setPassword] = useState("");
  const [strength, setStrength] = useState<StrengthResult>({
    score: 0,
    label: "None",
    className: "",
    entropy: 0,
  });
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const generate = useCallback(() => {
    const typeDefaults: Record<PasswordType, typeof options> = {
      strong: options,
      memorable: { uppercase: true, lowercase: true, numbers: true, symbols: false },
      pin: { uppercase: false, lowercase: false, numbers: true, symbols: false },
      passphrase: options,
    };

    const activeOptions = passwordType === "strong" ? options : typeDefaults[passwordType];
    const pwd = generatePassword(passwordType, length, activeOptions, wordCount, separator);
    const str = calculateStrength(pwd);

    setPassword(pwd);
    setStrength(str);
    setCopied(false);

    setHistory((prev) => {
      const newEntry: HistoryEntry = {
        password: pwd,
        strength: str,
        type: passwordType,
        timestamp: Date.now(),
      };
      return [newEntry, ...prev].slice(0, 5);
    });
  }, [passwordType, length, options, wordCount, separator]);

  useEffect(() => {
    generate();
  }, [generate]);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToastMessage("Password copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      showToastMessage("Password copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const showToastMessage = (message: string) => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToastMessage(message);
    setShowToast(true);
    toastTimeout.current = setTimeout(() => setShowToast(false), 2500);
  };

  const toggleOption = (key: keyof typeof options) => {
    const newOptions = { ...options, [key]: !options[key] };
    // Ensure at least one option is selected
    if (!newOptions.uppercase && !newOptions.lowercase && !newOptions.numbers && !newOptions.symbols) {
      return;
    }
    setOptions(newOptions);
  };

  return (
    <>
      <div className="bg-grid" />
      <div className="bg-glow" />
      <div className="bg-glow-2" />

      <main className="main-container">
        {/* Header */}
        <header className="header">
          <div className="header-icon">🔐</div>
          <h1>SecurePass</h1>
          <p>
            Generate cryptographically secure passwords instantly.
            Customize, copy, and stay protected.
          </p>
        </header>

        {/* Password Display Card */}
        <div className="card anim-delay-1">
          <div className="card-title">
            {Icons.zap}
            Generated Password
          </div>

          <div className="password-display">
            <div className="password-text" id="password-output">
              {password ? colorizePassword(password) : "Click generate..."}
            </div>
          </div>

          <div className="password-actions">
            <button
              className={`btn-icon ${copied ? "copied" : ""}`}
              onClick={() => copyToClipboard(password)}
              id="copy-btn"
            >
              {copied ? Icons.check : Icons.copy}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button className="btn-icon" onClick={generate} id="regenerate-btn">
              {Icons.refresh}
              Regenerate
            </button>
          </div>

          {/* Strength Meter */}
          <div className={`strength-meter strength-${strength.className}`}>
            <div className="strength-bar-container">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`strength-bar-segment ${i <= strength.score ? "active" : ""}`}
                />
              ))}
            </div>
            <div className="strength-label">
              <span className="strength-text">{strength.label}</span>
              <span className="strength-entropy">{strength.entropy} bits entropy</span>
            </div>
          </div>
        </div>

        {/* Configuration Card */}
        <div className="card anim-delay-2">
          <div className="card-title">
            {Icons.settings}
            Configuration
          </div>

          {/* Password Type Tabs */}
          <div className="type-tabs" id="password-type-tabs">
            {(["strong", "memorable", "pin", "passphrase"] as PasswordType[]).map((type) => (
              <button
                key={type}
                className={`type-tab ${passwordType === type ? "active" : ""}`}
                onClick={() => setPasswordType(type)}
                id={`tab-${type}`}
              >
                {type === "strong" && "🛡️ Strong"}
                {type === "memorable" && "🧠 Memorable"}
                {type === "pin" && "🔢 PIN"}
                {type === "passphrase" && "📝 Passphrase"}
              </button>
            ))}
          </div>

          {/* Length Slider - for non-passphrase types */}
          {passwordType !== "passphrase" && (
            <div className="control-group">
              <div className="control-label">
                <span>{passwordType === "pin" ? "PIN Length" : "Password Length"}</span>
                <span className="value">{length}</span>
              </div>
              <input
                type="range"
                className="range-slider"
                min={passwordType === "pin" ? 4 : 8}
                max={passwordType === "pin" ? 12 : 64}
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value))}
                id="length-slider"
              />
            </div>
          )}

          {/* Word Count - for passphrase */}
          {passwordType === "passphrase" && (
            <>
              <div className="control-group">
                <div className="control-label">
                  <span>Word Count</span>
                  <span className="value">{wordCount}</span>
                </div>
                <input
                  type="range"
                  className="range-slider"
                  min={3}
                  max={8}
                  value={wordCount}
                  onChange={(e) => setWordCount(parseInt(e.target.value))}
                  id="wordcount-slider"
                />
              </div>
              <div className="control-group">
                <div className="control-label">
                  <span>Separator</span>
                  <span className="value">{separator || "none"}</span>
                </div>
                <div className="type-tabs">
                  {["-", ".", "_", " ", ""].map((sep) => (
                    <button
                      key={sep || "none"}
                      className={`type-tab ${separator === sep ? "active" : ""}`}
                      onClick={() => setSeparator(sep)}
                    >
                      {sep === "-" ? "Dash" : sep === "." ? "Dot" : sep === "_" ? "Under" : sep === " " ? "Space" : "None"}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Character Options - only for strong type */}
          {passwordType === "strong" && (
            <div className="control-group">
              <div className="control-label">
                <span>Character Types</span>
              </div>
              <div className="checkbox-group" id="char-options">
                {([
                  { key: "uppercase" as const, label: "ABC Uppercase", sample: "A-Z" },
                  { key: "lowercase" as const, label: "abc Lowercase", sample: "a-z" },
                  { key: "numbers" as const, label: "123 Numbers", sample: "0-9" },
                  { key: "symbols" as const, label: "#$% Symbols", sample: "!@#" },
                ]).map(({ key, label }) => (
                  <div
                    key={key}
                    className={`checkbox-item ${options[key] ? "checked" : ""}`}
                    onClick={() => toggleOption(key)}
                    id={`option-${key}`}
                  >
                    <div className="checkbox-custom">{Icons.check}</div>
                    <span className="checkbox-text">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Generate Button */}
        <button className="btn-generate anim-delay-3" onClick={generate} id="generate-btn">
          {Icons.zap}
          Generate New Password
        </button>

        {/* History Card */}
        <div className="card anim-delay-4">
          <div className="card-title">
            {Icons.clock}
            Recent History
          </div>
          {history.length === 0 ? (
            <div className="empty-history">No passwords generated yet</div>
          ) : (
            <div className="history-list" id="history-list">
              {history.map((entry, i) => (
                <div key={entry.timestamp + i} className="history-item">
                  <span className="history-password">{entry.password}</span>
                  <div className="history-meta">
                    <span className={`history-strength ${entry.strength.className}`}>
                      {entry.strength.label}
                    </span>
                    <button
                      className="history-copy"
                      onClick={() => copyToClipboard(entry.password)}
                      title="Copy"
                    >
                      {Icons.copy}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-divider" />

          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-hero"
            id="digital-heroes-btn"
          >
            Built for Digital Heroes
            {Icons.externalLink}
          </a>

          <div className="footer-info">
            <div className="footer-name">Lakshmichaitanya Kaduru</div>
            <div className="footer-email">
              <a href="mailto:lakshmichaitanyakaduru@gmail.com">
                lakshmichaitanyakaduru@gmail.com
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Toast */}
      <div className={`toast ${showToast ? "show" : ""}`} id="toast">
        {toastMessage}
      </div>
    </>
  );
}
