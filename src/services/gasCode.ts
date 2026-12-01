export const GOOGLE_SHEET_ID = '17WFt_7EIjtuyVUnwl1e61Zh5dIP3oC9kfD1uS9T6Buw';

export const APPS_SCRIPT_CODE = `/**
 * Google Apps Script for Personal Income and Expense Tracker
 * Target Google Sheet ID: 17WFt_7EIjtuyVUnwl1e61Zh5dIP3oC9kfD1uS9T6Buw
 *
 * Tab 1: "Data" (Columns: Timestamp, Date, Type, Category, Amount, Note)
 * Tab 2: "Settings" (Column A: Income Categories, Column B: Expences Categories)
 */

const SHEET_ID = '17WFt_7EIjtuyVUnwl1e61Zh5dIP3oC9kfD1uS9T6Buw';
const DATA_TAB_NAME = 'Data';
const SETTINGS_TAB_NAME = 'Settings';

/**
 * Handle HTTP GET Requests
 * Supports:
 * - Fetching all categories & historical data: GET ?action=getData (or default GET)
 * - Fallback transaction submission: GET ?action=add&date=...&type=...&category=...&amount=...&note=...
 */
function doGet(e) {
  try {
    const params = e ? e.parameter : {};
    const action = params.action || 'getData';

    if (action === 'add') {
      return handleAddRecord(params);
    }

    return handleGetData();
  } catch (err) {
    return createJsonResponse({
      status: 'error',
      message: err.toString()
    });
  }
}

/**
 * Handle HTTP POST Requests
 * Receives form submissions from the web app
 */
function doPost(e) {
  try {
    let payload = {};

    if (e && e.postData && e.postData.contents) {
      try {
        payload = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        payload = e.parameter || {};
      }
    } else if (e && e.parameter) {
      payload = e.parameter;
    }

    return handleAddRecord(payload);
  } catch (err) {
    return createJsonResponse({
      status: 'error',
      message: err.toString()
    });
  }
}

/**
 * Reads settings and past transaction records
 */
function handleGetData() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  
  // 1. Read Categories from Settings Tab
  let settingsSheet = ss.getSheetByName(SETTINGS_TAB_NAME);
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet(SETTINGS_TAB_NAME);
    settingsSheet.appendRow(['Income Categories', 'Expences Categories']);
    settingsSheet.appendRow(['Salary', 'Rent / Mortgage']);
    settingsSheet.appendRow(['Freelance', 'Food & Dining']);
    settingsSheet.appendRow(['Investments', 'Transportation']);
    settingsSheet.appendRow(['Other Income', 'Utilities']);
    settingsSheet.appendRow(['', 'Entertainment']);
    settingsSheet.appendRow(['', 'Healthcare']);
  }

  const incomeCategories = [];
  const expenseCategories = [];

  const settingsLastRow = settingsSheet.getLastRow();
  if (settingsLastRow > 1) {
    const settingsData = settingsSheet.getRange(2, 1, settingsLastRow - 1, 2).getValues();
    for (let i = 0; i < settingsData.length; i++) {
      const incVal = settingsData[i][0] ? String(settingsData[i][0]).trim() : '';
      const expVal = settingsData[i][1] ? String(settingsData[i][1]).trim() : '';
      if (incVal && !incomeCategories.includes(incVal)) {
        incomeCategories.push(incVal);
      }
      if (expVal && !expenseCategories.includes(expVal)) {
        expenseCategories.push(expVal);
      }
    }
  }

  // Fallbacks if columns were empty
  if (incomeCategories.length === 0) {
    incomeCategories.push('Salary', 'Freelance', 'Investments', 'Other');
  }
  if (expenseCategories.length === 0) {
    expenseCategories.push('Housing', 'Food & Dining', 'Transportation', 'Utilities', 'Entertainment', 'Shopping', 'Healthcare', 'Other');
  }

  // 2. Read Historical Records from Data Tab
  let dataSheet = ss.getSheetByName(DATA_TAB_NAME);
  if (!dataSheet) {
    dataSheet = ss.insertSheet(DATA_TAB_NAME);
    dataSheet.appendRow(['Timestamp', 'Date', 'Type', 'Category', 'Amount', 'Note']);
  }

  const records = [];
  const dataLastRow = dataSheet.getLastRow();

  if (dataLastRow > 1) {
    // Columns: Timestamp(0), Date(1), Type(2), Category(3), Amount(4), Note(5)
    const rawRows = dataSheet.getRange(2, 1, dataLastRow - 1, 6).getValues();
    for (let i = 0; i < rawRows.length; i++) {
      const row = rawRows[i];
      // Skip completely empty rows
      if (!row[1] && !row[2] && !row[4]) continue;

      let ts = row[0];
      if (ts instanceof Date) {
        ts = ts.toISOString();
      } else {
        ts = ts ? String(ts) : new Date().toISOString();
      }

      let dateVal = row[1];
      if (dateVal instanceof Date) {
        dateVal = Utilities.formatDate(dateVal, Session.getScriptTimeZone() || 'GMT', 'yyyy-MM-dd');
      } else {
        dateVal = String(dateVal || '');
      }

      const typeVal = String(row[2] || 'Expense');
      const catVal = String(row[3] || 'Other');
      const amountVal = Number(row[4]) || 0;
      const noteVal = String(row[5] || '');

      records.push({
        id: 'row_' + (i + 2),
        timestamp: ts,
        date: dateVal,
        type: typeVal,
        category: catVal,
        amount: amountVal,
        note: noteVal
      });
    }
  }

  return createJsonResponse({
    status: 'success',
    categories: {
      income: incomeCategories,
      expense: expenseCategories
    },
    records: records
  });
}

/**
 * Adds a new record row to Data tab
 */
function handleAddRecord(payload) {
  if (!payload || !payload.amount) {
    return createJsonResponse({
      status: 'error',
      message: 'Invalid payload: amount is required'
    });
  }

  const ss = SpreadsheetApp.openById(SHEET_ID);
  let dataSheet = ss.getSheetByName(DATA_TAB_NAME);
  if (!dataSheet) {
    dataSheet = ss.insertSheet(DATA_TAB_NAME);
    dataSheet.appendRow(['Timestamp', 'Date', 'Type', 'Category', 'Amount', 'Note']);
  }

  const now = new Date();
  const timestampStr = Utilities.formatDate(now, Session.getScriptTimeZone() || 'GMT', 'yyyy-MM-dd HH:mm:ss');
  const dateStr = payload.date || Utilities.formatDate(now, Session.getScriptTimeZone() || 'GMT', 'yyyy-MM-dd');
  const typeStr = payload.type || 'Expense';
  const categoryStr = payload.category || 'Other';
  const amountNum = parseFloat(payload.amount) || 0;
  const noteStr = payload.note || '';

  // Append new transaction to the Data tab
  dataSheet.appendRow([timestampStr, dateStr, typeStr, categoryStr, amountNum, noteStr]);

  return createJsonResponse({
    status: 'success',
    message: 'Transaction saved to Google Sheet',
    record: {
      timestamp: now.toISOString(),
      date: dateStr,
      type: typeStr,
      category: categoryStr,
      amount: amountNum,
      note: noteStr
    }
  });
}

/**
 * Returns JSON response with proper ContentService mime-type.
 * Google Apps Script web apps automatically serve permissive CORS headers
 * when accessed via public URL.
 */
function createJsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * One-time setup utility to verify or prepare tab headers
 */
function initialSetup() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  
  // Setup Data sheet
  let dataSheet = ss.getSheetByName(DATA_TAB_NAME);
  if (!dataSheet) {
    dataSheet = ss.insertSheet(DATA_TAB_NAME);
  }
  if (dataSheet.getLastRow() === 0) {
    dataSheet.appendRow(['Timestamp', 'Date', 'Type', 'Category', 'Amount', 'Note']);
    dataSheet.getRange('A1:F1').setFontWeight('bold').setBackground('#f1f5f9');
  }

  // Setup Settings sheet
  let settingsSheet = ss.getSheetByName(SETTINGS_TAB_NAME);
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet(SETTINGS_TAB_NAME);
  }
  if (settingsSheet.getLastRow() === 0) {
    settingsSheet.appendRow(['Income Categories', 'Expences Categories']);
    settingsSheet.getRange('A1:B1').setFontWeight('bold').setBackground('#f1f5f9');
    settingsSheet.appendRow(['Salary', 'Housing']);
    settingsSheet.appendRow(['Freelance', 'Food & Groceries']);
    settingsSheet.appendRow(['Investments', 'Transportation']);
    settingsSheet.appendRow(['Side Hustle', 'Utilities']);
    settingsSheet.appendRow(['Gifts', 'Entertainment']);
    settingsSheet.appendRow(['Other Income', 'Healthcare']);
    settingsSheet.appendRow(['', 'Personal Care']);
    settingsSheet.appendRow(['', 'Education']);
    settingsSheet.appendRow(['', 'Other Expenses']);
  }
  
  Logger.log('Setup completed successfully for Sheet: ' + SHEET_ID);
}
`;
