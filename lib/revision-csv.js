function cell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export const CSV_COLUMNS = [
  "series",
  "period",
  "period_label",
  "unit",
  "initial_value",
  "initial_release_date",
  "initial_label",
  "second_value",
  "second_release_date",
  "third_value",
  "third_release_date",
  "previous_value",
  "previous_release_date",
  "previous_label",
  "latest_value",
  "latest_release_date",
  "latest_label",
  "revision",
  "revision_unit",
  "agency",
  "source_title",
  "source_url",
  "latest_source_title",
  "latest_source_url",
  "alfred_series",
  "note",
  "checked",
];

export function rowsToCsv(rows) {
  const lines = [CSV_COLUMNS.join(",")];
  for (const row of rows || []) {
    lines.push(CSV_COLUMNS.map((key) => cell(row[key])).join(","));
  }
  return `${lines.join("\n")}\n`;
}
