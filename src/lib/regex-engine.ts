export interface ExplanationStep {
  token: string;
  desc: string;
}

export interface RegexResult {
  regex: string;
  steps: ExplanationStep[];
}

const COMMON_PATTERNS: Record<string, { regex: string; desc: string; steps: ExplanationStep[] }> = {
  email: {
    regex: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
    desc: "A valid email address",
    steps: [
      { token: "[a-zA-Z0-9._%+-]+", desc: "One or more email-safe characters" },
      { token: "@", desc: "Literally the '@' sign" },
      { token: "[a-zA-Z0-9.-]+", desc: "Domain name characters" },
      { token: "\\.", desc: "Literal dot" },
      { token: "[a-zA-Z]{2,}", desc: "At least two letters for top-level domain" },
    ],
  },
  ip: {
    regex: "(?:[0-9]{1,3}\\.){3}[0-9]{1,3}",
    desc: "A standard IPv4 address",
    steps: [
      { token: "[0-9]{1,3}", desc: "One to three digits (part of IP)" },
      { token: "\\.", desc: "Literal dot as separator" },
      { token: "{3}", desc: "Repeated three times" },
      { token: "[0-9]{1,3}", desc: "Final triplet of digits" },
    ],
  },
  url: {
    regex: "https?:\\/\\/(?:www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b(?:[-a-zA-Z0-9()@:%_\\+.~#?&//=]*)",
    desc: "A valid URL (http or https)",
    steps: [
      { token: "https?:", desc: "http or https protocol" },
      { token: "\\/\\/", desc: "Literal double forward slash" },
      { token: "(?:www\\.)?", desc: "Optional 'www.' prefix" },
      { token: "[...]", desc: "Domain and path characters" },
    ],
  },
  hex: {
    regex: "#[0-9a-fA-F]{3,6}",
    desc: "A hexadecimal color code",
    steps: [
      { token: "#", desc: "Literal hash symbol" },
      { token: "[0-9a-fA-F]", desc: "Hexadecimal characters (0-9, a-f)" },
      { token: "{3,6}", desc: "Three or six characters in length" },
    ],
  },
  phone: {
    regex: "\\+?[0-9]{1,4}?[-.\\s]?\\(?[0-9]{1,3}?\\)?[-.\\s]?[0-9]{1,4}[-.\\s]?[0-9]{1,4}[-.\\s]?[0-9]{1,9}",
    desc: "A generic phone number pattern",
    steps: [
      { token: "\\+?", desc: "Optional plus sign" },
      { token: "[0-9]{1,4}", desc: "Digits for country/area code" },
      { token: "[-.\\s]", desc: "Separators (hyphen, dot, or space)" },
    ],
  },
};

const TOKEN_MAP: Record<string, { regex: string; name: string }> = {
  digit: { regex: "\\d", name: "digit" },
  number: { regex: "\\d", name: "digit" },
  letter: { regex: "[a-zA-Z]", name: "letter" },
  alphabet: { regex: "[a-zA-Z]", name: "letter" },
  uppercase: { regex: "[A-Z]", name: "uppercase letter" },
  lowercase: { regex: "[a-z]", name: "lowercase letter" },
  character: { regex: ".", name: "any character" },
  whitespace: { regex: "\\s", name: "whitespace character" },
  space: { regex: "\\s", name: "space character" },
  word: { regex: "\\w", name: "word character" },
  tab: { regex: "\\t", name: "tab character" },
  newline: { regex: "\\n", name: "newline character" },
  date: { regex: "\\d{4}-\\d{2}-\\d{2}", name: "date (YYYY-MM-DD)" },
  time: { regex: "\\d{2}:\\d{2}", name: "time (HH:MM)" },
  creditcard: { regex: "\\d{4}[-\\s]?\\d{4}[-\\s]?\\d{4}[-\\s]?\\d{4}", name: "credit card number" },
  phone: { regex: "\\+?\\d{1,3}?[-.\\s]?\\(?\\d{1,3}?\\)?[-.\\s]?\\d{1,4}[-.\\s]?\\d{1,4}[-.\\s]?\\d{1,9}", name: "phone number" },
};

