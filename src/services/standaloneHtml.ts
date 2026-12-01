export const STANDALONE_HTML_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Personal Income & Expense Tracker (RM)</title>
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
    .font-mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 antialiased min-h-screen">

  <!-- Top Navigation Bar -->
  <header class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            RM
          </div>
          <div>
            <span class="text-lg font-bold tracking-tight text-slate-900 block leading-tight">LedgerSheet</span>
            <span class="text-xs text-slate-500 hidden sm:block">Google Sheets Income & Expense Tracker (RM)</span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button id="connectionStatusBadge" onclick="openUrlModal()" class="px-3 py-1.5 rounded-md text-xs font-medium border bg-amber-50 text-amber-800 border-amber-200 transition-colors">
            Configure Web App URL
          </button>
          <button onclick="refreshData()" class="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors" title="Sync data">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          </button>
        </div>
      </div>
    </div>
  </header>

  <!-- Mobile View Switcher (Tabs) -->
  <div class="lg:hidden sticky top-14 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-3 py-2">
    <div class="flex items-center gap-1 p-1 bg-slate-100 rounded-xl max-w-md mx-auto shadow-2xs">
      <button type="button" id="tabBtnRecord" onclick="switchMobileTab('record')" class="flex-1 py-1.5 px-1.5 rounded-lg text-xs font-semibold bg-purple-600 text-white shadow-xs">
        Record
      </button>
      <button type="button" id="tabBtnTabung" onclick="switchMobileTab('tabung')" class="flex-1 py-1.5 px-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900">
        Tabung
      </button>
      <button type="button" id="tabBtnDashboard" onclick="switchMobileTab('dashboard')" class="flex-1 py-1.5 px-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900">
        Stats
      </button>
      <button type="button" id="tabBtnHistory" onclick="switchMobileTab('history')" class="flex-1 py-1.5 px-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900">
        History
      </button>
    </div>
  </div>

  <!-- Main Container -->
  <main class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-8 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
    
    <!-- Left Column on Desktop / Top Section on Mobile: Transaction Form + Recent Activity -->
    <div id="sectionRecord" class="order-1 lg:order-2 lg:col-span-5 space-y-6">
      
      <!-- Transaction Form -->
      <div class="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-xs">
        <div class="pb-3 sm:pb-4 border-b border-slate-100 mb-4 sm:mb-5 flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-purple-600"></span>
              <h2 class="text-base font-semibold text-slate-900">Record New Transaction</h2>
            </div>
            <p class="text-xs text-slate-500 mt-0.5">Saves directly to your Google Sheet Data tab</p>
          </div>
        </div>

        <div id="formAlert" class="hidden mb-4 p-3 rounded-lg text-xs"></div>

        <form id="transactionForm" onsubmit="handleFormSubmit(event)" class="space-y-3.5 sm:space-y-4">
          <!-- Type Segmented Switch -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="block text-[11px] sm:text-xs font-semibold text-slate-700 uppercase tracking-wider">Transaction Type</label>
            </div>
            <div class="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
              <button type="button" id="btnTypeExpense" onclick="setType('Expense')" class="py-1.5 sm:py-2 px-3 rounded-md text-xs font-semibold bg-white text-rose-600 shadow-xs transition-all">
                Expense
              </button>
              <button type="button" id="btnTypeIncome" onclick="setType('Income')" class="py-1.5 sm:py-2 px-3 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-all">
                Income
              </button>
            </div>
          </div>

          <!-- Date & Amount Row (side-by-side even on mobile) -->
          <div class="grid grid-cols-2 gap-2 sm:gap-4">
            <div>
              <label class="block text-[11px] sm:text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">Date</label>
              <input type="date" id="inputDate" required class="w-full px-2.5 sm:px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none">
            </div>
            <div>
              <label class="block text-[11px] sm:text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">Amount (RM)</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-2.5 flex items-center text-xs font-mono font-bold text-slate-400">RM</span>
                <input type="number" id="inputAmount" step="0.01" min="0.01" placeholder="0.00" required class="w-full pl-9 pr-2.5 sm:pr-3 py-2 text-xs sm:text-sm font-mono bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none font-semibold">
              </div>
            </div>
          </div>

          <!-- Dynamic Category Dropdown -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="block text-[11px] sm:text-xs font-semibold text-slate-700 uppercase tracking-wider">Category</label>
              <span id="categoryCountLabel" class="text-[10px] sm:text-[11px] text-slate-500">From Settings</span>
            </div>
            <select id="selectCategory" required class="w-full pl-2.5 sm:pl-3 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none cursor-pointer">
              <!-- populated by JS -->
            </select>
          </div>

          <!-- Tabung Selector (Optional Envelope / Jar) -->
          <div class="bg-slate-50 border border-slate-200/90 rounded-xl p-3 space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="block text-[11px] sm:text-xs font-semibold text-slate-800 uppercase tracking-wider">
                Deduct From Tabung (Optional)
              </label>
              <span id="tabungBalancePreview" class="text-[10px] sm:text-[11px] font-mono font-medium text-slate-600">
                General: RM 0.00
              </span>
            </div>
            <select id="selectTabung" onchange="handleTabungSelectionChange()" class="w-full pl-2.5 sm:pl-3 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none cursor-pointer font-medium">
              <option value="">— Unallocated / General Amount (Bypass Tabung) —</option>
            </select>
            <div id="tabungHint" class="text-[11px] text-slate-500">
              No Tabung selected. Deducts from unallocated General Amount.
            </div>
          </div>

          <!-- Note -->
          <div>
            <label class="block text-[11px] sm:text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">Note / Description</label>
            <input type="text" id="inputNote" placeholder="e.g. Pasar malam groceries, freelance payment" class="w-full px-2.5 sm:px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none">
          </div>

          <!-- Submit Button -->
          <button type="submit" id="btnSubmit" class="w-full py-2.5 sm:py-3 px-4 rounded-lg font-medium text-xs sm:text-sm text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs flex items-center justify-center gap-2">
            <span>Save to Google Sheet</span>
          </button>
        </form>
      </div>

      <!-- Recent Activity Widget -->
      <div class="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-xs">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
            <h3 class="text-sm font-semibold text-slate-900">Recent Activity</h3>
          </div>
          <span class="text-[11px] text-slate-400">Latest entries</span>
        </div>
        <div id="recentActivityList" class="divide-y divide-slate-100">
          <!-- populated by JS -->
        </div>
      </div>

    </div>

    <!-- Summary Stats Cards (order-2 on mobile, order-1 on desktop) -->
    <div id="sectionDashboard" class="hidden lg:grid order-2 lg:order-1 lg:col-span-12 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div class="flex items-center justify-between text-slate-500 mb-1">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Net Balance</span>
          <button type="button" onclick="openEditNetBalanceModal()" class="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 rounded-md transition-colors" title="Edit Net Balance">
            ✏️ Edit
          </button>
        </div>
        <div id="statNetBalance" class="text-2xl font-bold font-mono tabular-nums text-slate-900">RM 0.00</div>
        <div class="flex items-center justify-between text-xs text-slate-500 mt-2">
          <span id="statCount">0 transactions</span>
          <button type="button" onclick="openEditNetBalanceModal()" class="text-[11px] text-purple-600 hover:underline">Adjust balance</button>
        </div>
      </div>
      <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Total Income</div>
        <div id="statTotalIncome" class="text-2xl font-bold font-mono tabular-nums text-purple-600">+RM 0.00</div>
        <div class="text-xs text-slate-500 mt-2">Earnings and deposits</div>
      </div>
      <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Total Expenses</div>
        <div id="statTotalExpense" class="text-2xl font-bold font-mono tabular-nums text-rose-600">-RM 0.00</div>
        <div class="text-xs text-slate-500 mt-2">Debits and outflows</div>
      </div>
      <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Savings Rate</div>
        <div id="statSavingsRate" class="text-2xl font-bold font-mono tabular-nums text-slate-900">0%</div>
        <div class="text-xs text-slate-500 mt-2">Retained ratio</div>
      </div>
    </div>

    <!-- Tabung (Budget Envelopes & Jars) Management Section -->
    <div id="sectionTabung" class="hidden lg:block order-2 lg:order-2 lg:col-span-12 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <div class="flex items-center gap-2">
            <span class="p-1.5 bg-purple-100 text-purple-700 rounded-lg text-sm">🏺</span>
            <h2 class="text-base sm:text-lg font-bold text-slate-900">Tabung (Budget Envelopes & Jars)</h2>
          </div>
          <p class="text-xs text-slate-500 mt-0.5">Partition your money into jars or leave unallocated in General Amount.</p>
        </div>
        <button type="button" onclick="toggleNewTabungForm()" class="px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors">
          + New Tabung
        </button>
      </div>

      <!-- General Amount vs Tabung Breakdown -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">General Amount (Unallocated)</div>
          <div id="tabungGeneralAmount" class="text-2xl sm:text-3xl font-bold font-mono text-white">RM 0.00</div>
          <p class="text-[11px] text-slate-300 mt-1">Expenses without a Tabung deduct directly from this.</p>
        </div>
        <div class="bg-purple-50 border border-purple-100 rounded-xl p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-purple-700 mb-1">Allocated in Jars</div>
          <div id="tabungAllocatedTotal" class="text-2xl sm:text-3xl font-bold font-mono text-purple-900">RM 0.00</div>
          <p class="text-[11px] text-purple-700 mt-1">Total partitioned in active Tabungs.</p>
        </div>
        <div class="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div class="flex items-center justify-between text-slate-600 mb-1">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-600">Net Managed Balance</span>
            <button type="button" onclick="openEditNetBalanceModal()" class="text-[11px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded-full border border-purple-200/80" title="Edit Net Balance">
              ✏️ Edit
            </button>
          </div>
          <div id="tabungCombinedTotal" class="text-2xl sm:text-3xl font-bold font-mono text-slate-900">RM 0.00</div>
          <p class="text-[11px] text-slate-500 mt-1">General Funds + Sum of all Tabungs.</p>
        </div>
      </div>

      <!-- New Tabung Form (Expandable) -->
      <div id="newTabungBox" class="hidden bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider">Create New Tabung</h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" id="newTabungName" placeholder="e.g. Tabung Makan Bulanan" class="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg">
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-2.5 flex items-center text-xs font-bold text-slate-400 font-mono">RM</span>
            <input type="number" id="newTabungAllocation" step="0.01" min="0" placeholder="Initial Allocation (0.00)" class="w-full pl-9 pr-3 py-2 text-xs sm:text-sm font-mono bg-white border border-slate-300 rounded-lg">
          </div>
        </div>
        <div class="flex items-center justify-between pt-1">
          <label class="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
            <input type="checkbox" id="newTabungDeductFromGeneral" checked class="rounded text-purple-600">
            <span>Deduct allocation from General Amount</span>
          </label>
          <button type="button" onclick="submitNewTabung()" class="px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg">
            Create Tabung
          </button>
        </div>
      </div>

      <!-- Active Tabungs Grid -->
      <div id="activeTabungsGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <!-- populated by JS -->
      </div>
    </div>

    <!-- Right Column on Desktop / Below Stats on Mobile: Dashboard & Spending by Category Pie Chart (7 cols on lg) -->
    <div id="sectionCharts" class="hidden lg:block order-3 lg:order-3 lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div>
            <h2 class="text-base font-semibold text-slate-900">Spending by Category</h2>
            <p class="text-xs text-slate-500 mt-0.5">Visual pie chart breakdown of your expenses</p>
          </div>
          <span class="text-xs font-mono text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-md font-semibold">
            Interactive Pie Chart
          </span>
        </div>

        <!-- Spending by Category Pie Chart Section -->
        <div class="p-4 bg-slate-50/70 border border-slate-200/80 rounded-xl">
          <div class="flex flex-col md:flex-row items-center justify-center gap-8 py-2">
            <!-- Pie Chart SVG Container -->
            <div class="relative w-56 h-56 shrink-0 flex items-center justify-center">
              <svg id="pieChartSvg" width="220" height="220" viewBox="0 0 220 220" class="overflow-visible">
                <!-- SVG slices generated by JS -->
              </svg>
              <!-- Center Donut Label -->
              <div id="pieCenterLabel" class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total</span>
                <span id="pieCenterTotal" class="text-sm font-bold font-mono text-slate-900 leading-tight">RM 0</span>
                <span class="text-[10px] text-slate-400">Expenses</span>
              </div>
            </div>

            <!-- Pie Chart Legend & Percentages -->
            <div id="pieLegendContainer" class="flex-1 w-full space-y-2">
              <!-- populated by JS -->
            </div>
          </div>
        </div>

        <!-- Income vs Expense Visual Proportion Bar -->
        <div class="pt-2">
          <h3 class="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Income vs Expense Ratio</h3>
          <div class="flex items-center justify-between text-xs mb-1.5">
            <span class="font-semibold text-purple-700" id="labelIncomePercent">Income (0%)</span>
            <span class="font-semibold text-rose-700" id="labelExpensePercent">Expense (0%)</span>
          </div>
          <div class="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
            <div id="barIncome" class="bg-purple-600 h-full transition-all duration-500" style="width: 50%"></div>
            <div id="barExpense" class="bg-rose-500 h-full transition-all duration-500" style="width: 50%"></div>
          </div>
          <div class="flex items-center justify-between text-xs font-mono mt-1.5 text-slate-600">
            <span id="labelIncomeTotal">RM 0.00</span>
            <span id="labelExpenseTotal">RM 0.00</span>
          </div>
        </div>

      </div>
    </div>

    <!-- Historical Transactions Table -->
    <div id="sectionHistory" class="hidden lg:block order-4 lg:order-4 lg:col-span-12 bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-5 gap-3">
        <div>
          <h2 class="text-base font-semibold text-slate-900">Historical Transactions</h2>
          <p class="text-xs text-slate-500 mt-0.5">Synced from Google Sheet “Data” tab</p>
        </div>
        <div class="flex items-center gap-2">
          <input type="text" id="tableSearchInput" oninput="renderTable()" placeholder="Search transactions..." class="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 w-48">
          <select id="tableTypeFilter" onchange="renderTable()" class="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none">
            <option value="All">All Types</option>
            <option value="Expense">Expenses</option>
            <option value="Income">Income</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <th class="py-2.5 px-3">Date</th>
              <th class="py-2.5 px-3">Type</th>
              <th class="py-2.5 px-3">Category</th>
              <th class="py-2.5 px-3">Note</th>
              <th class="py-2.5 px-3 text-right">Amount (RM)</th>
            </tr>
          </thead>
          <tbody id="transactionsTbody" class="divide-y divide-slate-100">
            <!-- populated by JS -->
          </tbody>
        </table>
      </div>
    </div>
  </main>

  <!-- URL Setup Modal (Pop-up on first open) -->
  <div id="urlModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
    <div class="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-bold text-slate-900">Google Apps Script URL</h3>
        <button onclick="closeUrlModal()" class="text-slate-400 hover:text-slate-600 text-sm font-bold">&times;</button>
      </div>
      <p class="text-xs text-slate-600 leading-relaxed">
        Enter the Web App URL generated from your Google Apps Script deployment (linked to Google Sheet ID <code>17WFt_7EIjtuyVUnwl1e61Zh5dIP3oC9kfD1uS9T6Buw</code>). This URL will be saved so you don't have to enter it again.
      </p>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1.5">Web App Executable URL</label>
        <input type="url" id="modalUrlInput" placeholder="https://script.google.com/macros/s/.../exec" class="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none">
      </div>
      <div class="flex items-center gap-2 pt-2">
        <button onclick="saveUrlFromModal()" class="flex-1 py-2 px-4 rounded-lg font-medium text-xs text-white bg-purple-600 hover:bg-purple-700 transition-colors">
          Save & Connect
        </button>
        <button onclick="useDemoMode()" class="py-2 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
          Use Demo Data
        </button>
      </div>
    </div>
  </div>

  <!-- Edit Net Balance Modal -->
  <div id="editNetBalanceModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
    <div class="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="p-1.5 bg-purple-100 text-purple-700 rounded-lg text-sm">⚖️</span>
          <div>
            <h3 class="text-base font-bold text-slate-900">Edit Net Balance</h3>
            <p class="text-xs text-slate-500">Calibrate total funds to match bank or cash account</p>
          </div>
        </div>
        <button onclick="closeEditNetBalanceModal()" class="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
      </div>

      <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span class="text-slate-500 block text-[11px] font-semibold">Current Net Balance</span>
          <span id="modalCurrentNetBalance" class="text-sm font-bold font-mono text-slate-900">RM 0.00</span>
        </div>
        <div>
          <span class="text-slate-500 block text-[11px] font-semibold">In Tabungs</span>
          <span id="modalTabungsTotal" class="text-sm font-bold font-mono text-purple-700">RM 0.00</span>
        </div>
      </div>

      <div>
        <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">New Desired Net Balance (RM)</label>
        <div class="relative">
          <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-sm font-bold text-slate-400 font-mono">RM</span>
          <input type="number" id="modalTargetNetBalance" step="0.01" class="w-full pl-10 pr-3 py-2 text-base font-bold font-mono bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none" oninput="updateModalPreview()">
        </div>
        <div class="flex flex-wrap items-center gap-1.5 pt-2">
          <button type="button" onclick="quickDeltaNetBalance(100)" class="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded text-slate-700">+100</button>
          <button type="button" onclick="quickDeltaNetBalance(500)" class="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded text-slate-700">+500</button>
          <button type="button" onclick="quickDeltaNetBalance(1000)" class="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded text-slate-700">+1,000</button>
          <button type="button" onclick="quickDeltaNetBalance(-100)" class="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded text-slate-700">-100</button>
          <button type="button" onclick="roundNetBalance(100)" class="px-2 py-0.5 text-[11px] font-semibold bg-purple-50 text-purple-700 rounded">Nearest 100</button>
        </div>
      </div>

      <div id="modalAdjustmentPreview" class="p-3 bg-purple-50/70 border border-purple-200/80 rounded-xl text-xs space-y-1 text-slate-700"></div>

      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Adjustment Reason</label>
        <select id="modalAdjustmentReason" class="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none mb-1.5">
          <option value="Bank Account Reconciliation">Bank Account Reconciliation</option>
          <option value="Opening / Starting Balance Calibration">Opening / Starting Balance Calibration</option>
          <option value="Physical Cash Audit Correction">Physical Cash Audit Correction</option>
          <option value="Salary / Earnings Calibration">Salary / Earnings Calibration</option>
          <option value="Miscellaneous Balance Adjustment">Miscellaneous Balance Adjustment</option>
        </select>
        <input type="text" id="modalAdjustmentCustomNote" placeholder="Additional details or note (optional)" class="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg">
      </div>

      <div class="flex items-center gap-2 pt-2">
        <button type="button" onclick="closeEditNetBalanceModal()" class="py-2 px-4 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
        <button type="button" id="btnSubmitNetBalance" onclick="submitEditNetBalance()" class="flex-1 py-2 px-4 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors">
          Update Net Balance
        </button>
      </div>
    </div>
  </div>

  <script>
    // State
    const STORAGE_KEY = 'gas_tracker_webapp_url';
    let currentType = 'Expense';
    let categories = {
      income: ['Salary', 'Freelance Consulting', 'Stock Dividends', 'Other Income'],
      expense: ['Rent & Utilities', 'Groceries & Dining', 'Transportation & Fuel', 'Tech & Subscriptions', 'Health & Wellness', 'Entertainment', 'Other']
    };
    let records = [
      { id: '1', date: '2026-09-24', type: 'Expense', category: 'Groceries & Dining', amount: 68.45, note: 'Pasar raya groceries' },
      { id: '2', date: '2026-09-23', type: 'Expense', category: 'Transportation & Fuel', amount: 45.00, note: 'Petrol & Touch n Go' },
      { id: '3', date: '2026-09-22', type: 'Income', category: 'Freelance Consulting', amount: 1450.00, note: 'UI Milestone payment' },
      { id: '4', date: '2026-09-15', type: 'Income', category: 'Salary', amount: 4200.00, note: 'Monthly salary deposit' },
      { id: '5', date: '2026-09-10', type: 'Expense', category: 'Rent & Utilities', amount: 1650.00, note: 'House rent & unifi' }
    ];

    const PIE_COLORS = [
      '#9333ea', '#e11d48', '#f59e0b', '#0284c7', '#10b981', '#ec4899', '#6366f1', '#8b5cf6', '#14b8a6', '#64748b'
    ];

    // Initialize
    window.addEventListener('DOMContentLoaded', () => {
      document.getElementById('inputDate').value = new Date().toISOString().split('T')[0];
      populateCategoryDropdown();
      updateDashboard();
      renderRecentActivity();
      renderTable();

      const savedUrl = localStorage.getItem(STORAGE_KEY);
      if (!savedUrl) {
        openUrlModal();
      } else {
        updateBadge(true);
        refreshData();
      }
    });

    function getWebAppUrl() {
      return localStorage.getItem(STORAGE_KEY) || '';
    }

    function openUrlModal() {
      document.getElementById('modalUrlInput').value = getWebAppUrl();
      document.getElementById('urlModal').classList.remove('hidden');
    }

    function closeUrlModal() {
      document.getElementById('urlModal').classList.add('hidden');
    }

    function saveUrlFromModal() {
      const url = document.getElementById('modalUrlInput').value.trim();
      if (!url) {
        alert('Please enter a valid URL or click "Use Demo Data".');
        return;
      }
      localStorage.setItem(STORAGE_KEY, url);
      updateBadge(true);
      closeUrlModal();
      refreshData();
    }

    function useDemoMode() {
      localStorage.removeItem(STORAGE_KEY);
      updateBadge(false);
      closeUrlModal();
      updateDashboard();
      renderRecentActivity();
      renderTable();
    }

    function updateBadge(connected) {
      const badge = document.getElementById('connectionStatusBadge');
      if (connected) {
        badge.className = 'px-3 py-1.5 rounded-md text-xs font-medium border bg-purple-50 text-purple-800 border-purple-200 transition-colors';
        badge.innerText = 'Connected to Sheet';
      } else {
        badge.className = 'px-3 py-1.5 rounded-md text-xs font-medium border bg-amber-50 text-amber-800 border-amber-200 transition-colors';
        badge.innerText = 'Demo Mode (Click to Connect)';
      }
    }

    function setType(type) {
      currentType = type;
      const btnExp = document.getElementById('btnTypeExpense');
      const btnInc = document.getElementById('btnTypeIncome');
      const submitBtn = document.getElementById('btnSubmit');

      if (type === 'Expense') {
        btnExp.className = 'py-2 px-3 rounded-md text-xs font-semibold bg-white text-rose-600 shadow-xs transition-all';
        btnInc.className = 'py-2 px-3 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-all';
        submitBtn.className = 'w-full py-2.5 px-4 rounded-lg font-medium text-sm text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs flex items-center justify-center gap-2';
        submitBtn.innerText = 'Log Expense';
      } else {
        btnInc.className = 'py-2 px-3 rounded-md text-xs font-semibold bg-white text-purple-600 shadow-xs transition-all';
        btnExp.className = 'py-2 px-3 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-all';
        submitBtn.className = 'w-full py-2.5 px-4 rounded-lg font-medium text-sm text-white bg-purple-600 hover:bg-purple-700 transition-colors shadow-xs flex items-center justify-center gap-2';
        submitBtn.innerText = 'Log Income';
      }
      populateCategoryDropdown();
    }

    function populateCategoryDropdown() {
      const select = document.getElementById('selectCategory');
      const list = currentType === 'Income' ? categories.income : categories.expense;
      select.innerHTML = '';
      list.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        select.appendChild(opt);
      });
      document.getElementById('categoryCountLabel').textContent = \`\${list.length} options\`;
    }

    function formatCurrency(val) {
      const formatted = Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return 'RM ' + formatted;
    }

    function updateDashboard() {
      let income = 0;
      let expense = 0;
      const catMap = {};

      records.forEach(r => {
        const amt = Number(r.amount) || 0;
        if (r.type === 'Income') {
          income += amt;
        } else {
          expense += amt;
          catMap[r.category] = (catMap[r.category] || 0) + amt;
        }
      });

      const net = income - expense;
      const rate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
      const total = income + expense;
      const incPct = total > 0 ? (income / total) * 100 : 50;
      const expPct = total > 0 ? (expense / total) * 100 : 50;

      // Stats
      const statNet = document.getElementById('statNetBalance');
      statNet.textContent = (net < 0 ? '-' : '') + formatCurrency(net);
      statNet.className = \`text-2xl font-bold font-mono tabular-nums \${net >= 0 ? 'text-slate-900' : 'text-rose-600'}\`;
      document.getElementById('statTotalIncome').textContent = '+' + formatCurrency(income);
      document.getElementById('statTotalExpense').textContent = '-' + formatCurrency(expense);
      document.getElementById('statSavingsRate').textContent = rate + '%';
      document.getElementById('statCount').textContent = \`\${records.length} transactions\`;

      // Ratio bar
      document.getElementById('labelIncomePercent').textContent = \`Income (\${incPct.toFixed(1)}%)\`;
      document.getElementById('labelExpensePercent').textContent = \`Expense (\${expPct.toFixed(1)}%)\`;
      document.getElementById('barIncome').style.width = incPct + '%';
      document.getElementById('barExpense').style.width = expPct + '%';
      document.getElementById('labelIncomeTotal').textContent = formatCurrency(income);
      document.getElementById('labelExpenseTotal').textContent = formatCurrency(expense);

      // Render Spending by Category Pie Chart
      renderPieChart(catMap, expense);
      if (typeof renderTabungs === 'function') {
        renderTabungs();
      }
    }

    function renderPieChart(catMap, totalExpense) {
      const svg = document.getElementById('pieChartSvg');
      const legendContainer = document.getElementById('pieLegendContainer');
      const centerTotal = document.getElementById('pieCenterTotal');
      
      centerTotal.textContent = 'RM ' + Math.round(totalExpense).toLocaleString('en-US');

      const items = Object.entries(catMap)
        .sort((a,b) => b[1] - a[1])
        .map(([name, amount], idx) => ({
          name,
          amount,
          percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
          color: PIE_COLORS[idx % PIE_COLORS.length]
        }));

      if (items.length === 0 || totalExpense <= 0) {
        svg.innerHTML = '<circle cx="110" cy="110" r="75" fill="none" stroke="#e2e8f0" stroke-width="25" stroke-dasharray="4 4" />';
        legendContainer.innerHTML = '<div class="text-xs text-slate-400 py-3 text-center">No expense data available</div>';
        return;
      }

      // Draw SVG Donut / Pie Slices
      const size = 220;
      const center = 110;
      const radius = 80;
      const innerRadius = 50;
      let cumulativeAngle = -90;

      let pathsHtml = '';

      items.forEach((item, index) => {
        const sliceAngle = (item.amount / totalExpense) * 360;
        const startAngle = cumulativeAngle;
        const endAngle = cumulativeAngle + sliceAngle;
        cumulativeAngle = endAngle;

        const startRad = (startAngle * Math.PI) / 180;
        const endRad = (endAngle * Math.PI) / 180;

        const x1 = center + radius * Math.cos(startRad);
        const y1 = center + radius * Math.sin(startRad);
        const x2 = center + radius * Math.cos(endRad);
        const y2 = center + radius * Math.sin(endRad);

        const ix1 = center + innerRadius * Math.cos(endRad);
        const iy1 = center + innerRadius * Math.sin(endRad);
        const ix2 = center + innerRadius * Math.cos(startRad);
        const iy2 = center + innerRadius * Math.sin(startRad);

        const largeArc = sliceAngle > 180 ? 1 : 0;
        let d = '';

        if (items.length === 1 || sliceAngle >= 359.9) {
          d = \`M \${center} \${center - radius} A \${radius} \${radius} 0 1 1 \${center} \${center + radius} A \${radius} \${radius} 0 1 1 \${center} \${center - radius} M \${center} \${center - innerRadius} A \${innerRadius} \${innerRadius} 0 1 0 \${center} \${center + innerRadius} A \${innerRadius} \${innerRadius} 0 1 0 \${center} \${center - innerRadius} Z\`;
        } else {
          d = \`M \${x1} \${y1} A \${radius} \${radius} 0 \${largeArc} 1 \${x2} \${y2} L \${ix1} \${iy1} A \${innerRadius} \${innerRadius} 0 \${largeArc} 0 \${ix2} \${iy2} Z\`;
        }

        pathsHtml += \`
          <path d="\${d}" fill="\${item.color}" class="cursor-pointer transition-opacity hover:opacity-80" data-idx="\${index}">
            <title>\${item.name}: RM \${item.amount.toFixed(2)} (\${item.percentage.toFixed(1)}%)</title>
          </path>
        \`;
      });

      svg.innerHTML = pathsHtml;

      // Legend
      legendContainer.innerHTML = items.map(item => \`
        <div class="p-1.5 rounded-lg flex items-center justify-between text-xs hover:bg-white transition-colors">
          <div class="flex items-center gap-2 truncate">
            <span class="w-3 h-3 rounded-full shrink-0" style="background-color: \${item.color}"></span>
            <span class="truncate font-medium text-slate-700">\${item.name}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0 font-mono">
            <span class="font-semibold text-slate-900">\${formatCurrency(item.amount)}</span>
            <span class="text-[11px] text-slate-400 w-12 text-right">(\${item.percentage.toFixed(1)}%)</span>
          </div>
        </div>
      \`).join('');
    }

    function renderRecentActivity() {
      const container = document.getElementById('recentActivityList');
      const recent = [...records].slice(0, 5);

      if (recent.length === 0) {
        container.innerHTML = '<div class="py-4 text-center text-xs text-slate-400">No activity logged yet</div>';
        return;
      }

      container.innerHTML = recent.map(r => {
        const isExp = r.type === 'Expense';
        return \`
          <div class="py-2.5 flex items-center justify-between gap-3 text-xs">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-6 h-6 rounded-md flex items-center justify-center font-bold text-[10px] shrink-0 \${isExp ? 'bg-rose-50 text-rose-600' : 'bg-purple-50 text-purple-600'}">
                \${isExp ? '↓' : '↑'}
              </span>
              <div class="min-w-0">
                <p class="font-semibold text-slate-800 truncate">\${r.category}</p>
                <p class="text-[11px] text-slate-400 truncate">\${r.note || r.type}</p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <p class="font-bold font-mono \${isExp ? 'text-rose-600' : 'text-purple-600'}">
                \${isExp ? '-' : '+'}\${formatCurrency(r.amount)}
              </p>
              <p class="text-[10px] text-slate-400">\${r.date}</p>
            </div>
          </div>
        \`;
      }).join('');
    }

    function renderTable() {
      const search = (document.getElementById('tableSearchInput').value || '').toLowerCase();
      const filter = document.getElementById('tableTypeFilter').value;
      const tbody = document.getElementById('transactionsTbody');

      const filtered = records.filter(r => {
        const matchesType = filter === 'All' || r.type === filter;
        const matchesSearch = !search || r.category.toLowerCase().includes(search) || (r.note || '').toLowerCase().includes(search) || r.date.includes(search);
        return matchesType && matchesSearch;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-slate-400">No matching records found</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.map(r => {
        const isExp = r.type === 'Expense';
        return \`
          <tr class="hover:bg-slate-50 transition-colors">
            <td class="py-2.5 px-3 font-mono text-slate-600">\${r.date}</td>
            <td class="py-2.5 px-3 font-medium \${isExp ? 'text-rose-600' : 'text-purple-600'}">\${r.type}</td>
            <td class="py-2.5 px-3 font-medium text-slate-900">\${r.category}</td>
            <td class="py-2.5 px-3 text-slate-500 max-w-xs truncate">\${r.note || '—'}</td>
            <td class="py-2.5 px-3 text-right font-mono font-semibold \${isExp ? 'text-rose-600' : 'text-purple-600'}">
              \${isExp ? '-' : '+'}\${formatCurrency(r.amount)}
            </td>
          </tr>
        \`;
      }).join('');
    }

    async function refreshData() {
      const url = getWebAppUrl();
      if (!url) return;

      try {
        const fetchUrl = new URL(url);
        fetchUrl.searchParams.set('action', 'getData');
        fetchUrl.searchParams.set('t', Date.now());

        const res = await fetch(fetchUrl.toString());
        const data = await res.json();
        if (data.status === 'success') {
          if (data.categories) {
            categories.income = data.categories.income || categories.income;
            categories.expense = data.categories.expense || categories.expense;
            populateCategoryDropdown();
          }
          if (Array.isArray(data.records)) {
            records = data.records;
            updateDashboard();
            renderRecentActivity();
            renderTable();
          }
        }
      } catch (err) {
        console.warn('Failed to fetch from Google Apps Script:', err);
      }
    }

    let tabungs = [];
    let generalAmount = 1847.86;

    function getNetBalance() {
      let income = 0;
      let expense = 0;
      records.forEach(r => {
        const amt = Number(r.amount) || 0;
        if (r.type === 'Income') income += amt;
        else expense += amt;
      });
      return Number((income - expense).toFixed(2));
    }

    function initTabungs() {
      try {
        const rawT = localStorage.getItem('gas_tracker_tabungs');
        if (rawT) {
          tabungs = JSON.parse(rawT);
        } else {
          tabungs = [
            { id: 't_makan', name: 'Tabung Makan Bulanan', currentBalance: 600.0, initialAllocation: 600.0 },
            { id: 't_dating', name: 'Tabung Dating & Leisure', currentBalance: 250.0, initialAllocation: 250.0 },
            { id: 't_emergency', name: 'Tabung Kecemasan', currentBalance: 1200.0, initialAllocation: 1200.0 }
          ];
        }
      } catch (e) {
        console.warn(e);
      }
      renderTabungs();
    }

    function saveTabungsToStorage() {
      try {
        localStorage.setItem('gas_tracker_tabungs', JSON.stringify(tabungs));
        localStorage.setItem('gas_tracker_general_amount', generalAmount.toFixed(2));
      } catch (e) {}
    }

    function renderTabungs() {
      const select = document.getElementById('selectTabung');
      const grid = document.getElementById('activeTabungsGrid');
      const genEl = document.getElementById('tabungGeneralAmount');
      const allocEl = document.getElementById('tabungAllocatedTotal');
      const combEl = document.getElementById('tabungCombinedTotal');
      const previewEl = document.getElementById('tabungBalancePreview');

      const netBalance = getNetBalance();
      const totalAllocated = tabungs.reduce((s, t) => s + (Number(t.currentBalance) || 0), 0);
      generalAmount = Number((netBalance - totalAllocated).toFixed(2));
      const combined = netBalance;

      if (genEl) genEl.textContent = (generalAmount < 0 ? '-' : '') + formatCurrency(generalAmount);
      if (allocEl) allocEl.textContent = formatCurrency(totalAllocated);
      if (combEl) combEl.textContent = formatCurrency(combined);

      // Populate select dropdown
      if (select) {
        const currentVal = select.value;
        let optHtml = '<option value="">— Unallocated / General Amount (Bypass Tabung) —</option>';
        for (let i = 0; i < tabungs.length; i++) {
          const t = tabungs[i];
          const isSel = t.id === currentVal ? ' selected' : '';
          optHtml += '<option value="' + t.id + '"' + isSel + '>🏺 ' + t.name + ' (RM ' + t.currentBalance.toFixed(2) + ')</option>';
        }
        select.innerHTML = optHtml;
      }

      handleTabungSelectionChange();

      // Render cards in active tabungs grid
      if (grid) {
        if (tabungs.length === 0) {
          grid.innerHTML = '<div class="col-span-full py-4 text-center text-xs text-slate-400">No Tabung created yet. Click "+ New Tabung" to partition your budget.</div>';
          return;
        }

        let gridHtml = '';
        for (let i = 0; i < tabungs.length; i++) {
          const t = tabungs[i];
          const isDeficit = t.currentBalance < 0;
          const balanceClass = isDeficit ? 'text-rose-600' : 'text-slate-900';
          const prefix = isDeficit ? '-' : '';

          gridHtml += '<div class="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-col justify-between">' +
            '<div>' +
              '<div class="flex items-center justify-between gap-1 mb-1">' +
                '<h4 class="text-xs font-bold text-slate-900 truncate">🏺 ' + t.name + '</h4>' +
                '<button type="button" onclick="deleteTabungPrompt(\'' + t.id + '\')" class="text-slate-300 hover:text-rose-600 text-xs p-0.5">✕</button>' +
              '</div>' +
              '<div class="text-[10px] text-slate-400 uppercase font-semibold">Balance</div>' +
              '<div class="text-lg font-bold font-mono ' + balanceClass + '">' +
                prefix + formatCurrency(t.currentBalance) +
              '</div>' +
            '</div>' +
            '<div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">' +
              '<button type="button" onclick="topUpTabungPrompt(\'' + t.id + '\')" class="text-purple-700 font-semibold hover:underline">+ Top Up</button>' +
              '<span class="text-slate-400">Init: RM ' + (t.initialAllocation || 0).toFixed(0) + '</span>' +
            '</div>' +
          '</div>';
        }
        grid.innerHTML = gridHtml;
      }
    }

    function handleTabungSelectionChange() {
      const select = document.getElementById('selectTabung');
      const preview = document.getElementById('tabungBalancePreview');
      const hint = document.getElementById('tabungHint');
      if (!select || !preview) return;

      const chosenId = select.value;
      const target = tabungs.find(function(t) { return t.id === chosenId; });

      if (target) {
        preview.textContent = 'Jar: RM ' + target.currentBalance.toFixed(2);
        if (hint) {
          hint.innerHTML = '<span class="text-purple-700 font-medium">● Deducts strictly from <strong>' + target.name + '</strong></span>';
        }
      } else {
        preview.textContent = 'General: RM ' + generalAmount.toFixed(2);
        if (hint) {
          hint.innerHTML = 'No Tabung selected. Deducts from unallocated <strong>General Amount</strong>.';
        }
      }
    }

    function toggleNewTabungForm() {
      const box = document.getElementById('newTabungBox');
      if (box) {
        box.classList.toggle('hidden');
      }
    }

    function submitNewTabung() {
      const nameInput = document.getElementById('newTabungName');
      const allocInput = document.getElementById('newTabungAllocation');
      const deductCheck = document.getElementById('newTabungDeductFromGeneral');

      const name = (nameInput.value || '').trim();
      const alloc = parseFloat(allocInput.value) || 0;
      const deduct = deductCheck ? deductCheck.checked : true;

      if (!name) {
        alert('Please enter a Tabung name.');
        return;
      }

      if (deduct && alloc > generalAmount) {
        alert('Allocation (RM ' + alloc.toFixed(2) + ') exceeds available General Amount (RM ' + generalAmount.toFixed(2) + ').');
        return;
      }

      const newT = {
        id: 't_' + Date.now(),
        name: name,
        currentBalance: alloc,
        initialAllocation: alloc
      };

      tabungs.push(newT);
      if (!deduct && alloc > 0) {
        // Log fresh injection as Income
        const inc = {
          id: 'tx_' + Date.now(),
          timestamp: new Date().toISOString(),
          date: new Date().toISOString().split('T')[0],
          type: 'Income',
          category: 'Other Income',
          amount: alloc,
          note: 'Initial funding for Tabung: ' + name
        };
        records.unshift(inc);
        updateDashboard();
        renderRecentActivity();
        renderTable();
      }

      saveTabungsToStorage();
      renderTabungs();

      nameInput.value = '';
      allocInput.value = '';
      toggleNewTabungForm();
    }

    function topUpTabungPrompt(id) {
      const target = tabungs.find(t => t.id === id);
      if (!target) return;
      const amtStr = prompt('Enter amount to top up into "' + target.name + '" (RM):', '50');
      const amt = parseFloat(amtStr);
      if (isNaN(amt) || amt <= 0) return;

      const fromGen = confirm('Transfer RM ' + amt.toFixed(2) + ' from unallocated General Amount?\n(Click Cancel to inject fresh external funds as Income)');
      if (fromGen) {
        if (amt > generalAmount) {
          alert('Insufficient unallocated General Amount!');
          return;
        }
        target.currentBalance = Number((target.currentBalance + amt).toFixed(2));
      } else {
        target.currentBalance = Number((target.currentBalance + amt).toFixed(2));
        const inc = {
          id: 'tx_' + Date.now(),
          timestamp: new Date().toISOString(),
          date: new Date().toISOString().split('T')[0],
          type: 'Income',
          category: 'Other Income',
          amount: amt,
          note: 'Fresh top-up into ' + target.name
        };
        records.unshift(inc);
        updateDashboard();
        renderRecentActivity();
        renderTable();
      }

      saveTabungsToStorage();
      renderTabungs();
    }

    function deleteTabungPrompt(id) {
      const target = tabungs.find(t => t.id === id);
      if (!target) return;
      if (!confirm('Are you sure you want to delete "' + target.name + '"?')) return;

      if (target.currentBalance > 0) {
        if (confirm('Return remaining RM ' + target.currentBalance.toFixed(2) + ' to General Amount?')) {
          generalAmount = Number((generalAmount + target.currentBalance).toFixed(2));
        }
      }

      tabungs = tabungs.filter(t => t.id !== id);
      saveTabungsToStorage();
      renderTabungs();
    }

    async function handleFormSubmit(e) {
      e.preventDefault();
      const date = document.getElementById('inputDate').value;
      const amount = parseFloat(document.getElementById('inputAmount').value);
      const category = document.getElementById('selectCategory').value;
      const note = document.getElementById('inputNote').value.trim();
      const chosenTabungId = document.getElementById('selectTabung').value;
      const alertBox = document.getElementById('formAlert');

      if (!amount || amount <= 0) return;

      const chosenTabung = tabungs.find(t => t.id === chosenTabungId);
      const fullNote = chosenTabung ? (note ? (note + ' [Tabung: ' + chosenTabung.name + ']') : ('[Tabung: ' + chosenTabung.name + ']')) : note;

      const payload = { date, type: currentType, category, amount, note: fullNote };
      const newRecord = { ...payload, id: 'tx_' + Date.now(), timestamp: new Date().toISOString() };

      // Tabung Deduction / Income Addition Logic
      if (currentType === 'Expense') {
        if (chosenTabung) {
          chosenTabung.currentBalance = Number((chosenTabung.currentBalance - amount).toFixed(2));
        } else {
          generalAmount = Number((generalAmount - amount).toFixed(2));
        }
      } else {
        if (chosenTabung) {
          chosenTabung.currentBalance = Number((chosenTabung.currentBalance + amount).toFixed(2));
        } else {
          generalAmount = Number((generalAmount + amount).toFixed(2));
        }
      }
      saveTabungsToStorage();
      renderTabungs();

      // Immediate optimistic update
      records.unshift(newRecord);
      updateDashboard();
      renderRecentActivity();
      renderTable();

      document.getElementById('inputAmount').value = '';
      document.getElementById('inputNote').value = '';

      alertBox.className = 'mb-4 p-3 rounded-lg text-xs bg-purple-50 text-purple-900 border border-purple-200 block';
      alertBox.textContent = 'Logged ' + currentType + ' of ' + formatCurrency(amount) + ' (' + (chosenTabung ? chosenTabung.name : 'General Amount') + ') successfully!';
      setTimeout(() => alertBox.classList.add('hidden'), 3500);

      const url = getWebAppUrl();
      if (!url) return;

      // Sync to Google Sheet
      try {
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        // Fallback GET
        try {
          const getUrl = new URL(url);
          getUrl.searchParams.set('action', 'add');
          getUrl.searchParams.set('date', payload.date);
          getUrl.searchParams.set('type', payload.type);
          getUrl.searchParams.set('category', payload.category);
          getUrl.searchParams.set('amount', payload.amount);
          getUrl.searchParams.set('note', payload.note);
          await fetch(getUrl.toString());
        } catch (fallbackErr) {
          console.error('Save failed:', fallbackErr);
        }
      }
    }

    function openEditNetBalanceModal() {
      const net = getNetBalance();
      const tabTotal = tabungs.reduce((s, t) => s + (Number(t.currentBalance) || 0), 0);
      const curEl = document.getElementById('modalCurrentNetBalance');
      const tabEl = document.getElementById('modalTabungsTotal');
      const targetInput = document.getElementById('modalTargetNetBalance');
      const noteInput = document.getElementById('modalAdjustmentCustomNote');

      if (curEl) curEl.textContent = (net < 0 ? '-' : '') + formatCurrency(net);
      if (tabEl) tabEl.textContent = formatCurrency(tabTotal);
      if (targetInput) targetInput.value = net.toFixed(2);
      if (noteInput) noteInput.value = '';

      updateModalPreview();
      document.getElementById('editNetBalanceModal')?.classList.remove('hidden');
    }

    function closeEditNetBalanceModal() {
      document.getElementById('editNetBalanceModal')?.classList.add('hidden');
    }

    function quickDeltaNetBalance(delta) {
      const input = document.getElementById('modalTargetNetBalance');
      if (!input) return;
      const val = parseFloat(input.value) || getNetBalance();
      input.value = Math.max(0, Number((val + delta).toFixed(2))).toFixed(2);
      updateModalPreview();
    }

    function roundNetBalance(factor) {
      const input = document.getElementById('modalTargetNetBalance');
      if (!input) return;
      const val = parseFloat(input.value) || getNetBalance();
      input.value = (Math.round(val / factor) * factor).toFixed(2);
      updateModalPreview();
    }

    function updateModalPreview() {
      const input = document.getElementById('modalTargetNetBalance');
      const prevEl = document.getElementById('modalAdjustmentPreview');
      const submitBtn = document.getElementById('btnSubmitNetBalance');
      if (!input || !prevEl || !submitBtn) return;

      const target = parseFloat(input.value);
      if (isNaN(target)) {
        prevEl.innerHTML = '<span class="text-rose-600 font-medium">Please enter a valid numeric amount.</span>';
        submitBtn.disabled = true;
        return;
      }

      const net = getNetBalance();
      const diff = Number((target - net).toFixed(2));
      const tabTotal = tabungs.reduce((s, t) => s + (Number(t.currentBalance) || 0), 0);
      const projGen = Number((target - tabTotal).toFixed(2));

      if (Math.abs(diff) < 0.001) {
        prevEl.innerHTML = '<span class="text-slate-500 font-medium">Target matches current balance (RM 0.00 change).</span>';
        submitBtn.disabled = true;
      } else if (diff > 0) {
        prevEl.innerHTML = '<div class="flex items-center justify-between font-semibold text-purple-700"><span>Adjustment:</span><span>+' + formatCurrency(diff) + ' (Income)</span></div><p class="text-slate-600 text-[11px]">Will record an Income transaction to increase Net Balance to <strong>' + formatCurrency(target) + '</strong>.</p><div class="pt-1 border-t border-purple-200/60 text-[11px] text-slate-500 flex justify-between"><span>New General Amount:</span><strong class="text-slate-900">' + (projGen < 0 ? '-' : '') + formatCurrency(projGen) + '</strong></div>';
        submitBtn.disabled = false;
      } else {
        prevEl.innerHTML = '<div class="flex items-center justify-between font-semibold text-rose-700"><span>Adjustment:</span><span>-' + formatCurrency(Math.abs(diff)) + ' (Expense)</span></div><p class="text-slate-600 text-[11px]">Will record an Expense adjustment to reconcile Net Balance to <strong>' + formatCurrency(target) + '</strong>.</p><div class="pt-1 border-t border-purple-200/60 text-[11px] text-slate-500 flex justify-between"><span>New General Amount:</span><strong class="text-slate-900">' + (projGen < 0 ? '-' : '') + formatCurrency(projGen) + '</strong></div>';
        submitBtn.disabled = false;
      }
    }

    async function submitEditNetBalance() {
      const input = document.getElementById('modalTargetNetBalance');
      if (!input) return;
      const target = parseFloat(input.value);
      if (isNaN(target)) return;
      const net = getNetBalance();
      const diff = Number((target - net).toFixed(2));
      if (Math.abs(diff) < 0.001) return;

      const reasonEl = document.getElementById('modalAdjustmentReason');
      const customEl = document.getElementById('modalAdjustmentCustomNote');
      const reason = reasonEl ? reasonEl.value : 'Balance Adjustment';
      const custom = customEl ? customEl.value.trim() : '';
      const note = custom ? (reason + ': ' + custom) : (reason + ' to RM ' + target.toFixed(2));
      const isInc = diff > 0;
      const amt = Math.abs(diff);

      const record = {
        id: 'adj_' + Date.now(),
        timestamp: new Date().toISOString(),
        date: new Date().toISOString().split('T')[0],
        type: isInc ? 'Income' : 'Expense',
        category: isInc ? 'Other Income' : 'Other Expense',
        amount: amt,
        note: note
      };

      records.unshift(record);
      updateDashboard();
      renderRecentActivity();
      renderTable();
      closeEditNetBalanceModal();

      const url = getWebAppUrl();
      if (url) {
        try {
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(record)
          }).catch(console.warn);
        } catch (e) {
          console.warn(e);
        }
      }
    }

    function switchMobileTab(tab) {
      if (window.innerWidth >= 1024) return;
      const secRecord = document.getElementById('sectionRecord');
      const secTabung = document.getElementById('sectionTabung');
      const secDashboard = document.getElementById('sectionDashboard');
      const secCharts = document.getElementById('sectionCharts');
      const secHistory = document.getElementById('sectionHistory');

      const btnRecord = document.getElementById('tabBtnRecord');
      const btnTabung = document.getElementById('tabBtnTabung');
      const btnDashboard = document.getElementById('tabBtnDashboard');
      const btnHistory = document.getElementById('tabBtnHistory');

      const activeClass = 'flex-1 py-1.5 px-1.5 rounded-lg text-xs font-semibold bg-purple-600 text-white shadow-xs';
      const inactiveClass = 'flex-1 py-1.5 px-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900';

      if (btnRecord && btnTabung && btnDashboard && btnHistory) {
        btnRecord.className = tab === 'record' ? activeClass : inactiveClass;
        btnTabung.className = tab === 'tabung' ? activeClass : inactiveClass;
        btnDashboard.className = tab === 'dashboard' ? activeClass : inactiveClass;
        btnHistory.className = tab === 'history' ? activeClass : inactiveClass;
      }

      if (tab === 'record') {
        secRecord?.classList.remove('hidden');
        secTabung?.classList.add('hidden');
        secDashboard?.classList.add('hidden');
        secCharts?.classList.add('hidden');
        secHistory?.classList.add('hidden');
      } else if (tab === 'tabung') {
        secRecord?.classList.add('hidden');
        secTabung?.classList.remove('hidden');
        secDashboard?.classList.add('hidden');
        secCharts?.classList.add('hidden');
        secHistory?.classList.add('hidden');
      } else if (tab === 'dashboard') {
        secRecord?.classList.add('hidden');
        secTabung?.classList.add('hidden');
        secDashboard?.classList.remove('hidden');
        secCharts?.classList.remove('hidden');
        secHistory?.classList.add('hidden');
      } else if (tab === 'history') {
        secRecord?.classList.add('hidden');
        secTabung?.classList.add('hidden');
        secDashboard?.classList.add('hidden');
        secCharts?.classList.add('hidden');
        secHistory?.classList.remove('hidden');
      }
    }

    // Initialize mobile tab state on load
    initTabungs();
    if (window.innerWidth < 1024) {
      switchMobileTab('record');
    }
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) {
        document.getElementById('sectionRecord')?.classList.remove('hidden');
        document.getElementById('sectionTabung')?.classList.remove('hidden');
        document.getElementById('sectionDashboard')?.classList.remove('hidden');
        document.getElementById('sectionCharts')?.classList.remove('hidden');
        document.getElementById('sectionHistory')?.classList.remove('hidden');
      } else {
        switchMobileTab('record');
      }
    });
  </script>
</body>
</html>`;
