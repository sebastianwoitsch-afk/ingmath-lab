/**
 * Zerlegt eine Formel (LaTeX) in ihre Zeichen, damit das Lexikon sie erklären kann.
 * Gleichbedeutende Schreibweisen werden auf ein kanonisches Zeichen abgebildet
 * (`\geq` → `\ge`, `\Leftrightarrow` → `\iff`, `\dfrac` → `\frac` …).
 * Ziffern, Variablen, Klammern und reine Layout-Befehle werden übergangen.
 */

const SYNONYM: Readonly<Record<string, string>> = {
  '\\geq': '\\ge',
  '\\leq': '\\le',
  '\\gt': '>',
  '\\lt': '<',
  '\\neq': '\\ne',
  '\\wedge': '\\land',
  '\\vee': '\\lor',
  '\\Leftrightarrow': '\\iff',
  '\\Longleftrightarrow': '\\iff',
  '\\Rightarrow': '\\implies',
  '\\Longrightarrow': '\\implies',
  '\\varnothing': '\\emptyset',
  '\\dfrac': '\\frac',
  '\\tfrac': '\\frac',
  '\\dbinom': '\\binom',
  '\\tbinom': '\\binom',
  '\\bar': '\\overline',
  '\\div': ':',
  '\\times': '\\cdot',
  '\\exp': 'e',
  '\\exponentialE': 'e',
  '\\vert': '|',
  '\\lvert': '|',
  '\\rvert': '|',
  '\\{': '\\{',
  '\\}': '\\{',
  '\\lbrace': '\\{',
  '\\rbrace': '\\{',
  '\\%': '%',
  '\\subseteq': '\\subset',
  '\\cdots': '\\ldots',
  '\\dots': '\\ldots',
  '\\varepsilon': '\\epsilon',
  '\\varphi': '\\phi',
  '\\colon': ':',
  '\\prime': "'",
  '\\mapsto': '\\to',
  '\\rightarrow': '\\to',
  '\\neg': '\\lnot',
  '\\Longrightarrow ': '\\implies',
};

/** Unicode-Zeichen (z. B. aus der Suche) → kanonisches Zeichen. */
const UNICODE: Readonly<Record<string, string>> = {
  '∈': '\\in',
  '∉': '\\notin',
  '⊂': '\\subset',
  '⊆': '\\subset',
  'ℕ': '\\mathbb{N}',
  'ℤ': '\\mathbb{Z}',
  'ℚ': '\\mathbb{Q}',
  'ℝ': '\\mathbb{R}',
  '∞': '\\infty',
  '≤': '\\le',
  '≥': '\\ge',
  '≠': '\\ne',
  '≈': '\\approx',
  '∪': '\\cup',
  '∩': '\\cap',
  '∅': '\\emptyset',
  '⇔': '\\iff',
  '⇒': '\\implies',
  '∧': '\\land',
  '∨': '\\lor',
  '¬': '\\lnot',
  '√': '\\sqrt',
  'π': '\\pi',
  'Ω': '\\Omega',
  'ω': '\\omega',
  'μ': '\\mu',
  'σ': '\\sigma',
  'Φ': '\\Phi',
  'α': '\\alpha',
  'β': '\\beta',
  'λ': '\\lambda',
  '·': '\\cdot',
  '×': '\\cdot',
  '÷': ':',
  '±': '\\pm',
  '∑': '\\sum',
  '…': '\\ldots',
  '→': '\\to',
  '∖': '\\setminus',
  '−': '-',
};

/** Befehle ohne eigene Bedeutung (Layout, Abstände, Gruppierung). */
const IGNORE = new Set([
  '\\left',
  '\\right',
  '\\middle',
  '\\displaystyle',
  '\\textstyle',
  '\\scriptstyle',
  '\\quad',
  '\\qquad',
  '\\,',
  '\\;',
  '\\:',
  '\\!',
  '\\ ',
  '\\placeholder',
  '\\square',
  '\\phantom',
  '\\limits',
  '\\nolimits',
  '\\big',
  '\\Big',
  '\\bigg',
  '\\Bigg',
  '\\cr',
  '\\\\',
  '\\hline',
  '\\boxed',
  '\\color',
  '\\mathbf',
  '\\mathit',
  '\\boldsymbol',
  '\\underline',
  '\\cancel',
  '\\overset',
  '\\underset',
  '\\underbrace',
  '\\overbrace',
]);

/** Befehle, deren Argument übersprungen wird (Text, Umgebungen, Farben). */
const SKIP_ARG = new Set(['\\text', '\\textrm', '\\textbf', '\\mbox', '\\begin', '\\end', '\\color', '\\hspace', '\\vspace', '\\mathrm', '\\operatorname']);

/** Buchstaben-Funktionen, die als `\operatorname{…}` oder `\mathrm{…}` geschrieben werden können. */
const NAMED = new Set(['lg', 'ln', 'log', 'sin', 'cos', 'tan', 'exp', 'sinh', 'cosh', 'tanh', 'arcsin', 'arccos', 'arctan', 'e']);

