/**
 * CorroMap suggestions → Google Sheet
 *
 * Setup (5 minutes):
 * 1. Create a new Google Sheet (e.g. "CorroMap suggestions").
 * 2. Extensions → Apps Script. Delete what is there and paste this whole file.
 * 3. Change SECRET below to any long random text. Save.
 * 4. Deploy → New deployment → type "Web app".
 *      Execute as: Me
 *      Who has access: Anyone
 *    Click Deploy, allow the permissions, and copy the Web app URL (ends in /exec).
 * 5. In Vercel → Settings → Environment Variables add:
 *      SHEET_WEBHOOK_URL = the /exec URL
 *      SHEET_SECRET      = the same SECRET as below
 *    Then redeploy the site.
 *
 * Each suggestion becomes one row in the "Suggestions" tab. Only you can see the sheet.
 * If you edit this script later, use Deploy → Manage deployments → Edit → New version (the URL stays the same).
 */
const SECRET = "change-this-to-a-long-random-text";
const HEADERS = ["Time (Pakistan)", "Type", "Suggestion", "Name", "What they were looking at", "City", "Country", "Status"];

function doPost(e) {
  let d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || "{}"); } catch (err) { return out_({ ok: false, error: "bad json" }); }
  if (d.secret !== SECRET) return out_({ ok: false, error: "wrong secret" });

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName("Suggestions") || ss.insertSheet("Suggestions");
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.setColumnWidth(3, 420);
  }
  const t = d.time ? new Date(d.time) : new Date();
  const when = Utilities.formatDate(t, "Asia/Karachi", "dd MMM yyyy, HH:mm");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sh.appendRow([when, safe_(d.kind), safe_(d.text), safe_(d.name), safe_(d.context), safe_(d.city), safe_(d.country), "New"]);
  } finally {
    lock.releaseLock();
  }
  return out_({ ok: true });
}

// Stops text like "=IMPORTXML(...)" from being run as a spreadsheet formula.
function safe_(v) {
  const s = String(v == null ? "" : v).slice(0, 1000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
