// Financial Dashboard Implementation
// Separate workflow from invoice processing

class FinancialDashboard {
    constructor() {
        this.transactions = [];
        this.categories = [
            { name: 'salary', type: 'income', budget: 0 },
            { name: 'freelance', type: 'income', budget: 0 },
            { name: 'rent', type: 'expense', budget: 0 },
            { name: 'utilities', type: 'expense', budget: 0 },
            { name: 'materials', type: 'expense', budget: 0 },
            { name: 'other', type: 'expense', budget: 0 }
        ];
        this.settings = {
            defaultPeriod: 'month',
            theme: 'light',
            notificationEmail: '',
            budgetAlerts: true,
            trendNotifications: true
        };
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.searchTerm = '';
        this.filterCategory = '';
        this.filterType = '';
        this.isInitialized = false;
    }

    // Initialize dashboard
    initialize() {
        if (this.isInitialized) return;
        
        // Load sample data
        this.loadSampleData();
        
        // Load settings
        this.loadSettings();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Initialize charts
        this.initializeCharts();
        
        // Update dashboard
        this.updateDashboard();
        
        // Log data for debugging
        console.log('Financial Dashboard initialized with', this.transactions.length, 'transactions');
        
        this.isInitialized = true;
    }

    // Load sample transaction data
    loadSampleData() {
        const sampleData = document.getElementById('sampleTransactions');
        if (sampleData) {
            try {
                this.transactions = JSON.parse(sampleData.value);
            } catch (e) {
                console.error('Error parsing sample data:', e);
                this.transactions = [];
            }
        }
    }

    // Load settings from localStorage
    loadSettings() {
        const savedSettings = localStorage.getItem('financialDashboardSettings');
        if (savedSettings) {
            try {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            } catch (e) {
                console.error('Error loading settings:', e);
            }
        }
    }

    // Save settings to localStorage
    saveSettings() {
        localStorage.setItem('financialDashboardSettings', JSON.stringify(this.settings));
    }

