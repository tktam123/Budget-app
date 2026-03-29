/* ============================================
   Budget Tracker — script.js
   Handles transactions, localStorage, and UI
   ============================================ */

var STORAGE_KEY = 'budgetTransactions';
var transType = 'income';

// Category icons and colours
var categoryIcons = {
    Salary: '💰',
    Freelance: '💻',
    Food: '🍕',
    Transport: '🚌',
    Shopping: '🛍️',
    Bills: '📄',
    Entertainment: '🎮',
    Other: '📌'
};

var catColors = {
    Salary: '#5B9A6F',
    Freelance: '#5B7FB5',
    Food: '#D4894A',
    Transport: '#8B6DB5',
    Shopping: '#C4654A',
    Bills: '#4A9B9B',
    Entertainment: '#D4A84A',
    Other: '#A89B90'
};

// --- Data functions ---

function getTransactions() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function save(txns) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(txns));
    render();
}

// --- UI handlers ---

function setType(type) {
    transType = type;
    document.getElementById('btnIncome').className = type === 'income' ? 'active-inc' : '';
    document.getElementById('btnExpense').className = type === 'expense' ? 'active-exp' : '';
}

function addTransaction() {
    var desc = document.getElementById('desc').value.trim();
    var amount = parseFloat(document.getElementById('amount').value);
    var cat = document.getElementById('category').value;

    if (!desc) {
        alert('Please enter a description.');
        return;
    }
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount.');
        return;
    }

    var txns = getTransactions();
    txns.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        desc: desc,
        amount: amount,
        type: transType,
        category: cat,
        date: new Date().toISOString()
    });
    save(txns);

    // Clear form
    document.getElementById('desc').value = '';
    document.getElementById('amount').value = '';
}

function deleteTransaction(id) {
    var txns = getTransactions().filter(function (t) {
        return t.id !== id;
    });
    save(txns);
}

function clearAll() {
    if (confirm('Clear all transactions?')) {
        save([]);
    }
}

// --- Render UI ---

function render() {
    var txns = getTransactions();
    var income = 0;
    var expense = 0;
    var catTotals = {};

    // Calculate totals
    txns.forEach(function (t) {
        if (t.type === 'income') {
            income += t.amount;
        } else {
            expense += t.amount;
            catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
        }
    });

    var balance = income - expense;

    // Update balance display
    var balEl = document.getElementById('balance');
    balEl.textContent = (balance < 0 ? '-' : '') + '£' + Math.abs(balance).toFixed(2);
    balEl.className = 'balance-amount ' + (balance >= 0 ? 'positive' : 'negative');

    // Update summary
    document.getElementById('totalIncome').textContent = '£' + income.toFixed(2);
    document.getElementById('totalExpense').textContent = '£' + expense.toFixed(2);

    // Render category breakdown
    var bkSection = document.getElementById('breakdownSection');
    var bkList = document.getElementById('breakdownList');
    var catKeys = Object.keys(catTotals);

    if (catKeys.length > 0) {
        bkSection.style.display = 'block';
        var maxCat = Math.max.apply(null, catKeys.map(function (k) { return catTotals[k]; }));

        bkList.innerHTML = catKeys
            .sort(function (a, b) { return catTotals[b] - catTotals[a]; })
            .map(function (k) {
                var pct = (catTotals[k] / maxCat * 100).toFixed(0);
                return '<div class="breakdown-item">' +
                    '<span class="cat-name">' + (categoryIcons[k] || '') + ' ' + k + '</span>' +
                    '<div class="bar-wrap"><div class="bar-fill" style="width:' + pct + '%;background:' + catColors[k] + '"></div></div>' +
                    '<span class="cat-amount" style="color:' + catColors[k] + '">£' + catTotals[k].toFixed(2) + '</span>' +
                    '</div>';
            }).join('');
    } else {
        bkSection.style.display = 'none';
    }

    // Render transaction list
    var list = document.getElementById('transactionList');

    if (txns.length === 0) {
        list.innerHTML = '<div class="empty-state">No transactions yet</div>';
        return;
    }

    list.innerHTML = txns.map(function (t) {
        var d = new Date(t.date);
        var dateStr = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        var isInc = t.type === 'income';

        return '<div class="transaction-item">' +
            '<div class="icon ' + (isInc ? 'inc' : 'exp') + '">' + (categoryIcons[t.category] || '📌') + '</div>' +
            '<div class="info">' +
                '<div class="name">' + t.desc + '</div>' +
                '<div class="cat">' + t.category + '</div>' +
            '</div>' +
            '<div class="amount-col">' +
                '<div class="amt ' + (isInc ? 'inc' : 'exp') + '">' + (isInc ? '+' : '-') + '£' + t.amount.toFixed(2) + '</div>' +
                '<div class="date">' + dateStr + '</div>' +
            '</div>' +
            '<button class="del-btn" onclick="deleteTransaction(\'' + t.id + '\')">&times;</button>' +
            '</div>';
    }).join('');
}

// Initial render
render();
