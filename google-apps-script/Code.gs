/**
 * Google Apps Script — CPD Certificate Generation Portal Response Logger
 *
 * RELIABILITY GUARANTEES:
 * - Never uses sheet.appendRow() + getLastRow() (which can misalign rows when
 *   filters are active or blank columns exist, causing phone numbers to overwrite
 *   a previous row).
 * - Computes the exact next empty row deterministically from Columns A & B.
 * - Maps every field dynamically by Row 1 header name so values ALWAYS land in
 *   the exact right column and exact right row atomically.
 * - Flushes writes before releasing ScriptLock so concurrent teacher submissions
 *   never collide.
 *
 * UPDATE INSTRUCTIONS:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Delete all existing code in Code.gs and paste this entire file.
 * 3. Click Save (Ctrl+S).
 * 4. Select "setupSheet" from the top function dropdown and click Run once:
 *      - Removes any stuck Filter hiding rows (e.g. rows 421..985)
 *      - Safely inserts any missing columns ("Contact Number", "S2 CPD 3 Link",
 *        "Feedback") without losing or shifting existing responses
 *      - Re-applies YES (Green) / NO (Yellow) conditional formatting cleanly
 * 5. Click Deploy -> Manage deployments -> Edit (pencil icon) ->
 *      Version: "New version" -> Deploy (keeps your existing Web App URL!).
 */

const SHEET_NAME = "CPD Responses";
const TIMEZONE = "Asia/Kolkata";

const HEADERS = [
  "Timestamp (IST)",
  "Name of Educator",
  "School Name",
  "Personal Email ID",
  "Contact Number",
  "Grades Taught",
  "Consent Given",
  "Completed CPDs Count",
  "Completed CPD Sessions",
  "S1 CPD 1 Link (NEP 2020 & SDGs)",
  "S1 CPD 2 Link (Classroom Planning)",
  "S1 CPD 3 Link (Socio-Emotional Learning)",
  "S2 CPD 1 Link (Creative Thinking & AI)",
  "S2 CPD 2 Link (SEL 2.0 & AI)",
  "S2 CPD 3 Link (AI Foundations & Student Spaces)",
  "Feedback",
  "Best Practices (Optional)",
  "Gallery Link (Optional)",
  "Certificate Downloaded",
  "Downloaded CPD Certificates"
];

const COLUMN_WIDTHS = {
  "Timestamp (IST)": 170,
  "Name of Educator": 200,
  "School Name": 240,
  "Personal Email ID": 220,
  "Contact Number": 165,
  "Grades Taught": 200,
  "Consent Given": 110,
  "Completed CPDs Count": 120,
  "Completed CPD Sessions": 230,
  "S1 CPD 1 Link (NEP 2020 & SDGs)": 260,
  "S1 CPD 2 Link (Classroom Planning)": 260,
  "S1 CPD 3 Link (Socio-Emotional Learning)": 260,
  "S2 CPD 1 Link (Creative Thinking & AI)": 260,
  "S2 CPD 2 Link (SEL 2.0 & AI)": 260,
  "S2 CPD 3 Link (AI Foundations & Student Spaces)": 260,
  "Feedback": 280,
  "Best Practices (Optional)": 280,
  "Gallery Link (Optional)": 240,
  "Certificate Downloaded": 165,
  "Downloaded CPD Certificates": 250
};

/**
 * Manual helper — select "setupSheet" in the Apps Script toolbar and click Run once.
 * Removes any active Filter hiding rows, ensures all required columns exist in the
 * right positions, and refreshes conditional formatting.
 */
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (sheet) {
    const existingFilter = sheet.getFilter();
    if (existingFilter) {
      existingFilter.remove();
    }
  }
  getOrCreateSheet_();
  SpreadsheetApp.flush();
}

/**
 * Reads Row 1 headers and returns a 1-based column index map: { headerText: colIndex }.
 */
function getColumnMap_(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headerVals = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const map = {};
  for (var i = 0; i < headerVals.length; i++) {
    const key = String(headerVals[i] || "").trim();
    if (key && !map[key]) {
      map[key] = i + 1;
    }
  }
  return map;
}

/**
 * Deterministically finds the next empty row at the bottom of the sheet by checking
 * Timestamp (Col A) and Name (Col B) from the bottom up.
 * Immune to active filters, blank Contact Number cells, pre-formatted rows, and
 * sheet.appendRow() quirks.
 */
