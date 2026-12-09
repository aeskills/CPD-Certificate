/**
 * Google Apps Script — CPD Certificate Generation Portal Response Logger
 *
 * SETUP / UPDATE INSTRUCTIONS:
 * 1. Open your Google Sheet where teacher responses are saved.
 * 2. Go to Extensions -> Apps Script.
 * 3. Delete any existing code in Code.gs and paste this entire file.
 * 4. Click Save (Ctrl+S).
 * 5. (Optional) Select "setupSheet" in the toolbar function dropdown and click Run
 *    once to immediately insert the new "Contact Number" column (Column E) cleanly
 *    without losing any existing teacher rows.
 * 6. Update your existing deployment (recommended — keeps the same Web App URL):
 *      - Click Deploy -> Manage deployments -> Edit (pencil icon)
 *      - Version: "New version" -> Click Deploy
 *    (Or for a fresh deployment: Deploy -> New deployment -> Web app ->
 *     Execute as: Me | Who has access: Anyone -> Copy the /exec URL into
 *     GOOGLE_SCRIPT_URL in js/script.js)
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
  "Best Practices (Optional)",
  "Gallery Link (Optional)",
  "Certificate Downloaded",
  "Downloaded CPD Certificates"
];

const CONTACT_COL = 5;          // Column E ("Contact Number" — stored as plain text so +91 / leading 0 stay intact)
const DOWNLOAD_STATUS_COL = 17; // Column Q ("Certificate Downloaded": YES Green / NO Yellow)
const DOWNLOAD_LIST_COL = 18;   // Column R ("Downloaded CPD Certificates": e.g. SERIES 1 CPD 1, SERIES 2 CPD 1)

/**
 * Manual helper — select "setupSheet" in Apps Script and click Run to immediately
 * create or safely migrate the "CPD Responses" sheet with the Contact Number column.
 */
function setupSheet() {
  getOrCreateSheet_();
}

/**
 * Applies Green (YES) and Yellow (NO) conditional formatting rules on the
 * "Certificate Downloaded" column.
 */
