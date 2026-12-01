import { CategorySettings, SheetDataResponse, Transaction, AddTransactionPayload } from '../types';

const STORAGE_KEY_WEB_APP_URL = 'gas_tracker_webapp_url';
const STORAGE_KEY_CUSTOM_DATA = 'gas_tracker_local_cache';

// Realistic initial demo data so the UI has immediate rich presence
const INITIAL_DEMO_CATEGORIES: CategorySettings = {
  income: ['Salary', 'Freelance Consulting', 'Stock Dividends', 'Rental Income', 'Reimbursements', 'Other Income'],
  expense: [
    'Rent & Utilities',
    'Groceries & Dining',
    'Transportation & Fuel',
    'Tech & Subscriptions',
    'Health & Wellness',
    'Entertainment & Leisure',
    'Home & Supplies',
    'Personal & Shopping'
  ]
};

const INITIAL_DEMO_RECORDS: Transaction[] = [
  {
    id: 'demo-1',
    timestamp: '2026-09-24T08:15:00.000Z',
    date: '2026-09-24',
    type: 'Expense',
    category: 'Groceries & Dining',
    amount: 68.45,
    note: 'Weekly organic produce & pantry restock'
  },
  {
    id: 'demo-2',
    timestamp: '2026-09-23T14:30:00.000Z',
    date: '2026-09-23',
    type: 'Expense',
    category: 'Transportation & Fuel',
    amount: 45.00,
    note: 'Electric vehicle charging & toll pass'
  },
  {
    id: 'demo-3',
    timestamp: '2026-09-22T09:00:00.000Z',
    date: '2026-09-22',
    type: 'Income',
    category: 'Freelance Consulting',
    amount: 1450.00,
    note: 'Q3 UI Architecture Milestone payment'
  },
  {
    id: 'demo-4',
    timestamp: '2026-09-20T19:45:00.000Z',
    date: '2026-09-20',
    type: 'Expense',
    category: 'Tech & Subscriptions',
    amount: 29.99,
    note: 'Cloud infrastructure & dev tool renewals'
  },
  {
    id: 'demo-5',
    timestamp: '2026-09-18T12:00:00.000Z',
    date: '2026-09-18',
    type: 'Expense',
    category: 'Health & Wellness',
    amount: 85.00,
    note: 'Monthly climbing gym membership'
  },
  {
    id: 'demo-6',
    timestamp: '2026-09-15T09:00:00.000Z',
    date: '2026-09-15',
    type: 'Income',
    category: 'Salary',
    amount: 4200.00,
    note: 'Bi-weekly base direct deposit'
  },
  {
    id: 'demo-7',
    timestamp: '2026-09-10T16:20:00.000Z',
    date: '2026-09-10',
    type: 'Expense',
    category: 'Rent & Utilities',
    amount: 1650.00,
    note: 'Apartment monthly lease & gigabit fiber'
  },
  {
    id: 'demo-8',
    timestamp: '2026-09-08T18:30:00.000Z',
    date: '2026-09-08',
    type: 'Expense',
    category: 'Entertainment & Leisure',
    amount: 54.20,
    note: 'Concert ticket & refreshments'
  },
  {
    id: 'demo-9',
    timestamp: '2026-09-05T11:15:00.000Z',
    date: '2026-09-05',
    type: 'Income',
    category: 'Stock Dividends',
    amount: 180.50,
    note: 'Quarterly index fund distribution'
  }
];

export function getSavedWebAppUrl(): string {
  try {
    return localStorage.getItem(STORAGE_KEY_WEB_APP_URL) || '';
  } catch {
    return '';
  }
}

export function saveWebAppUrl(url: string): void {
  try {
    if (url) {
      localStorage.setItem(STORAGE_KEY_WEB_APP_URL, url.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_WEB_APP_URL);
    }
  } catch {
    // ignore local storage error
  }
}

export function getLocalCachedData(): { categories: CategorySettings; records: Transaction[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_DATA);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }
  return {
    categories: INITIAL_DEMO_CATEGORIES,
    records: INITIAL_DEMO_RECORDS
  };
}

export function saveLocalCachedData(categories: CategorySettings, records: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CUSTOM_DATA, JSON.stringify({ categories, records }));
  } catch {
    // ignore
  }
}