function getNextEmptyRow_(sheet, colMap) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 2;

  const tsCol = colMap["Timestamp (IST)"] || 1;
  const nameCol = colMap["Name of Educator"] || 2;
  const emailCol = colMap["Personal Email ID"] || 4;
  const maxCheckCol = Math.max(tsCol, nameCol, emailCol);

  const vals = sheet.getRange(2, 1, lastRow - 1, maxCheckCol).getValues();
  for (var i = vals.length - 1; i >= 0; i--) {
    const hasTs = String(vals[i][tsCol - 1] || "").trim() !== "";
    const hasName = String(vals[i][nameCol - 1] || "").trim() !== "";
    const hasEmail = String(vals[i][emailCol - 1] || "").trim() !== "";
    if (hasTs || hasName || hasEmail) {
      return i + 3; // row index of i is (i + 2), so next empty row is (i + 3)
    }
  }
  return 2;
}

/**
 * Styles a header cell consistently with the portal's crimson header bar.
 */
function styleHeaderCell_(cell, title) {
  cell
    .setValue(title)
    .setFontWeight("bold")
    .setFontColor("#ffffff")
    .setBackground("#b91c1c")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);
}

/**
 * Applies Green (YES) and Yellow (NO) conditional formatting rules on the
 * actual "Certificate Downloaded" column.
 */
function ensureDownloadConditionalFormatting_(sheet, statusCol) {
  if (!statusCol) return;
  const maxRows = Math.max(sheet.getMaxRows() - 1, 999);
  const colRange = sheet.getRange(2, statusCol, maxRows, 1);

  const yesRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo("YES")
    .setBackground("#dcfce7")
    .setFontColor("#166534")
    .setBold(true)
    .setRanges([colRange])
    .build();

  const noRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo("NO")
    .setBackground("#fef9c3")
    .setFontColor("#854d0e")
    .setBold(true)
    .setRanges([colRange])
    .build();

  // Remove any previous YES/NO conditional formatting rules on old/current status columns
  const existing = sheet.getConditionalFormatRules().filter(function (rule) {
    const ranges = rule.getRanges();
    return !ranges.some(function (r) {
      const c = r.getColumn();
      return c >= 15 && c <= statusCol + 2;
    });
  });

  existing.push(yesRule, noRule);
  sheet.setConditionalFormatRules(existing);
}

/**
 * Styles an individual Certificate Downloaded cell (Green for YES, Yellow for NO).
 */
function styleDownloadStatusCell_(cell, isDownloaded) {
  cell
    .setValue(isDownloaded ? "YES" : "NO")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setFontWeight("bold")
    .setBackground(isDownloaded ? "#dcfce7" : "#fef9c3")
    .setFontColor(isDownloaded ? "#166534" : "#854d0e");
}

/**
 * Merges newly downloaded CPD names without duplicates.
 */
function mergeDownloadedList_(existingText, incomingList) {
  const items = [];
  const seen = {};

  function addItem(label) {
    const clean = String(label || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!seen[key]) {
      seen[key] = true;
      items.push(clean);
    }
  }

  if (existingText) {
    String(existingText).split(",").forEach(addItem);
  }

  if (Array.isArray(incomingList)) {
    incomingList.forEach(addItem);
  } else if (incomingList) {
    String(incomingList).split(",").forEach(addItem);
  }

  return items.join(", ");
}

/**
 * Inserts a missing column cleanly right after an anchor header (without losing
 * any existing row data).
 */
function ensureColumnAfter_(sheet, anchorHeader, newHeader) {
  const colMap = getColumnMap_(sheet);
  if (colMap[newHeader]) return false;

  const anchorCol = colMap[anchorHeader];
  if (anchorCol) {
    sheet.insertColumnAfter(anchorCol);
    const insertedCol = anchorCol + 1;
    styleHeaderCell_(sheet.getRange(1, insertedCol), newHeader);
    sheet.setColumnWidth(insertedCol, COLUMN_WIDTHS[newHeader] || 220);
    return true;
  }

  // Fallback: append at the end if anchor was manually removed
  const nextCol = sheet.getLastColumn() + 1;
  styleHeaderCell_(sheet.getRange(1, nextCol), newHeader);
  sheet.setColumnWidth(nextCol, COLUMN_WIDTHS[newHeader] || 220);
  return true;
}

/**
 * Ensures the target sheet exists with all headers and clean formatting.
 * Returns { sheet, colMap }.
 */
