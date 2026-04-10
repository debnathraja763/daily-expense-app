let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let myChart;

// Modal open/close logic
function toggleModal() {
    const modal = document.getElementById('modal');
    modal.classList.toggle('hidden');
}
function deleteTransaction(id) {
    if(confirm("Are you sure you want to delete this entry?")) {
        transactions = transactions.filter(t => t.id !== id);
        updateApp();
    }
}

// Data add korar logic
function addTransaction() {
    const amount = document.getElementById('amount').value;
    const desc = document.getElementById('desc').value;
    const type = document.getElementById('type').value;

    if(!amount || !desc) {
        alert("Puro form fillup koro!");
        return;
    }

    const entry = { 
        id: Date.now(), 
        amount: parseFloat(amount), 
        desc, 
        type, 
        date: new Date() 
    };

    transactions.push(entry);
    updateApp();
    
    // Form clear kora
    document.getElementById('amount').value = '';
    document.getElementById('desc').value = '';
    toggleModal(); 
}

// Summary update kora (Income, Expense, Balance)
function updateStats() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);

    const total = income - expense;

    document.getElementById('total-balance').innerText = `₹ ${total.toFixed(2)}`;
    document.getElementById('total-income').innerText = `+₹ ${income}`;
    document.getElementById('total-expense').innerText = `-₹ ${expense}`;
}

// Recent list dekhano
function renderList() {
    const list = document.getElementById('transaction-list');
    list.innerHTML = ''; 

    // Notun entry upore thakbe
    [...transactions].reverse().forEach(t => {
        const div = document.createElement('div');
        div.className = 'card transaction-item';
        div.style.marginBottom = '10px';
        div.style.display = 'flex';
        div.style.justifyContent = 'space-between';
        
       div.innerHTML = `
            <div style="flex: 1;">
                <strong>${t.desc}</strong><br>
                <small style="color: gray;">${new Date(t.date).toLocaleDateString()}</small>
            </div>
            <div style="display: flex; align-items: center; gap: 15px;">
                <span style="font-weight: bold; color: ${t.type === 'income' ? 'var(--green)' : 'var(--red)'}">
                    ${t.type === 'income' ? '+' : '-'} ₹${t.amount}
                </span>
                <button onclick="deleteTransaction(${t.id})" style="background:none; border:none; cursor:pointer; font-size: 18px;">🗑️</button>
            </div>
        `;
        list.appendChild(div);
    });
}

// Graph/Report toiri kora
function updateReport() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const incomeTotal = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expenseTotal = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

    if (myChart) { myChart.destroy(); }

    if (incomeTotal === 0 && expenseTotal === 0) return; // Data na thakle chart hobe na

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Income', 'Expense'],
            datasets: [{
                data: [incomeTotal, expenseTotal],
                backgroundColor: ['#00B894', '#D63031'],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    document.getElementById('weekly-avg').innerText = `₹ ${(expenseTotal / 7).toFixed(2)}`;
    document.getElementById('monthly-proj').innerText = `₹ ${(expenseTotal * 4).toFixed(2)}`;
}

// Tab badlano (Daily vs Report)
function showTab(tabName) {
    const dailyTab = document.getElementById('daily-tab');
    const reportsTab = document.getElementById('reports-tab');
    const buttons = document.querySelectorAll('.tab-btn');

    if(tabName === 'daily') {
        dailyTab.classList.remove('hidden');
        reportsTab.classList.add('hidden');
        buttons[0].classList.add('active');
        buttons[1].classList.remove('active');
    } else {
        dailyTab.classList.add('hidden');
        reportsTab.classList.remove('hidden');
        buttons[0].classList.remove('active');
        buttons[1].classList.add('active');
        updateReport();
    }
}

// Theme switch
document.getElementById('theme-btn').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    document.getElementById('theme-btn').innerText = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
});

// App update function
function updateApp() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
    renderList();
    updateStats();
}

// Initial Load
updateApp();