function ensureDownloadConditionalFormatting_(sheet) {
  const colRange = sheet.getRange(2, DOWNLOAD_STATUS_COL, Math.max(sheet.getMaxRows() - 1, 999), 1);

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

  const existing = sheet.getConditionalFormatRules().filter(function (rule) {
    const ranges = rule.getRanges();
    return !ranges.some(function (r) {
      const col = r.getColumn();
      return col === DOWNLOAD_STATUS_COL || col === DOWNLOAD_STATUS_COL - 1;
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
 * Merges newly downloaded CPD names with any already recorded in Column R without duplicates.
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
 * Ensures the target sheet exists with formatted header row, plain-text Contact Number
 * column (including safe migration for existing 17-column sheets), and conditional formatting.
 */
function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  const widths = [
    170, // A: Timestamp (IST)
    200, // B: Name of Educator
    240, // C: School Name
    220, // D: Personal Email ID
    165, // E: Contact Number
    200, // F: Grades Taught
    110, // G: Consent Given
    120, // H: Completed CPDs Count
    230, // I: Completed CPD Sessions
    260, // J: S1 CPD 1 Link
    260, // K: S1 CPD 2 Link
    260, // L: S1 CPD 3 Link
    260, // M: S2 CPD 1 Link
    260, // N: S2 CPD 2 Link
    280, // O: Best Practices (Optional)
    240, // P: Gallery Link (Optional)
    165, // Q: Certificate Downloaded
    250  // R: Downloaded CPD Certificates
  ];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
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

    widths.forEach(function (w, idx) {
      sheet.setColumnWidth(idx + 1, w);
    });

    sheet.getRange(2, CONTACT_COL, Math.max(sheet.getMaxRows() - 1, 999), 1).setNumberFormat("@");
    ensureDownloadConditionalFormatting_(sheet);
  } else {
    // Safely migrate an existing 17-column sheet by inserting "Contact Number" at Column E
    const existingHeaders = sheet
      .getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1))
      .getValues()[0]
      .map(function (h) {
        return String(h || "").trim();
      });

    if (existingHeaders.indexOf("Contact Number") === -1) {
      sheet.insertColumnAfter(CONTACT_COL - 1);
      styleHeaderCell_(sheet.getRange(1, CONTACT_COL), "Contact Number");
      sheet.setColumnWidth(CONTACT_COL, widths[CONTACT_COL - 1]);
      sheet.getRange(2, CONTACT_COL, Math.max(sheet.getMaxRows() - 1, 999), 1).setNumberFormat("@");
      ensureDownloadConditionalFormatting_(sheet);
    }

    // Add any missing trailing headers if sheet has fewer columns than expected
    if (sheet.getLastColumn() < HEADERS.length) {
      for (var col = sheet.getLastColumn() + 1; col <= HEADERS.length; col++) {
        styleHeaderCell_(sheet.getRange(1, col), HEADERS[col - 1]);
        sheet.setColumnWidth(col, widths[col - 1] || 200);
      }
      ensureDownloadConditionalFormatting_(sheet);
    }
  }

  return sheet;
}

/**
 * Health check endpoint — open Web App URL in a browser to verify deployment.
 */
function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      status: "ok",
      service: "CPD Certificate Portal Response Logger",
      sheet: SHEET_NAME,
      columns: HEADERS.length,
      timestamp: Utilities.formatDate(new Date(), TIMEZONE, "dd-MM-yyyy hh:mm:ss a")
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Handles two actions from the portal:
 *  - "submit" (default): Appends a new timestamped row (including Contact Number) with
 *                        Certificate Downloaded = "NO" (Yellow)
 *  - "downloaded": Finds the teacher's latest matching row (by Email + Name), sets
 *                  Certificate Downloaded = "YES" (Green), and records which exact CPD
 *                  certificate(s) were downloaded in "Downloaded CPD Certificates".
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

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

    const sheet = getOrCreateSheet_();
    const action = String(data.action || "submit").toLowerCase();

    // Update latest matching row when teacher clicks Download Certificate or Download All
    if (action === "downloaded") {
      const targetEmail = String(data.email || "").trim().toLowerCase();
      const targetName = String(data.name || "").trim().toLowerCase();
      const lastRow = sheet.getLastRow();

      if (lastRow >= 2 && (targetEmail || targetName)) {
        const rows = sheet.getRange(2, 2, lastRow - 1, 3).getValues(); // Cols B (Name), C (School), D (Email)
        for (var i = rows.length - 1; i >= 0; i--) {
          const rowName = String(rows[i][0] || "").trim().toLowerCase();
          const rowEmail = String(rows[i][2] || "").trim().toLowerCase();
          const emailMatch = targetEmail && rowEmail === targetEmail;
          const nameMatch = targetName && rowName === targetName;

          if ((targetEmail && targetName && emailMatch && nameMatch) || (!targetName && emailMatch) || (!targetEmail && nameMatch)) {
            const matchedRowNum = i + 2;
            const statusCell = sheet.getRange(matchedRowNum, DOWNLOAD_STATUS_COL);
            const listCell = sheet.getRange(matchedRowNum, DOWNLOAD_LIST_COL);

            styleDownloadStatusCell_(statusCell, true);
            const merged = mergeDownloadedList_(listCell.getValue(), data.downloadedCpds);
            listCell.setValue(merged).setVerticalAlignment("middle").setWrap(true);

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

    // Default action: "submit" — append new timestamped row with Certificate Downloaded = "NO" (Yellow)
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

    const row = [
      timestamp,
      String(data.name || "").trim(),
      String(data.school || "").trim(),
      String(data.email || "").trim(),
      "", // Contact Number written right below as plain text so "+91..." never triggers formula parsing
      gradesValue,
      data.consent ? "Yes" : "No",
      Number(data.completedCount || 0),
      completedList,
      String(links["s1-cpd1"] || data.s1Cpd1Link || "").trim(),
      String(links["s1-cpd2"] || data.s1Cpd2Link || "").trim(),
      String(links["s1-cpd3"] || data.s1Cpd3Link || "").trim(),
      String(links["s2-cpd1"] || data.s2Cpd1Link || "").trim(),
      String(links["s2-cpd2"] || data.s2Cpd2Link || "").trim(),
      String(data.bestPractices || "").trim(),
      String(data.gallery || "").trim(),
      isDownloaded ? "YES" : "NO",
      downloadedList
    ];

    sheet.appendRow(row);
    const newRowNum = sheet.getLastRow();
    sheet.getRange(newRowNum, CONTACT_COL).setNumberFormat("@").setValue(contactValue);
    styleDownloadStatusCell_(sheet.getRange(newRowNum, DOWNLOAD_STATUS_COL), isDownloaded);

    return ContentService.createTextOutput(
      JSON.stringify({
        status: "success",
        timestamp: timestamp,
        contact: contactValue,
        certificateDownloaded: isDownloaded ? "YES" : "NO",
        downloadedCpds: downloadedList,
        rowNumber: newRowNum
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