function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setFontWeight("bold")
      .setFontColor("#ffffff")
      .setBackground("#b91c1c")
      .setHorizontalAlignment("center")
      .setVerticalAlignment("middle")
      .setWrap(true);
    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 34);

    HEADERS.forEach(function (h, idx) {
      sheet.setColumnWidth(idx + 1, COLUMN_WIDTHS[h] || 200);
    });

    const freshMap = getColumnMap_(sheet);
    ensureDownloadConditionalFormatting_(sheet, freshMap["Certificate Downloaded"]);
    return { sheet: sheet, colMap: freshMap };
  }

  // Safe incremental migration for existing sheets (zero data loss)
  var migrated = false;
  if (ensureColumnAfter_(sheet, "Personal Email ID", "Contact Number")) {
    migrated = true;
  }
  if (ensureColumnAfter_(sheet, "S2 CPD 2 Link (SEL 2.0 & AI)", "S2 CPD 3 Link (AI Foundations & Student Spaces)")) {
    migrated = true;
  }
  if (ensureColumnAfter_(sheet, "S2 CPD 3 Link (AI Foundations & Student Spaces)", "Feedback")) {
    migrated = true;
  }

  // Ensure any remaining missing standard headers exist at the end
  var colMap = getColumnMap_(sheet);
  HEADERS.forEach(function (h) {
    if (!colMap[h]) {
      const nextCol = sheet.getLastColumn() + 1;
      styleHeaderCell_(sheet.getRange(1, nextCol), h);
      sheet.setColumnWidth(nextCol, COLUMN_WIDTHS[h] || 200);
      migrated = true;
      colMap = getColumnMap_(sheet);
    }
  });

  if (migrated) {
    ensureDownloadConditionalFormatting_(sheet, colMap["Certificate Downloaded"]);
  }

  return { sheet: sheet, colMap: colMap };
}

/**
 * Health check endpoint — open Web App URL in a browser to verify deployment.
 */