export const generateRegex = (prompt: string): RegexResult => {
  const p = prompt.toLowerCase().trim();
  let regex = "";
  const steps: ExplanationStep[] = [];

  // Check for common patterns first
  for (const [key, pattern] of Object.entries(COMMON_PATTERNS)) {
    if (p.includes(key)) {
      return { regex: pattern.regex, steps: [...pattern.steps] };
    }
  }

  // Split the prompt into segments for independent processing
  // Matches "and", "then", ",", but also handles "not followed by" as a single block later
  const segments = p.split(/\s+(?:and|then|,)\s+/i).map(s => s.trim());
  
  let startPattern = "";
  let endPattern = "";
  const bodyPatterns: { regex: string; step: ExplanationStep }[] = [];
  let isOnly = p.includes("only") || p.includes("exactly");

  segments.forEach(seg => {
    // 1. Detect "starts with"
    const startMatch = seg.match(/(?:starts? with|beginning with)\s+['"]?([^'"]+)['"]?/);
    if (startMatch) {
      const val = startMatch[1];
      if (TOKEN_MAP[val]) {
        startPattern = TOKEN_MAP[val].regex;
        steps.push({ token: "^", desc: "Matches the start of the string" });
        steps.push({ token: startPattern, desc: `Matches a ${TOKEN_MAP[val].name}` });
      } else {
        startPattern = val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        steps.push({ token: "^", desc: "Matches the start of the string" });
        steps.push({ token: startPattern, desc: `Matches the literal string "${val}"` });
      }
      return;
    }

    // 2. Detect "ends with"
    const endMatch = seg.match(/(?:ends? with|finish with)\s+['"]?([^'"]+)['"]?/);
    if (endMatch) {
      const val = endMatch[1];
      if (TOKEN_MAP[val]) {
        endPattern = TOKEN_MAP[val].regex;
      } else {
        endPattern = val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }
      return;
    }

    // 3. Detect "not followed by" or "not preceded by" (Negative Lookaheads)
    const negMatch = seg.match(/not\s+(?:followed by|preceded by)\s+['"]?([^'"]+)['"]?/);
    if (negMatch) {
        const val = negMatch[1];
        const lookType = seg.includes("preceded") ? "?<!" : "?!";
        const r = `(${lookType}${val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`;
        bodyPatterns.push({ regex: r, step: { token: r, desc: `Negative ${seg.includes("preceded") ? "lookbehind" : "lookahead"}: ensures next characters are NOT "${val}"` } });
        return;
    }

    // 4. Detect "followed by" or "preceded by" (Positive Lookaheads)
    const posMatch = seg.match(/(?:followed by|preceded by)\s+['"]?([^'"]+)['"]?/);
    if (posMatch) {
        const val = posMatch[1];
        const lookType = seg.includes("preceded") ? "?<=" : "?=";
        const r = `(${lookType}${val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`;
        bodyPatterns.push({ regex: r, step: { token: r, desc: `Positive ${seg.includes("preceded") ? "lookbehind" : "lookahead"}: ensures next characters ARE "${val}"` } });
        return;
    }

    // 5. Detect counts
    const countMatch = seg.match(/(?:exactly|at least|between|more than|less than|from|to)\s+(\d+)(?:\s+(?:and|to)\s+(\d+))?/);
    if (countMatch) {
      const countType = seg.match(/(exactly|at least|between|more than|less than|from|to)/)?.[1];
      let baseToken = ".";
      let tokenName = "character";
      for (const [key, val] of Object.entries(TOKEN_MAP)) {
        if (seg.includes(key)) {
          baseToken = val.regex;
          tokenName = val.name;
          break;
        }
      }

      const n1 = countMatch[1];
      const n2 = countMatch[2];
      let r = "";
      let d = "";

      if (countType === "exactly") {
        r = `${baseToken}{${n1}}`;
        d = `Matches exactly ${n1} ${tokenName}s`;
      } else if (countType === "at least" || countType === "more than") {
        const min = countType === "more than" ? parseInt(n1) + 1 : n1;
        r = `${baseToken}{${min},}`;
        d = `Matches ${min} or more ${tokenName}s`;
      } else if (countType === "between" || countType === "from") {
        r = `${baseToken}{${n1},${n2 || ""}}`;
        d = `Matches from ${n1} to ${n2 || ""} ${tokenName}s`;
      }
      
      if (r) bodyPatterns.push({ regex: r, step: { token: r, desc: d } });
      return;
    }

    // 6. Detect "contains"
    const containsMatch = seg.match(/contains\s+['"]?([^'"]+)['"]?/);
    if (containsMatch) {
        const val = containsMatch[1];
        const r = val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        bodyPatterns.push({ regex: r, step: { token: r, desc: `Matches the literal string "${val}"` } });
        return;
    }

    // 7. Detect tokens (fallback for "digits", "letters", etc.)
    for (const [key, val] of Object.entries(TOKEN_MAP)) {
        if (seg.includes(key) && !startPattern && !endPattern) {
            bodyPatterns.push({ regex: val.regex, step: { token: val.regex, desc: `Matches a ${val.name}` } });
            break;
        }
    }
  });

  // Assemble
  if (startPattern) {
    regex += "^" + startPattern;
  } else if (isOnly) {
    regex += "^";
  }
  
  if (bodyPatterns.length > 0) {
    if (regex && !regex.endsWith("^")) {
        regex += ".*?"; // Lazy match for between segments
        steps.push({ token: ".*?", desc: "Matches anything in between (lazy)" });
    }
    regex += bodyPatterns.map(p => p.regex).join(".*?");
    bodyPatterns.forEach(p => steps.push(p.step));
  }

  if (endPattern) {
    if (regex && !regex.endsWith("^")) {
        regex += ".*?";
        steps.push({ token: ".*?", desc: "Matches anything in between (lazy)" });
    }
    regex += endPattern + "$";
    const endOrig = (p.match(/(?:ends? with|finish with)\s+['"]?([^'"]+)['"]?/) || [])[1];
    steps.push({ token: endPattern, desc: endOrig && TOKEN_MAP[endOrig] ? `Matches a ${TOKEN_MAP[endOrig].name}` : `Matches literal string "${endOrig || ''}"` });
    steps.push({ token: "$", desc: "Matches the end of the string" });
  } else if (isOnly) {
    regex += "$";
    steps.push({ token: "$", desc: "Matches the end of the string" });
  }

  // Final fallback
  if (!regex || regex === "^$") {
    regex = ".*";
    steps.length = 0;
    steps.push({ token: ".*", desc: "Matches anything (default)" });
  }

  return { regex, steps };
};

