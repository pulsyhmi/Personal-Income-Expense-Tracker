import { Tabung } from '../types';

export const STORAGE_KEY_TABUNGS = 'gas_tracker_tabungs';
export const STORAGE_KEY_GENERAL_AMOUNT = 'gas_tracker_general_amount';

export const INITIAL_DEFAULT_TABUNGS: Tabung[] = [
  {
    id: 'tabung-makan',
    name: 'Tabung Makan Bulanan',
    currentBalance: 600.0,
    initialAllocation: 600.0,
    color: 'amber',
    icon: 'Utensils',
    createdAt: new Date().toISOString()
  },
  {
    id: 'tabung-dating',
    name: 'Tabung Dating & Leisure',
    currentBalance: 250.0,
    initialAllocation: 250.0,
    color: 'rose',
    icon: 'Heart',
    createdAt: new Date().toISOString()
  },
  {
    id: 'tabung-emergency',
    name: 'Tabung Kecemasan',
    currentBalance: 1200.0,
    initialAllocation: 1200.0,
    color: 'emerald',
    icon: 'ShieldAlert',
    createdAt: new Date().toISOString()
  }
];

// Demo net balance is RM 3,897.86. Allocated is RM 2,050.00. Unallocated = RM 1,847.86.
export const INITIAL_DEFAULT_GENERAL_AMOUNT = 1847.86;

/**
 * Calculate the unallocated General Amount following Net Balance:
 * General Amount = Net Balance - Sum of all active Tabung balances
 */
export function calculateGeneralAmount(netBalance: number, tabungs: Tabung[]): number {
  const totalAllocated = tabungs.reduce((sum, t) => sum + (Number(t.currentBalance) || 0), 0);
  return Number((netBalance - totalAllocated).toFixed(2));
}

/**
 * Load tabungs from localStorage or fallback to defaults
 */
export function getSavedTabungs(): Tabung[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TABUNGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to parse tabungs from localStorage:', err);
  }
  return INITIAL_DEFAULT_TABUNGS;
}

/**
 * Save tabungs to localStorage
 */
export function saveTabungs(tabungs: Tabung[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_TABUNGS, JSON.stringify(tabungs));
  } catch (err) {
    console.warn('Failed to save tabungs to localStorage:', err);
  }
}

/**
 * Load generalAmount from localStorage or dynamically compute from netBalance
 */
export function getSavedGeneralAmount(netBalance?: number): number {
  const tabungs = getSavedTabungs();
  if (netBalance !== undefined) {
    const calculated = calculateGeneralAmount(netBalance, tabungs);
    saveGeneralAmount(calculated);
    return calculated;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY_GENERAL_AMOUNT);
    if (raw !== null && raw !== undefined) {
      const parsed = parseFloat(raw);
      if (!isNaN(parsed)) {
        return Number(parsed.toFixed(2));
      }
    }
  } catch (err) {
    console.warn('Failed to parse generalAmount from localStorage:', err);
  }

  return INITIAL_DEFAULT_GENERAL_AMOUNT;
}

/**
 * Save generalAmount to localStorage
 */
export function saveGeneralAmount(amount: number): void {
  try {
    localStorage.setItem(STORAGE_KEY_GENERAL_AMOUNT, amount.toFixed(2));
  } catch (err) {
    console.warn('Failed to save generalAmount to localStorage:', err);
  }
}

/**
 * Conditional Expense Deduction Logic:
 * - If tabungId is provided, deduct strictly from that Tabung's currentBalance.
 *   (Since Net Balance also decreases by amount, generalAmount = (net - amt) - (alloc - amt) remains unchanged).
 * - If tabungId is blank/empty, tabungs do not change.
 *   (Since Net Balance decreases by amount, generalAmount = (net - amt) - alloc decreases by amount).
 */
export function deductExpense(
  amount: number,
  tabungId: string | undefined,
  currentNetBalance: number,
  currentTabungs: Tabung[]
): {
  updatedTabungs: Tabung[];
  updatedGeneralAmount: number;
  deductedFrom: string;
} {
  const cleanAmount = Number(amount);
  if (isNaN(cleanAmount) || cleanAmount <= 0) {
    return {
      updatedTabungs: currentTabungs,
      updatedGeneralAmount: calculateGeneralAmount(currentNetBalance, currentTabungs),
      deductedFrom: 'None'
    };
  }

  if (tabungId) {
    let targetName = 'Tabung';
    const updatedTabungs = currentTabungs.map((t) => {
      if (t.id === tabungId) {
        targetName = t.name;
        return {
          ...t,
          currentBalance: Number((t.currentBalance - cleanAmount).toFixed(2))
        };
      }
      return t;
    });

    saveTabungs(updatedTabungs);
    const newNetBalance = currentNetBalance - cleanAmount;
    const updatedGeneralAmount = calculateGeneralAmount(newNetBalance, updatedTabungs);
    saveGeneralAmount(updatedGeneralAmount);

    return {
      updatedTabungs,
      updatedGeneralAmount,
      deductedFrom: targetName
    };
  } else {
    const newNetBalance = currentNetBalance - cleanAmount;
    const updatedGeneralAmount = calculateGeneralAmount(newNetBalance, currentTabungs);
    saveGeneralAmount(updatedGeneralAmount);

    return {
      updatedTabungs: currentTabungs,
      updatedGeneralAmount,
      deductedFrom: 'General Amount (Unallocated)'
    };
  }
}