/**
 * Fetch all categories and historical records from Google Apps Script Web App
 */
export async function fetchSheetData(webAppUrl?: string): Promise<SheetDataResponse> {
  const url = webAppUrl || getSavedWebAppUrl();

  // If no URL provided, return demo data
  if (!url) {
    const cached = getLocalCachedData();
    return {
      status: 'success',
      categories: cached.categories,
      records: cached.records
    };
  }

  // Ensure clean target URL
  const fetchUrl = new URL(url);
  fetchUrl.searchParams.set('action', 'getData');
  fetchUrl.searchParams.set('t', Date.now().toString()); // prevent browser caching

  try {
    const response = await fetch(fetchUrl.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Network response was not ok (HTTP ${response.status})`);
    }

    const json = await response.json();

    if (json.status === 'error') {
      throw new Error(json.message || 'Error returned from Google Sheets script');
    }

    const categories: CategorySettings = {
      income: Array.isArray(json.categories?.income) && json.categories.income.length > 0
        ? json.categories.income
        : INITIAL_DEMO_CATEGORIES.income,
      expense: Array.isArray(json.categories?.expense) && json.categories.expense.length > 0
        ? json.categories.expense
        : INITIAL_DEMO_CATEGORIES.expense
    };

    const records: Transaction[] = Array.isArray(json.records) ? json.records : [];

    // Save to local cache
    saveLocalCachedData(categories, records);

    return {
      status: 'success',
      categories,
      records
    };
  } catch (err: any) {
    console.warn('Failed to fetch from Google Apps Script, falling back to cache:', err);
    throw err;
  }
}

/**
 * Submit a new transaction to the Google Apps Script Web App
 * Uses POST with text/plain to avoid CORS preflight, with fallback to GET if needed.
 */
export async function addTransactionToSheet(
  payload: AddTransactionPayload,
  webAppUrl?: string
): Promise<Transaction> {
  const url = webAppUrl || getSavedWebAppUrl();
  const now = new Date();

  const fullNote = payload.tabungName && !payload.note.includes(payload.tabungName)
    ? (payload.note ? `${payload.note} [Tabung: ${payload.tabungName}]` : `[Tabung: ${payload.tabungName}]`)
    : (payload.note || '');

  const newRecord: Transaction = {
    id: 'tx_' + Date.now(),
    timestamp: now.toISOString(),
    date: payload.date || now.toISOString().split('T')[0],
    type: payload.type,
    category: payload.category,
    amount: Number(payload.amount),
    note: fullNote,
    tabungId: payload.tabungId,
    tabungName: payload.tabungName
  };

  // If in demo mode or no URL configured, save to local cache
  if (!url) {
    const cached = getLocalCachedData();
    const updatedRecords = [newRecord, ...cached.records];
    saveLocalCachedData(cached.categories, updatedRecords);
    return newRecord;
  }

  // Attempt 1: POST request with text/plain (CORS friendly in Google Apps Script)
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      try {
        const resJson = await response.json();
        if (resJson.status === 'success' && resJson.record) {
          return {
            ...newRecord,
            ...resJson.record
          };
        }
      } catch {
        // response ok, return newRecord
      }
      return newRecord;
    }
  } catch (postError) {
    console.warn('POST failed or blocked by CORS, trying GET query fallback:', postError);
  }

  // Attempt 2: Fallback GET request with URL query parameters
  try {
    const getUrl = new URL(url);
    getUrl.searchParams.set('action', 'add');
    getUrl.searchParams.set('date', payload.date);
    getUrl.searchParams.set('type', payload.type);
    getUrl.searchParams.set('category', payload.category);
    getUrl.searchParams.set('amount', payload.amount.toString());
    getUrl.searchParams.set('note', payload.note || '');
    getUrl.searchParams.set('t', Date.now().toString());

    const getRes = await fetch(getUrl.toString());
    if (getRes.ok) {
      const getJson = await getRes.json();
      if (getJson.status === 'success') {
        return newRecord;
      }
    }
  } catch (getError) {
    console.error('Fallback GET also failed:', getError);
    throw new Error('Could not connect to Google Apps Script. Please verify your Web App URL and deployment permissions (Who has access: Anyone).');
  }

  return newRecord;
}