function doGet() {
  const ctx = getOrCreateSheet_();
  const nextRow = getNextEmptyRow_(ctx.sheet, ctx.colMap);
  return ContentService.createTextOutput(
    JSON.stringify({
      status: "ok",
      service: "CPD Certificate Portal Response Logger",
      sheet: SHEET_NAME,
      columns: Object.keys(ctx.colMap).length,
      nextEmptyRow: nextRow,
      hasActiveFilter: Boolean(ctx.sheet.getFilter()),
      timestamp: Utilities.formatDate(new Date(), TIMEZONE, "dd-MM-yyyy hh:mm:ss a")
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Handles two actions from the portal:
 *  - "submit" (default): Atomically writes a complete new row (including Contact Number
 *                        as plain text) to the exact next empty row.
 *  - "downloaded": Finds the teacher's latest matching row (by Email + Name), sets
 *                  Certificate Downloaded = "YES" (Green), and records which exact CPD
 *                  certificate(s) were downloaded.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const ctx = getOrCreateSheet_();
    const sheet = ctx.sheet;
    const colMap = ctx.colMap;
    const action = String(data.action || "submit").toLowerCase();

    const nameCol = colMap["Name of Educator"] || 2;
    const emailCol = colMap["Personal Email ID"] || 4;
    const contactCol = colMap["Contact Number"] || 5;
    const statusCol = colMap["Certificate Downloaded"];
    const listCol = colMap["Downloaded CPD Certificates"];

    // Action 1: Mark teacher's latest submission row as Certificate Downloaded = YES
    if (action === "downloaded") {
      const targetEmail = String(data.email || "").trim().toLowerCase();
      const targetName = String(data.name || "").trim().toLowerCase();
      const lastRow = sheet.getLastRow();

      if (lastRow >= 2 && (targetEmail || targetName)) {
        const readWidth = Math.max(nameCol, emailCol);
        const rows = sheet.getRange(2, 1, lastRow - 1, readWidth).getValues();

        for (var i = rows.length - 1; i >= 0; i--) {
          const rowName = String(rows[i][nameCol - 1] || "").trim().toLowerCase();
          const rowEmail = String(rows[i][emailCol - 1] || "").trim().toLowerCase();
          const emailMatch = targetEmail && rowEmail === targetEmail;
          const nameMatch = targetName && rowName === targetName;

          if ((targetEmail && targetName && emailMatch && nameMatch) || (!targetName && emailMatch) || (!targetEmail && nameMatch)) {
            const matchedRowNum = i + 2;
            var merged = "";
            if (statusCol) {
              styleDownloadStatusCell_(sheet.getRange(matchedRowNum, statusCol), true);
            }
            if (listCol) {
              const listCell = sheet.getRange(matchedRowNum, listCol);
              merged = mergeDownloadedList_(listCell.getValue(), data.downloadedCpds);
              listCell.setValue(merged).setVerticalAlignment("middle").setWrap(true);
            }

            SpreadsheetApp.flush();
            return ContentService.createTextOutput(
              JSON.stringify({
                status: "updated",
                certificateDownloaded: "YES",
                downloadedCpds: merged,
                rowNumber: matchedRowNum
              })
            ).setMimeType(ContentService.MimeType.JSON);
          }
        }
      }

      return ContentService.createTextOutput(
        JSON.stringify({
          status: "not_found",
          message: "No matching submission row found to mark as downloaded."
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // Action 2 (default): "submit" — atomically write a brand-new row at exact next empty row
    const timestamp = Utilities.formatDate(new Date(), TIMEZONE, "dd-MM-yyyy hh:mm:ss a");
    const links = data.links || {};
    const contactValue = String(data.contact || data.phone || "").trim();

    const gradesValue = Array.isArray(data.grades)
      ? data.grades.join(", ")
      : String(data.grades || "");

    const completedList = Array.isArray(data.completedCpds)
      ? data.completedCpds.join(", ")
      : String(data.completedCpds || "");

    const isDownloaded = Boolean(data.certificateDownloaded);
    const downloadedList = mergeDownloadedList_("", data.downloadedCpds);

    const targetRowNum = getNextEmptyRow_(sheet, colMap);
    if (targetRowNum > sheet.getMaxRows()) {
      sheet.insertRowsAfter(sheet.getMaxRows(), 100);
    }

    const totalCols = Math.max(sheet.getLastColumn(), HEADERS.length);
    const rowValues = new Array(totalCols).fill("");

    function setByHeader(headerName, value) {
      const col = colMap[headerName];
      if (col && col <= totalCols) {
        rowValues[col - 1] = value;
      }
    }

    setByHeader("Timestamp (IST)", timestamp);
    setByHeader("Name of Educator", String(data.name || "").trim());
    setByHeader("School Name", String(data.school || "").trim());
    setByHeader("Personal Email ID", String(data.email || "").trim());
    setByHeader("Contact Number", contactValue);
    setByHeader("Grades Taught", gradesValue);
    setByHeader("Consent Given", data.consent ? "Yes" : "No");
    setByHeader("Completed CPDs Count", Number(data.completedCount || 0));
    setByHeader("Completed CPD Sessions", completedList);
    setByHeader("S1 CPD 1 Link (NEP 2020 & SDGs)", String(links["s1-cpd1"] || data.s1Cpd1Link || "").trim());
    setByHeader("S1 CPD 2 Link (Classroom Planning)", String(links["s1-cpd2"] || data.s1Cpd2Link || "").trim());
    setByHeader("S1 CPD 3 Link (Socio-Emotional Learning)", String(links["s1-cpd3"] || data.s1Cpd3Link || "").trim());
    setByHeader("S2 CPD 1 Link (Creative Thinking & AI)", String(links["s2-cpd1"] || data.s2Cpd1Link || "").trim());
    setByHeader("S2 CPD 2 Link (SEL 2.0 & AI)", String(links["s2-cpd2"] || data.s2Cpd2Link || "").trim());
    setByHeader("S2 CPD 3 Link (AI Foundations & Student Spaces)", String(links["s2-cpd3"] || data.s2Cpd3Link || "").trim());
    setByHeader("Feedback", String(data.feedback || "").trim());
    setByHeader("Best Practices (Optional)", String(data.bestPractices || "").trim());
    setByHeader("Gallery Link (Optional)", String(data.gallery || "").trim());
    setByHeader("Certificate Downloaded", isDownloaded ? "YES" : "NO");
    setByHeader("Downloaded CPD Certificates", downloadedList);

    // Pre-format ONLY targetRowNum's Contact Number cell as plain text BEFORE writing
    // so "+91..." or leading 0 never turns into a formula error, and NEVER touches any other row!
    if (contactCol) {
      sheet.getRange(targetRowNum, contactCol).setNumberFormat("@");
    }

    // Write the entire submission row atomically in a single operation
    sheet.getRange(targetRowNum, 1, 1, totalCols).setValues([rowValues]);

    // Style the Certificate Downloaded cell on that exact same targetRowNum
    if (statusCol) {
      styleDownloadStatusCell_(sheet.getRange(targetRowNum, statusCol), isDownloaded);
    }

    // Commit immediately before releasing lock so consecutive submissions always see targetRowNum
    SpreadsheetApp.flush();

    return ContentService.createTextOutput(
      JSON.stringify({
        status: "success",
        timestamp: timestamp,
        contact: contactValue,
        certificateDownloaded: isDownloaded ? "YES" : "NO",
        downloadedCpds: downloadedList,
        rowNumber: targetRowNum
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        status: "error",
        message: err && err.message ? err.message : String(err)
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