/**
 * Income Addition Logic:
 * - If tabungId is provided, add directly to that Tabung's currentBalance.
 *   (Net balance also increases by amount, so generalAmount remains unchanged).
 * - If tabungId is blank, add directly to unallocated money.
 *   (Net balance increases by amount, tabungs unchanged, so generalAmount increases by amount).
 */
export function addIncome(
  amount: number,
  tabungId: string | undefined,
  currentNetBalance: number,
  currentTabungs: Tabung[]
): {
  updatedTabungs: Tabung[];
  updatedGeneralAmount: number;
  addedTo: string;
} {
  const cleanAmount = Number(amount);
  if (isNaN(cleanAmount) || cleanAmount <= 0) {
    return {
      updatedTabungs: currentTabungs,
      updatedGeneralAmount: calculateGeneralAmount(currentNetBalance, currentTabungs),
      addedTo: 'None'
    };
  }

  if (tabungId) {
    let targetName = 'Tabung';
    const updatedTabungs = currentTabungs.map((t) => {
      if (t.id === tabungId) {
        targetName = t.name;
        return {
          ...t,
          currentBalance: Number((t.currentBalance + cleanAmount).toFixed(2))
        };
      }
      return t;
    });

    saveTabungs(updatedTabungs);
    const newNetBalance = currentNetBalance + cleanAmount;
    const updatedGeneralAmount = calculateGeneralAmount(newNetBalance, updatedTabungs);
    saveGeneralAmount(updatedGeneralAmount);

    return {
      updatedTabungs,
      updatedGeneralAmount,
      addedTo: targetName
    };
  } else {
    const newNetBalance = currentNetBalance + cleanAmount;
    const updatedGeneralAmount = calculateGeneralAmount(newNetBalance, currentTabungs);
    saveGeneralAmount(updatedGeneralAmount);

    return {
      updatedTabungs: currentTabungs,
      updatedGeneralAmount,
      addedTo: 'General Amount (Unallocated)'
    };
  }
}

/**
 * Create a new Tabung with an initial allocation.
 * If allocated from General Amount, unallocated funds reduce by initialAllocation.
 */
export function createNewTabung(
  data: {
    name: string;
    initialAllocation: number;
    color?: string;
    icon?: string;
    deductFromGeneral?: boolean;
  },
  netBalance: number,
  currentTabungs: Tabung[]
): {
  updatedTabungs: Tabung[];
  updatedGeneralAmount: number;
  newTabung: Tabung;
} {
  const initialAllocation = Math.max(0, Number(data.initialAllocation) || 0);
  const newTabung: Tabung = {
    id: 'tabung_' + Date.now(),
    name: data.name.trim(),
    currentBalance: initialAllocation,
    initialAllocation,
    color: data.color || 'purple',
    icon: data.icon || 'FolderArchive',
    createdAt: new Date().toISOString()
  };

  const updatedTabungs = [...currentTabungs, newTabung];
  saveTabungs(updatedTabungs);

  const updatedGeneralAmount = calculateGeneralAmount(netBalance, updatedTabungs);
  saveGeneralAmount(updatedGeneralAmount);

  return {
    updatedTabungs,
    updatedGeneralAmount,
    newTabung
  };
}

/**
 * Transfer funds between General Funds <-> Tabung or Tabung A <-> Tabung B
 */
export function transferFunds(
  fromId: string, // 'general' or tabung id
  toId: string,   // 'general' or tabung id
  amount: number,
  netBalance: number,
  currentTabungs: Tabung[]
): {
  success: boolean;
  message?: string;
  updatedTabungs: Tabung[];
  updatedGeneralAmount: number;
} {
  const cleanAmount = Number(amount);
  if (isNaN(cleanAmount) || cleanAmount <= 0) {
    return {
      success: false,
      message: 'Invalid transfer amount',
      updatedTabungs: currentTabungs,
      updatedGeneralAmount: calculateGeneralAmount(netBalance, currentTabungs)
    };
  }

  if (fromId === toId) {
    return {
      success: false,
      message: 'Source and destination cannot be identical',
      updatedTabungs: currentTabungs,
      updatedGeneralAmount: calculateGeneralAmount(netBalance, currentTabungs)
    };
  }

  let newTabungs = [...currentTabungs];

  // 1. Deduct from source
  if (fromId !== 'general') {
    newTabungs = newTabungs.map((t) =>
      t.id === fromId
        ? { ...t, currentBalance: Number((t.currentBalance - cleanAmount).toFixed(2)) }
        : t
    );
  }

  // 2. Add to target
  if (toId !== 'general') {
    newTabungs = newTabungs.map((t) =>
      t.id === toId
        ? { ...t, currentBalance: Number((t.currentBalance + cleanAmount).toFixed(2)) }
        : t
    );
  }

  saveTabungs(newTabungs);
  const updatedGeneralAmount = calculateGeneralAmount(netBalance, newTabungs);
  saveGeneralAmount(updatedGeneralAmount);

  return {
    success: true,
    updatedTabungs: newTabungs,
    updatedGeneralAmount
  };
}

/**
 * Delete a Tabung, with option to return remaining funds to general amount.
 */
export function removeTabung(
  tabungId: string,
  returnToGeneral: boolean,
  netBalance: number,
  currentTabungs: Tabung[]
): {
  updatedTabungs: Tabung[];
  updatedGeneralAmount: number;
} {
  const updatedTabungs = currentTabungs.filter((t) => t.id !== tabungId);
  saveTabungs(updatedTabungs);

  const updatedGeneralAmount = calculateGeneralAmount(netBalance, updatedTabungs);
  saveGeneralAmount(updatedGeneralAmount);

  return {
    updatedTabungs,
    updatedGeneralAmount
  };
}