    // Setup event listeners
    setupEventListeners() {
        // Dashboard controls
        const periodSelector = document.getElementById('periodSelector');
        const refreshBtn = document.getElementById('refreshBtn');
        const exportBtn = document.getElementById('exportBtn');

        if (periodSelector) {
            periodSelector.addEventListener('change', (e) => this.handlePeriodChange(e.target.value));
        }

        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshDashboard());
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportData());
        }

        // Transaction modal
        const addTransactionBtn = document.getElementById('addTransactionBtn');
        const transactionModal = document.getElementById('transactionModal');
        const transactionClose = transactionModal?.querySelector('.close');
        const transactionForm = document.getElementById('transactionForm');

        if (addTransactionBtn) {
            addTransactionBtn.addEventListener('click', () => this.openTransactionModal());
        }

        if (transactionClose) {
            transactionClose.addEventListener('click', () => this.closeTransactionModal());
        }

        if (transactionForm) {
            transactionForm.addEventListener('submit', (e) => this.handleTransactionSubmit(e));
        }

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === transactionModal) {
                this.closeTransactionModal();
            }
        });

        // Reports modal
        const viewReportsBtn = document.getElementById('viewReportsBtn');
        const reportsModal = document.getElementById('reportsModal');
        const reportsClose = reportsModal?.querySelector('.close');
        const dateRange = document.getElementById('dateRange');
        const customDateRange = document.getElementById('customDateRange');
        const generateReportBtn = document.getElementById('generateReportBtn');

        if (viewReportsBtn) {
            viewReportsBtn.addEventListener('click', () => this.openReportsModal());
        }

        if (reportsClose) {
            reportsClose.addEventListener('click', () => this.closeReportsModal());
        }

        if (dateRange) {
            dateRange.addEventListener('change', (e) => {
                if (customDateRange) {
                    customDateRange.style.display = e.target.value === 'custom' ? 'block' : 'none';
                }
            });
        }

        if (generateReportBtn) {
            generateReportBtn.addEventListener('click', () => this.generateReport());
        }

        window.addEventListener('click', (e) => {
            if (e.target === reportsModal) {
                this.closeReportsModal();
            }
        });

        // Categories modal
        const manageCategoriesBtn = document.getElementById('manageCategoriesBtn');
        const categoriesModal = document.getElementById('categoriesModal');
        const categoriesClose = categoriesModal?.querySelector('.close');
        const addCategoryBtn = document.getElementById('addCategoryBtn');

        if (manageCategoriesBtn) {
            manageCategoriesBtn.addEventListener('click', () => this.openCategoriesModal());
        }

        if (categoriesClose) {
            categoriesClose.addEventListener('click', () => this.closeCategoriesModal());
        }

        if (addCategoryBtn) {
            addCategoryBtn.addEventListener('click', () => this.addCategory());
        }

        window.addEventListener('click', (e) => {
            if (e.target === categoriesModal) {
                this.closeCategoriesModal();
            }
        });

        // Settings modal
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsModal = document.getElementById('settingsModal');
        const settingsClose = settingsModal?.querySelector('.close');
        const saveSettingsBtn = document.getElementById('saveSettingsBtn');

        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.openSettingsModal());
        }

        if (settingsClose) {
            settingsClose.addEventListener('click', () => this.closeSettingsModal());
        }

        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => this.saveSettingsFromForm());
        }

        window.addEventListener('click', (e) => {
            if (e.target === settingsModal) {
                this.closeSettingsModal();
            }
        });

        // Transaction search and filters
        const searchTransactions = document.getElementById('searchTransactions');
        const filterCategory = document.getElementById('filterCategory');
        const filterType = document.getElementById('filterType');

        if (searchTransactions) {
            searchTransactions.addEventListener('input', (e) => {
                this.searchTerm = e.target.value;
                this.updateTransactionsList();
            });
        }

        if (filterCategory) {
            filterCategory.addEventListener('change', (e) => {
                this.filterCategory = e.target.value;
                this.updateTransactionsList();
            });
        }

        if (filterType) {
            filterType.addEventListener('change', (e) => {
                this.filterType = e.target.value;
                this.updateTransactionsList();
            });
        }

        // Pagination
        const prevPage = document.getElementById('prevPage');
        const nextPage = document.getElementById('nextPage');

        if (prevPage) {
            prevPage.addEventListener('click', () => this.previousPage());
        }

        if (nextPage) {
            nextPage.addEventListener('click', () => this.nextPage());
        }
    }

    // Handle period change
    handlePeriodChange(period) {
        // In a real implementation, this would filter transactions by period
        this.showNotification(`Period changed to ${period}`, 'success');
        this.updateDashboard();
    }

    // Refresh dashboard
    refreshDashboard() {
        this.updateDashboard();
        this.showNotification('Dashboard refreshed', 'success');
    }

    // Export data
    exportData() {
        const dataStr = JSON.stringify(this.transactions, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = 'financial-data.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        this.showNotification('Data exported successfully', 'success');
    }

    // Initialize charts
    initializeCharts() {
        // Initialize income vs expenses chart
        const incomeExpenseCtx = document.getElementById('incomeExpenseChart');
        if (incomeExpenseCtx) {
            this.incomeExpenseChart = new Chart(incomeExpenseCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [
                        {
                            label: 'Income',
                            data: [],
                            borderColor: '#4CAF50',
                            backgroundColor: 'rgba(76, 175, 80, 0.1)',
                            tension: 0.4,
                            fill: true
                        },
                        {
                            label: 'Expenses',
                            data: [],
                            borderColor: '#f44336',
                            backgroundColor: 'rgba(244, 67, 54, 0.1)',
                            tension: 0.4,
                            fill: true
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Monthly Income vs Expenses Trend'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return 'R' + value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            });
        }

        // Initialize expense breakdown chart
        const expenseBreakdownCtx = document.getElementById('expenseBreakdownChart');
        if (expenseBreakdownCtx) {
            this.expenseBreakdownChart = new Chart(expenseBreakdownCtx, {
                type: 'pie',
                data: {
                    labels: [],
                    datasets: [{
                        data: [],
                        backgroundColor: [
                            '#FF6384',
                            '#36A2EB',
                            '#FFCE56',
                            '#4BC0C0',
                            '#9966FF',
                            '#FF9F40'
                        ],
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right',
                        },
                        title: {
                            display: true,
                            text: 'Expense Breakdown by Category'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = ((context.raw / total) * 100).toFixed(1);
                                    return `${context.label}: R${context.raw.toLocaleString()} (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        }
        
        console.log('Charts initialized');
    }

    // Update charts
    updateCharts() {
        this.updateIncomeExpenseChart();
        this.updateExpenseBreakdownChart();
        console.log('Charts updated');
    }

    // Update income vs expenses chart
    updateIncomeExpenseChart() {
        if (!this.incomeExpenseChart) return;

        // Group transactions by month
        const monthlyData = {};
        
        this.transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { income: 0, expenses: 0 };
            }
            
            if (transaction.type === 'income') {
                monthlyData[monthKey].income += transaction.amount;
            } else if (transaction.type === 'expense') {
                monthlyData[monthKey].expenses += transaction.amount;
            }
        });

        // Sort by date and get last 6 months
        const sortedMonths = Object.keys(monthlyData).sort();
        const last6Months = sortedMonths.slice(-6);
        
        const labels = last6Months.map(month => {
            const [year, monthNum] = month.split('-');
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return `${monthNames[parseInt(monthNum) - 1]} ${year}`;
        });
        
        const incomeData = last6Months.map(month => monthlyData[month].income);
        const expensesData = last6Months.map(month => monthlyData[month].expenses);

        // Update chart data
        this.incomeExpenseChart.data.labels = labels;
        this.incomeExpenseChart.data.datasets[0].data = incomeData;
        this.incomeExpenseChart.data.datasets[1].data = expensesData;
        this.incomeExpenseChart.update();
    }

    // Update expense breakdown chart
    updateExpenseBreakdownChart() {
        if (!this.expenseBreakdownChart) return;

        // Group expenses by category
        const categoryTotals = {};
        
        this.transactions.forEach(transaction => {
            if (transaction.type === 'expense') {
                if (!categoryTotals[transaction.category]) {
                    categoryTotals[transaction.category] = 0;
                }
                categoryTotals[transaction.category] += transaction.amount;
            }
        });

        // Convert to arrays for chart
        const labels = Object.keys(categoryTotals);
        const data = Object.values(categoryTotals);
        
        // Update chart data
        this.expenseBreakdownChart.data.labels = labels;
        this.expenseBreakdownChart.data.datasets[0].data = data;
        this.expenseBreakdownChart.update();
    }

    // Open transaction modal
    openTransactionModal(transaction = null) {
        const modal = document.getElementById('transactionModal');
        if (modal) {
            const form = document.getElementById('transactionForm');
            if (form) {
                if (transaction) {
                    // Editing existing transaction - pre-fill form
                    document.getElementById('transactionDate').value = transaction.date;
                    document.getElementById('transactionDescription').value = transaction.description;
                    document.getElementById('transactionAmount').value = transaction.amount;
                    document.getElementById('transactionType').value = transaction.type;
                    document.getElementById('transactionCategory').value = transaction.category;
                    
                    // Change button text to indicate edit mode
                    const submitButton = form.querySelector('button[type="submit"]');
                    if (submitButton) {
                        submitButton.textContent = 'Update Transaction';
                        submitButton.onclick = (e) => this.handleTransactionUpdate(e, transaction.id);
                    }
                } else {
                    // Adding new transaction - clear form and set default date
                    form.reset();
                    const today = new Date().toISOString().split('T')[0];
                    document.getElementById('transactionDate').value = today;
                    
                    // Change button text back to default
                    const submitButton = form.querySelector('button[type="submit"]');
                    if (submitButton) {
                        submitButton.textContent = 'Save Transaction';
                        submitButton.onclick = (e) => this.handleTransactionSubmit(e);
                    }
                }
            }
            
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    // Close transaction modal
    closeTransactionModal() {
        const modal = document.getElementById('transactionModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
            
            // Reset form
            const form = document.getElementById('transactionForm');
            if (form) {
                form.reset();
            }
        }
    }

    // Handle transaction form submission
    handleTransactionSubmit(e) {
        e.preventDefault();
        
        // Get form values directly from inputs
        const date = document.getElementById('transactionDate').value;
        const description = document.getElementById('transactionDescription').value;
        const amount = document.getElementById('transactionAmount').value;
        const type = document.getElementById('transactionType').value;
        const category = document.getElementById('transactionCategory').value;
        
        // Validate required fields
        if (!date || !description || !amount || !type || !category) {
            this.showNotification('Please fill in all required fields.', 'error');
            return;
        }
        
        const transaction = {
            id: Date.now(), // Simple ID generation
            date: date,
            description: description,
            amount: parseFloat(amount),
            type: type,
            category: category
        };
        
        // Add transaction
        this.addTransaction(transaction);
        
        // Close modal and reset form
        this.closeTransactionModal();
        
        // Update dashboard
        this.updateDashboard();
        
        // Show success message
        this.showNotification('Transaction added successfully!', 'success');
    }

    // Handle transaction update
    handleTransactionUpdate(e, transactionId) {
        e.preventDefault();
        
        const form = document.getElementById('transactionForm');
        if (!form) return;
        
        // Get form values directly from inputs
        const date = document.getElementById('transactionDate').value;
        const description = document.getElementById('transactionDescription').value;
        const amount = document.getElementById('transactionAmount').value;
        const type = document.getElementById('transactionType').value;
        const category = document.getElementById('transactionCategory').value;
        
        // Validate required fields
        if (!date || !description || !amount || !type || !category) {
            this.showNotification('Please fill in all required fields.', 'error');
            return;
        }
        
        const updatedTransaction = {
            id: transactionId,
            date: date,
            description: description,
            amount: parseFloat(amount),
            type: type,
            category: category
        };
        
        // Update transaction in array
        const index = this.transactions.findIndex(t => t.id === transactionId);
        if (index !== -1) {
            this.transactions[index] = updatedTransaction;
        }
        
        // Update hidden input
        const transactionData = document.getElementById('transactionData');
        if (transactionData) {
            transactionData.value = JSON.stringify(this.transactions);
        }
        
        // Close modal and reset form
        this.closeTransactionModal();
        
        // Update dashboard
        this.updateDashboard();
        
        // Show success message
        this.showNotification('Transaction updated successfully!', 'success');
    }

    // Add transaction to list
    addTransaction(transaction) {
        this.transactions.push(transaction);
        
        // Save to hidden input (in a real app, this would go to a database)
        const transactionData = document.getElementById('transactionData');
        if (transactionData) {
            transactionData.value = JSON.stringify(this.transactions);
        }
        
        // Check for budget alerts
        this.checkBudgetAlerts(transaction);
    }

    // Check budget alerts
    checkBudgetAlerts(transaction) {
        if (!this.settings.budgetAlerts) return;
        
        const category = this.categories.find(c => c.name === transaction.category);
        if (category && category.budget > 0) {
            const categoryTotal = this.transactions
                .filter(t => t.category === transaction.category && t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);
                
            if (categoryTotal > category.budget) {
                this.showNotification(`Budget exceeded for ${category.name} category!`, 'warning');
            }
        }
    }

    // Update dashboard with current data
    updateDashboard() {
        this.updateSummaryCards();
        this.updateTransactionsList();
        this.updateCharts();
    }

    // Update summary cards
    updateSummaryCards() {
        const totalBalance = document.getElementById('totalBalance');
        const monthlyIncome = document.getElementById('monthlyIncome');
        const monthlyExpenses = document.getElementById('monthlyExpenses');
        const savingsRate = document.getElementById('savingsRate');
        
        if (!totalBalance || !monthlyIncome || !monthlyExpenses || !savingsRate) return;
        
        // Calculate totals
        let income = 0;
        let expenses = 0;
        
        this.transactions.forEach(transaction => {
            if (transaction.type === 'income') {
                income += transaction.amount;
            } else if (transaction.type === 'expense') {
                expenses += transaction.amount;
            }
        });
        
        const balance = income - expenses;
        const savingsPercentage = income > 0 ? ((income - expenses) / income * 100) : 0;
        
        // Update display with comma separators
        totalBalance.textContent = balance.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
        monthlyIncome.textContent = income.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
        monthlyExpenses.textContent = expenses.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
        savingsRate.textContent = `${savingsPercentage.toFixed(1)}%`;
        
        // Add color coding
        totalBalance.style.color = balance >= 0 ? '#4CAF50' : '#f44336';
        monthlyIncome.style.color = '#4CAF50';
        monthlyExpenses.style.color = '#f44336';
        savingsRate.style.color = savingsPercentage >= 20 ? '#4CAF50' : (savingsPercentage >= 10 ? '#FF9800' : '#f44336');
    }

    // Update transactions list with pagination and filtering
    updateTransactionsList() {
        const transactionsList = document.getElementById('transactionsList');
        if (!transactionsList) return;
        
        // Filter transactions
        let filteredTransactions = this.transactions.filter(transaction => {
            const matchesSearch = transaction.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                                transaction.category.toLowerCase().includes(this.searchTerm.toLowerCase());
            const matchesCategory = !this.filterCategory || transaction.category === this.filterCategory;
            const matchesType = !this.filterType || transaction.type === this.filterType;
            
            return matchesSearch && matchesCategory && matchesType;
        });
        
        if (filteredTransactions.length === 0) {
            transactionsList.innerHTML = '<p>No transactions found matching your criteria.</p>';
            this.updatePagination(0);
            return;
        }
        
        // Sort transactions by date (newest first)
        filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Paginate transactions
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedTransactions = filteredTransactions.slice(startIndex, endIndex);
        
        // Create HTML for transactions
        let html = '<div class="transactions-table">';
        html += '<table style="width: 100%; border-collapse: collapse;">';
        html += '<thead><tr style="background-color: #f0f0f0;">';
        html += '<th style="padding: 8px; text-align: left; width: 10%;">Date</th>';
        html += '<th style="padding: 8px; text-align: left; width: 40%;">Description</th>';
        html += '<th style="padding: 8px; text-align: left; width: 15%;">Category</th>';
        html += '<th style="padding: 8px; text-align: center; width: 15%;">Amount</th>';
        html += '<th style="padding: 8px; text-align: center; width: 10%;">Type</th>';
        html += '<th style="padding: 8px; text-align: center; width: 10%;">Actions</th>';
        html += '</tr></thead>';
        html += '<tbody>';
        
        paginatedTransactions.forEach(transaction => {
            const amountColor = transaction.type === 'income' ? '#4CAF50' : '#f44336';
            
            html += `<tr style="border-bottom: 1px solid #ddd;">`;
            html += `<td style="padding: 8px;">${transaction.date}</td>`;
            html += `<td style="padding: 8px;">${transaction.description}</td>`;
            html += `<td style="padding: 8px;">${transaction.category}</td>`;
            html += `<td style="padding: 8px; color: ${amountColor}; font-weight: bold; text-align: right;">${transaction.amount.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>`;
            html += `<td style="padding: 8px; text-align: center;">${transaction.type}</td>`;
            html += `<td style="padding: 8px; text-align: center;">
                <div class="transaction-actions">
                    <button onclick="financialDashboard.editTransaction(${transaction.id})" style="background-color: #2196F3; color: white;">Edit</button>
                    <button onclick="financialDashboard.deleteTransaction(${transaction.id})" style="background-color: #f44336; color: white;">Delete</button>
                </div>
            </td>`;
            html += `</tr>`;
        });
        
        html += '</tbody></table></div>';
        
        transactionsList.innerHTML = html;
        
        // Update pagination controls
        this.updatePagination(filteredTransactions.length);
    }

    // Update pagination controls
    updatePagination(totalItems) {
        const prevPage = document.getElementById('prevPage');
        const nextPage = document.getElementById('nextPage');
        const pageInfo = document.getElementById('pageInfo');
        
        if (!prevPage || !nextPage || !pageInfo) return;
        
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        
        prevPage.disabled = this.currentPage <= 1;
        nextPage.disabled = this.currentPage >= totalPages;
        pageInfo.textContent = `Page ${this.currentPage} of ${totalPages || 1}`;
    }

    // Previous page
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.updateTransactionsList();
        }
    }

    // Next page
    nextPage() {
        const totalPages = Math.ceil(this.transactions.length / this.itemsPerPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.updateTransactionsList();
        }
    }

    // Edit transaction
    editTransaction(transactionId) {
        const transaction = this.transactions.find(t => t.id === transactionId);
        if (transaction) {
            // Open transaction modal in edit mode
            this.openTransactionModal(transaction);
        }
    }

    // Delete transaction
    deleteTransaction(transactionId) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            this.transactions = this.transactions.filter(t => t.id !== transactionId);
            
            // Update hidden input
            const transactionData = document.getElementById('transactionData');
            if (transactionData) {
                transactionData.value = JSON.stringify(this.transactions);
            }
            
            this.updateDashboard();
            this.showNotification('Transaction deleted successfully!', 'success');
        }
    }

    // Open reports modal
    openReportsModal() {
        const modal = document.getElementById('reportsModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    // Close reports modal
    closeReportsModal() {
        const modal = document.getElementById('reportsModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // Generate financial report
    generateReport() {
        const dateRange = document.getElementById('dateRange')?.value || 'month';
        const startDate = document.getElementById('startDate')?.value;
        const endDate = document.getElementById('endDate')?.value;
        
        let filteredTransactions = this.transactions;
        
        // Filter by date range
        const now = new Date();
        let startFilter, endFilter;
        
        switch (dateRange) {
            case 'month':
                startFilter = new Date(now.getFullYear(), now.getMonth(), 1);
                endFilter = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                break;
            case 'quarter':
                const quarter = Math.floor(now.getMonth() / 3);
                startFilter = new Date(now.getFullYear(), quarter * 3, 1);
                endFilter = new Date(now.getFullYear(), (quarter + 1) * 3, 0);
                break;
            case 'year':
                startFilter = new Date(now.getFullYear(), 0, 1);
                endFilter = new Date(now.getFullYear(), 11, 31);
                break;
            case 'custom':
                if (startDate && endDate) {
                    startFilter = new Date(startDate);
                    endFilter = new Date(endDate);
                }
                break;
        }
        
        if (startFilter && endFilter) {
            filteredTransactions = this.transactions.filter(transaction => {
                const transactionDate = new Date(transaction.date);
                return transactionDate >= startFilter && transactionDate <= endFilter;
            });
        }
        
        // Generate report content
        this.displayReport(filteredTransactions, dateRange, startFilter, endFilter);
    }

    // Display generated report
    displayReport(transactions, dateRange, startDate, endDate) {
        const reportsContent = document.getElementById('reportsContent');
        if (!reportsContent) return;
        
        if (transactions.length === 0) {
            reportsContent.innerHTML = '<p>No transactions found for the selected date range.</p>';
            return;
        }
        
        // Calculate report data
        let totalIncome = 0;
        let totalExpenses = 0;
        const categoryTotals = {};
        
        transactions.forEach(transaction => {
            if (transaction.type === 'income') {
                totalIncome += transaction.amount;
            } else if (transaction.type === 'expense') {
                totalExpenses += transaction.amount;
                // Track expenses by category
                if (!categoryTotals[transaction.category]) {
                    categoryTotals[transaction.category] = 0;
                }
                categoryTotals[transaction.category] += transaction.amount;
            }
        });
        
        const netBalance = totalIncome - totalExpenses;
        const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100) : 0;
        
        // Create report HTML
        let html = '<div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px;">';
        html += '<h3>Financial Report</h3>';
        
        if (startDate && endDate) {
            html += `<p><strong>Period:</strong> ${startDate?.toLocaleDateString()} to ${endDate?.toLocaleDateString()}</p>`;
        } else {
            html += `<p><strong>Period:</strong> ${this.getDateRangeLabel(dateRange)}</p>`;
        }
        
        html += '<div style="margin: 15px 0;">';
        html += `<p><strong>Total Income:</strong> <span style="color: #4CAF50;">R${totalIncome.toFixed(2)}</span></p>`;
        html += `<p><strong>Total Expenses:</strong> <span style="color: #f44336;">R${totalExpenses.toFixed(2)}</span></p>`;
        html += `<p><strong>Net Balance:</strong> <span style="color: ${netBalance >= 0 ? '#4CAF50' : '#f44336'}; font-weight: bold;">R${netBalance.toFixed(2)}</span></p>`;
        html += `<p><strong>Savings Rate:</strong> <span style="color: ${savingsRate >= 20 ? '#4CAF50' : (savingsRate >= 10 ? '#FF9800' : '#f44336')}; font-weight: bold;">${savingsRate.toFixed(1)}%</span></p>`;
        html += '</div>';
        
        // Category breakdown
        if (Object.keys(categoryTotals).length > 0) {
            html += '<h4>Expense Breakdown by Category:</h4>';
            html += '<ul>';
            for (const [category, amount] of Object.entries(categoryTotals)) {
                html += `<li><strong>${category}:</strong> R${amount.toFixed(2)}</li>`;
            }
            html += '</ul>';
        }
        
        // Export options
        html += '<div style="margin-top: 20px;">';
        html += '<button onclick="financialDashboard.exportReportAsCSV()" class="activation-btn" style="margin-right: 10px;">Export as CSV</button>';
        html += '<button onclick="financialDashboard.exportReportAsPDF()" class="activation-btn">Export as PDF</button>';
        html += '</div>';
        
        html += '</div>';
        
        reportsContent.innerHTML = html;
    }

    // Export report as CSV
    exportReportAsCSV() {
        this.showNotification('Report exported as CSV', 'success');
        // In a real implementation, this would generate and download a CSV file
    }

    // Export report as PDF
    exportReportAsPDF() {
        this.showNotification('Report exported as PDF', 'success');
        // In a real implementation, this would generate and download a PDF file
    }

    // Get date range label
    getDateRangeLabel(range) {
        const now = new Date();
        switch (range) {
            case 'month':
                return now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            case 'quarter':
                const quarter = Math.floor(now.getMonth() / 3) + 1;
                return `Q${quarter} ${now.getFullYear()}`;
            case 'year':
                return now.getFullYear().toString();
            default:
                return 'Selected Period';
        }
    }

    // Open categories modal
    openCategoriesModal() {
        const modal = document.getElementById('categoriesModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
            this.updateCategoriesList();
        }
    }

    // Close categories modal
    closeCategoriesModal() {
        const modal = document.getElementById('categoriesModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // Update categories list
    updateCategoriesList() {
        const categoriesList = document.getElementById('categoriesList');
        if (!categoriesList) return;
        
        if (this.categories.length === 0) {
            categoriesList.innerHTML = '<p>No categories found.</p>';
            return;
        }
        
        let html = '<div class="categories-list">';
        this.categories.forEach((category, index) => {
            html += `<div class="category-item">
                <div class="category-info">
                    <span class="category-name">${category.name}</span>
                    <span class="category-type">(${category.type})</span>
                    ${category.budget > 0 ? `<span class="category-budget">Budget: R${category.budget.toFixed(2)}</span>` : ''}
                </div>
                <div class="category-actions">
                    <button onclick="financialDashboard.editCategory(${index})">Edit</button>
                    <button onclick="financialDashboard.deleteCategory(${index})" style="background-color: #f44336; color: white;">Delete</button>
                </div>
            </div>`;
        });
        html += '</div>';
        
        categoriesList.innerHTML = html;
    }

    // Add category
    addCategory() {
        const categoryName = document.getElementById('newCategoryName').value;
        const categoryType = document.getElementById('newCategoryType').value;
        const categoryBudget = parseFloat(document.getElementById('categoryBudget').value) || 0;
        
        if (!categoryName) {
            this.showNotification('Please enter a category name', 'error');
            return;
        }
        
        // Check if category already exists
        if (this.categories.some(c => c.name === categoryName)) {
            this.showNotification('Category already exists', 'error');
            return;
        }
        
        this.categories.push({
            name: categoryName,
            type: categoryType,
            budget: categoryBudget
        });
        
        // Clear form
        document.getElementById('newCategoryName').value = '';
        document.getElementById('categoryBudget').value = '';
        
        this.updateCategoriesList();
        this.showNotification('Category added successfully!', 'success');
    }

    // Edit category
    editCategory(index) {
        const category = this.categories[index];
        if (category) {
            document.getElementById('newCategoryName').value = category.name;
            document.getElementById('newCategoryType').value = category.type;
            document.getElementById('categoryBudget').value = category.budget;
            
            // Remove the category temporarily
            this.categories.splice(index, 1);
            this.updateCategoriesList();
            
            this.showNotification(`Editing category: ${category.name}`, 'info');
        }
    }

    // Delete category
    deleteCategory(index) {
        if (confirm('Are you sure you want to delete this category?')) {
            this.categories.splice(index, 1);
            this.updateCategoriesList();
            this.showNotification('Category deleted successfully!', 'success');
        }
    }

    // Open settings modal
    openSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            // Populate form with current settings
            document.getElementById('defaultPeriod').value = this.settings.defaultPeriod;
            document.getElementById('themeSelector').value = this.settings.theme;
            document.getElementById('notificationEmail').value = this.settings.notificationEmail;
            document.getElementById('budgetAlerts').checked = this.settings.budgetAlerts;
            document.getElementById('trendNotifications').checked = this.settings.trendNotifications;
            
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    // Close settings modal
    closeSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // Save settings from form
    saveSettingsFromForm() {
        this.settings.defaultPeriod = document.getElementById('defaultPeriod').value;
        this.settings.theme = document.getElementById('themeSelector').value;
        this.settings.notificationEmail = document.getElementById('notificationEmail').value;
        this.settings.budgetAlerts = document.getElementById('budgetAlerts').checked;
        this.settings.trendNotifications = document.getElementById('trendNotifications').checked;
        
        this.saveSettings();
        this.applyTheme();
        this.showNotification('Settings saved successfully!', 'success');
        this.closeSettingsModal();
    }

    // Apply theme
    applyTheme() {
        if (this.settings.theme === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification-banner');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification-banner ${type}`;
        notification.textContent = message;
        
        // Add to document
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
}

// Global dashboard instance
let financialDashboard = null;

// Initialize financial dashboard
function initializeFinancialDashboard() {
    financialDashboard = new FinancialDashboard();
    financialDashboard.initialize();
    
    // Apply saved theme
    financialDashboard.applyTheme();
    
    // Expose function globally
    window.financialDashboard = financialDashboard;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FinancialDashboard, initializeFinancialDashboard };
}