function readGroup(s: string, i: number): { text: string; end: number } {
  // s[i] === '{'
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}') {
      depth--;
      if (depth === 0) return { text: s.slice(i + 1, j), end: j + 1 };
    }
  }
  return { text: s.slice(i + 1), end: s.length };
}

const skipSpaces = (s: string, i: number): number => {
  while (i < s.length && s[i] === ' ') i++;
  return i;
};

/** Steht an Position i eine öffnende Klammer (`(` oder `\left(`)? */
const opensParen = (s: string, i: number): boolean => {
  const j = skipSpaces(s, i);
  return s[j] === '(' || s.startsWith('\\left(', j);
};

/** Kanonische Zeichen einer Formel, in Reihenfolge des ersten Auftretens. */
export function symbolTokens(latex: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (t: string) => {
    if (!seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  };
  const s = latex;
  let i = 0;
  while (i < s.length) {
    const c = s[i]!;
    if (c === '\\') {
      let j = i + 1;
      if (/[a-zA-Z]/.test(s[j] ?? '')) while (j < s.length && /[a-zA-Z]/.test(s[j]!)) j++;
      else j++;
      let cmd = s.slice(i, j);
      i = j;
      if (cmd === '\\left' || cmd === '\\right' || cmd === '\\middle') {
        // \left| → Betrag, \middle| → bedingt; \left( usw. übergehen
        const k = skipSpaces(s, i);
        if (s[k] === '|') {
          add(cmd === '\\middle' ? '\\mid' : '|');
          i = k + 1;
        } else if (s.startsWith('\\{', k) || s.startsWith('\\}', k)) {
          add('\\{');
          i = k + 2;
        } else if (s.startsWith('\\vert', k)) {
          add('|');
          i = k + 5;
        } else if (s[k] === '[' || s[k] === ']') {
          add(s[k]!);
          i = k + 1;
        } else if (s[k] === '.' || s[k] === '(' || s[k] === ')') i = k + 1;
        continue;
      }
      if (cmd === '\\mathbb') {
        i = skipSpaces(s, i);
        if (s[i] === '{') {
          const g = readGroup(s, i);
          add(`\\mathbb{${g.text.trim()}}`);
          i = g.end;
        } else if (/[A-Z]/.test(s[i] ?? '')) {
          add(`\\mathbb{${s[i]}}`);
          i++;
        }
        continue;
      }
      if (SKIP_ARG.has(cmd)) {
        i = skipSpaces(s, i);
        if (s[i] === '{') {
          const g = readGroup(s, i);
          i = g.end;
          const name = g.text.trim();
          if ((cmd === '\\operatorname' || cmd === '\\mathrm') && NAMED.has(name)) {
            cmd = name === 'e' ? 'e' : `\\${name}`;
          } else {
            if (cmd === '\\color' && s[i] === '{') i = readGroup(s, i).end;
            continue;
          }
        } else continue;
      }
      if (cmd === '\\sqrt') {
        const k = skipSpaces(s, i);
        if (s[k] === '[') {
          add('\\sqrt[]');
          const close = s.indexOf(']', k);
          i = close < 0 ? s.length : close + 1;
        } else add('\\sqrt');
        continue;
      }
      if (cmd === '\\log') {
        const k = skipSpaces(s, i);
        if (s[k] === '_') {
          add('\\log_');
          i = k + 1;
        } else add('\\lg');
        continue;
      }
      if (cmd === '\\overset' || cmd === '\\underset') {
        // erstes Argument ist nur Beschriftung (z. B. \overset{!}{=})
        i = skipSpaces(s, i);
        if (s[i] === '{') i = readGroup(s, i).end;
        continue;
      }
      if (IGNORE.has(cmd)) continue;
      add(SYNONYM[cmd] ?? cmd);
      continue;
    }
    i++;
    switch (c) {
      case '=':
      case '<':
      case '>':
      case '+':
      case '-':
      case ':':
      case '!':
      case '|':
      case '^':
      case '%':
      case ';':
      case "'":
        add(c);
        break;
      case '_': {
        // H_0, H_1 (Hypothesen) eigens; sonst Index
        add(s[i - 2] === 'H' && /[01]/.test(s[i] ?? '') ? 'H_0' : '_');
        break;
      }
      case '[':
      case ']':
        add(c);
        break;
      case ',':
        add(',');
        break;
      case '{':
        // {,} = Dezimalkomma in MathLive
        if (s.startsWith('{,}', i - 1)) {
          add(',');
          i += 2;
        }
        break;
      case 'e':
        // eulersche Zahl, wenn kein Teil eines Wortes (Befehle sind oben schon verbraucht)
        if (!/[a-zA-Z]/.test(s[i - 2] ?? '') && !/[a-zA-Z]/.test(s[i] ?? '')) add('e');
        break;
      case 'P':
      case 'E':
      case 'V':
        if (!/[a-zA-Z]/.test(s[i - 2] ?? '') && opensParen(s, i)) add(`${c}()`);
        break;
      default:
        if (UNICODE[c]) add(UNICODE[c]);
        break;
    }
  }
  return out;
}