/**
 * Advanced Regex Breakdown Function
 * Parses a RAW regex string and provides a step-by-step explanation.
 */
export const breakdownRegex = (regexStr: string): ExplanationStep[] => {
    const steps: ExplanationStep[] = [];
    if (!regexStr) return [];

    let current = regexStr;
    
    // Core logic to parse common regex tokens
    const parsers = [
        { pattern: /^\^/, token: "^", desc: "Start of string" },
        { pattern: /^\$/, token: "$", desc: "End of string" },
        { pattern: /^\\d/, token: "\\d", desc: "Any digit (0-9)" },
        { pattern: /^\\w/, token: "\\w", desc: "Any word character (a-z, A-Z, 0-9, _)" },
        { pattern: /^\\s/, token: "\\s", desc: "Any whitespace character" },
        { pattern: /^\./, token: ".", desc: "Any character (except newline)" },
        { pattern: /^\*/, token: "*", desc: "Zero or more of the preceding" },
        { pattern: /^\+/, token: "+", desc: "One or more of the preceding" },
        { pattern: /^\?/, token: "?", desc: "Zero or one of the preceding (or lazy match)" },
        { pattern: /^\\/, token: "\\", desc: "Escape next character" },
        { pattern: /^\[([^\]]+)\]/, desc: "Character class (matches any in the set)" },
        { pattern: /^\((?!\?)([^)]+)\)/, desc: "Capture group" },
        { pattern: /^\(\?\:([^)]+)\)/, desc: "Non-capturing group" },
        { pattern: /^\(\?\!([^)]+)\)/, desc: "Negative lookahead" },
        { pattern: /^\(\?\=([^)]+)\)/, desc: "Positive lookahead" },
        { pattern: /^\{\d+(?:,\d*)?\}/, desc: "Quantifier (specified range)" },
    ];

    while (current.length > 0) {
        let matched = false;
        for (const p of parsers) {
            const match = current.match(p.pattern);
            if (match) {
                steps.push({ 
                    token: match[0], 
                    desc: p.desc || `Matches sequence "${match[0]}"` 
                });
                current = current.slice(match[0].length);
                matched = true;
                break;
            }
        }
        if (!matched) {
            steps.push({ token: current[0], desc: `Literal character "${current[0]}"` });
            current = current.slice(1);
        }
    }

    return steps;
};

