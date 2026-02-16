const SHEET_NAME = "BMI_Submissions";

const HEADERS = [
  "timestampISO",
  "submissionId",
  "first_name",
  "email",
  "phone",
  "profile_image",
  "age",
  "gender",
  "height_cm",
  "weight_kg",
  "lifestyle",
  "sleep_hours",
  "stress",
  "consent",
  "height_m",
  "bmi",
  "category",
  "bmr",
  "physical_activity",
  "tef",
  "tdee",
  "revised_tdee",
  "protein_g",
  "fat_g",
  "carbs_g",
  "updatedAtISO"
];

const FORMULA_START_COL = 15; // Column O
const FORMULA_COL_COUNT = 11; // O-Y
const UPDATED_AT_COL = 26; // Column Z

function doPost(e) {
  try {
    const params = parsePayload(e);
    const action = (params.action || "append").toLowerCase();

    if (action !== "append") {
      return jsonResponse({ ok: false, error: "Unsupported action" });
    }

    const sheet = getSheet();
    const payload = normalizePayload(params);
    const submissionId = payload.submissionId || Utilities.getUuid();

    const rowValues = buildRowValues(payload, submissionId);
    const row = sheet.appendRow(rowValues).getRow();

    // Copy formulas from row 2 for columns O-Y into the new row.
    const sourceFormulas = sheet.getRange(2, FORMULA_START_COL, 1, FORMULA_COL_COUNT).getFormulas();
    sheet.getRange(row, FORMULA_START_COL, 1, FORMULA_COL_COUNT).setFormulas(sourceFormulas);

    // Set updatedAtISO (column Z) to now in ISO format.
    const updatedAtISO = new Date().toISOString();
    sheet.getRange(row, UPDATED_AT_COL).setValue(updatedAtISO);

    return jsonResponse({
      ok: true,
      row,
      submissionId
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = (params.action || "lookup").toLowerCase();

    if (action !== "lookup") {
      return jsonResponse({ ok: false, error: "Unsupported action" });
    }

    const phone = normalizePhone(params.phone || "");
    if (!phone) {
      return jsonResponse({ ok: false, error: "Phone is required" });
    }

    const sheet = getSheet();
    const values = sheet.getDataRange().getValues();
    if (values.length < 2) {
      return jsonResponse({ ok: true, found: false });
    }

    // Scan from bottom to top to get latest matching record.
    for (let i = values.length - 1; i >= 1; i--) {
      const row = values[i];
      const rowPhone = normalizePhone(row[4]);
      if (rowPhone && rowPhone === phone) {
        const record = mapRowToRecord(row);
        return jsonResponse({ ok: true, found: true, record, row: i + 1 });
      }
    }

    return jsonResponse({ ok: true, found: false });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function getSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error("Sheet not found: " + SHEET_NAME);
  }
  return sheet;
}

function parsePayload(e) {
  if (!e) return {};

  if (e.postData && e.postData.contents) {
    const contentType = (e.postData.type || "").toLowerCase();
    if (contentType.indexOf("application/json") !== -1) {
      return JSON.parse(e.postData.contents);
    }
  }

  return e.parameter || {};
}

function normalizePayload(params) {
  const payload = {};
  HEADERS.forEach((key) => {
    if (params[key] !== undefined) {
      payload[key] = params[key];
    }
  });
  return payload;
}

function buildRowValues(payload, submissionId) {
  const timestampISO = payload.timestampISO || new Date().toISOString();

  const values = [];
  values.push(timestampISO);
  values.push(submissionId);
  values.push(payload.first_name || "");
  values.push(payload.email || "");
  values.push(payload.phone || "");
  values.push(payload.profile_image || "");
  values.push(payload.age || "");
  values.push(payload.gender || "");
  values.push(payload.height_cm || "");
  values.push(payload.weight_kg || "");
  values.push(payload.lifestyle || "");
  values.push(payload.sleep_hours || "");
  values.push(payload.stress || "");
  values.push(payload.consent || "");

  // Placeholder cells for computed columns O-Z (formulas + updatedAtISO).
  const remaining = HEADERS.length - values.length;
  for (let i = 0; i < remaining; i++) {
    values.push("");
  }

  return values;
}

function mapRowToRecord(row) {
  const record = {};
  HEADERS.forEach((key, index) => {
    record[key] = row[index];
  });
  return record;
}

function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
