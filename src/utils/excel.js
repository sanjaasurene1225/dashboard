// Default CSV files in public/data/
const BASE = import.meta.env?.BASE_URL ?? "/";

export const DEFAULT_FILES = {
  sleep: `${BASE}data/sleep-data.csv`,
  activity: `${BASE}data/physical-acitivity.csv`
};

// A file is recognised by the columns it contains.
const SIGNATURES = {
  sleep: "polar_TST",
  activity: "polar_steps"
};

const LABEL_COLUMNS = ["night", "date"];

// Convert CSV values to numbers (accepts "1.5" and "1,5")
function toNumber(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (s === "") return null;
  const n = Number(s.includes(".") ? s : s.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function toLabel(v) {
  return String(v ?? "").trim();
}

// Excel in some locales (e.g. Italian) saves CSV with ";" instead of ",".
// Look at the line that holds the header and pick the most frequent delimiter.
function detectDelimiter(text) {
  const headerLine =
    text.split(/\r?\n/).find(l => /\b(night|date)\b/i.test(l)) ?? "";
  const counts = [",", ";", "\t"].map(d => [d, headerLine.split(d).length - 1]);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ",";
}

// CSV parser supporting quoted values
function parseCSV(text, delimiter) {
  const grid = [];
  let row = [];
  let value = "";
  let quoted = false;

  const pushRow = () => {
    row.push(value);
    if (row.some(c => c.trim() !== "")) grid.push(row);
    row = [];
    value = "";
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && quoted && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i++;
      pushRow();
    } else {
      value += char;
    }
  }
  pushRow();

  return grid;
}

/** Parse CSV text -> { kind: "sleep" | "activity", rows } */
export function parseWorkbook(rawText) {
  // Remove the invisible BOM that Excel puts at the start of CSV files;
  // otherwise the first header is "\uFEFFnight" and is never matched.
  const text = rawText.replace(/^\uFEFF/, "");

  if (/^\s*<(!doctype|html)/i.test(text)) {
    throw new Error(
      "Got a web page instead of a CSV. Check that the file is in public/data/ and the name matches."
    );
  }

  const grid = parseCSV(text, detectDelimiter(text));

  // The activity file has a title row before the actual headers.
  const headerIdx = grid.findIndex(row =>
    row.some(c => LABEL_COLUMNS.includes(String(c).trim().toLowerCase()))
  );
  if (headerIdx === -1) {
    throw new Error('No "night" or "date" column found in this file.');
  }

  const headers = grid[headerIdx].map(h => String(h ?? "").trim());
  const lower = headers.map(h => h.toLowerCase());

  const kind = Object.keys(SIGNATURES).find(k =>
    headers.includes(SIGNATURES[k])
  );
  if (!kind) {
    throw new Error(
      "Unrecognised file: expected sleep columns (polar_TST...) or activity columns (polar_steps...)."
    );
  }

  const labelCol = lower.findIndex(h => LABEL_COLUMNS.includes(h));
  const rows = [];

  for (const line of grid.slice(headerIdx + 1)) {
    if (!line || !(line[labelCol] ?? "").trim()) continue;

    const row = { night: toLabel(line[labelCol]) };

    headers.forEach((h, i) => {
      if (!h || i === labelCol || h.startsWith("diff_")) return;
      row[h] = toNumber(line[i]);
    });

    rows.push(row);
  }

  rows.sort((a, b) => a.night.localeCompare(b.night));
  return { kind, rows };
}

// Read an uploaded CSV file
export async function readFile(file) {
  return parseWorkbook(await file.text());
}

// Fetch a default CSV file
async function fetchKind(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return parseWorkbook(await res.text());
}

/** Loads both default files -> { data: { sleep, activity }, error } */
export async function loadDefaults() {
  const out = { sleep: [], activity: [] };

  const results = await Promise.allSettled(
    Object.values(DEFAULT_FILES).map(fetchKind)
  );

  const errors = [];
  results.forEach(r => {
    if (r.status === "fulfilled") out[r.value.kind] = r.value.rows;
    else errors.push(r.reason?.message || "Unknown loading error");
  });

  return { data: out, error: errors.join(" · ") };
}