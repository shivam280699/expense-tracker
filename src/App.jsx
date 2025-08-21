import React, { useState, useReducer, useEffect, createContext, useContext } from 'react';
import { PlusCircle, TrendingUp, Calendar, DollarSign, Filter, Search, Download, Settings, Moon, Sun, CreditCard, Users, Receipt, AlertTriangle, Target, Repeat, Trash2, Edit3, Eye, EyeOff } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { X, UploadCloud, CheckCircle2 } from 'lucide-react'; // Make sure X, UploadCloud, and CheckCircle2 are imported from lucide-react at the top of the file

// Context for global state
const ExpenseContext = createContext();

// Categories with colors and icons
const DEFAULT_CATEGORIES = {
  'Food & Dining': { color: '#FF6B6B', icon: '🍕' },
  'Shopping': { color: '#4ECDC4', icon: '🛍️' },
  'Transportation': { color: '#45B7D1', icon: '🚗' },
  'Entertainment': { color: '#96CEB4', icon: '🎬' },
  'Bills & Utilities': { color: '#FECA57', icon: '💡' },
  'Healthcare': { color: '#FF9FF3', icon: '🏥' },
  'Education': { color: '#54A0FF', icon: '📚' },
  'Travel': { color: '#5F27CD', icon: '✈️' },
  'Groceries': { color: '#00D2D3', icon: '🛒' },
  'Fuel': { color: '#FF7675', icon: '⛽' },
  'EMI/Loans': { color: '#A29BFE', icon: '🏦' },
  'Investment': { color: '#6C5CE7', icon: '📈' },
  'Other': { color: '#999999', icon: '📦' }
};

// Payment methods with colors and icons
const PAYMENT_METHODS = {
  'UPI': { color: '#00C851', icon: '📱' },
  'Credit Card': { color: '#FF4444', icon: '💳' },
  'Debit Card': { color: '#33B5E5', icon: '💳' },
  'Cash': { color: '#FF8800', icon: '💵' },
  'Net Banking': { color: '#9C27B0', icon: '🏦' },
  'Wallet': { color: '#4CAF50', icon: '👛' }
};

// Main reducer for managing all state changes
function appReducer(state, action) {
  switch (action.type) {
    // Expense Actions
    case 'ADD_EXPENSE': {
      const newExpense = {
        id: Date.now().toString(),
        ...action.payload,
        date: action.payload.date || new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      };
      return {
        ...state,
        expenses: [newExpense, ...state.expenses],
        totalSpent: state.totalSpent + parseFloat(action.payload.amount)
      };
    }
    case 'DELETE_EXPENSE': {
      const expenseToDelete = state.expenses.find(exp => exp.id === action.payload);
      return {
        ...state,
        expenses: state.expenses.filter(exp => exp.id !== action.payload),
        totalSpent: state.totalSpent - (expenseToDelete ? parseFloat(expenseToDelete.amount) : 0)
      };
    }
    case 'UPDATE_EXPENSE': {
      const oldExpense = state.expenses.find(exp => exp.id === action.payload.id);
      const updatedExpenses = state.expenses.map(exp =>
        exp.id === action.payload.id ? { ...exp, ...action.payload } : exp
      );
      const amountDiff = parseFloat(action.payload.amount) - (oldExpense ? parseFloat(oldExpense.amount) : 0);
      return {
        ...state,
        expenses: updatedExpenses,
        totalSpent: state.totalSpent + amountDiff
      };
    }

    // Budget Actions
    case 'ADD_BUDGET':
      return { ...state, budgets: [...state.budgets, { id: Date.now().toString(), ...action.payload }] };
    case 'DELETE_BUDGET':
      return { ...state, budgets: state.budgets.filter(budget => budget.id !== action.payload) };

    // Debt Actions
    case 'ADD_DEBT':
      return { ...state, debts: [...state.debts, { id: Date.now().toString(), ...action.payload }] };
    case 'UPDATE_DEBT':
      return { ...state, debts: state.debts.map(debt => debt.id === action.payload.id ? { ...debt, ...action.payload } : debt) };
    case 'DELETE_DEBT':
      return { ...state, debts: state.debts.filter(debt => debt.id !== action.payload) };

    // Credit Card Actions
    case 'ADD_CREDIT_CARD':
      return { ...state, creditCards: [...state.creditCards, { id: Date.now().toString(), ...action.payload }] };
    case 'UPDATE_CREDIT_CARD':
      return { ...state, creditCards: state.creditCards.map(card => card.id === action.payload.id ? { ...card, ...action.payload } : card) };
    case 'DELETE_CREDIT_CARD':
      return { ...state, creditCards: state.creditCards.filter(card => card.id !== action.payload) };

    // Recurring Expense Actions
    case 'ADD_RECURRING':
      return { ...state, recurringExpenses: [...state.recurringExpenses, { id: Date.now().toString(), ...action.payload }] };
    case 'UPDATE_RECURRING':
      return { ...state, recurringExpenses: state.recurringExpenses.map(rec => rec.id === action.payload.id ? { ...rec, ...action.payload } : rec) };
    case 'DELETE_RECURRING':
      return { ...state, recurringExpenses: state.recurringExpenses.filter(rec => rec.id !== action.payload) };

    // Filter and Search Actions
    case 'SET_FILTER':
      return { ...state, filter: action.payload };
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload };

    // Data Loading
    case 'LOAD_DATA':
      return { ...state, ...action.payload };

    default:
      return state;
  }
}

// Initial state for the application
const initialState = {
  expenses: [],
  totalSpent: 0,
  budgets: [],
  debts: [],
  creditCards: [],
  recurringExpenses: [],
  filter: {
    category: '',
    dateRange: 'all',
    minAmount: '',
    maxAmount: '',
    paymentMethod: ''
  },
  searchQuery: ''
};

// Main App Component
function App() {
  // In the App component, near your other useState hooks
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // State for managing modals
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [showAddDebt, setShowAddDebt] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [showAddRecurring, setShowAddRecurring] = useState(false);

  // Load data from localStorage on initial render
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('financeTrackerData');
      if (savedData) {
        dispatch({ type: 'LOAD_DATA', payload: JSON.parse(savedData) });
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem('financeTrackerData', JSON.stringify(state));
    } catch (error) {
      console.error("Failed to save data to localStorage", error);
    }
  }, [state]);

  const contextValue = { state, dispatch };

  return (
    <ExpenseContext.Provider value={contextValue}>
      <div className={`${darkMode ? 'dark' : ''}`}>
        <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-white transition-colors duration-300">
          <div className="w-full px-6 py-6">
            {/* Header */}
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
              <div>
                <h1 className="text-3xl font-bold">💰 Personal Finance Tracker</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Your complete financial overview</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-4">
                {/* Dark Mode Toggle */}
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Toggle dark mode"
                >
                  {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                {/* "Add Other" Dropdown for secondary actions */}
                <div className="relative">
                  <button
                    onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
                    onBlur={() => setTimeout(() => setIsAddMenuOpen(false), 150)}
                    className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 px-4 py-2 rounded-lg font-semibold transition-colors"
                    aria-label="Add other items"
                  >
                    <span>More</span>
                    <PlusCircle size={16} />
                  </button>
                  {isAddMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-20 border dark:border-gray-700 py-1">
                      <a href="#" onClick={(e) => { e.preventDefault(); setShowAddBudget(true); setIsAddMenuOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">🎯 Budget</a>
                      <a href="#" onClick={(e) => { e.preventDefault(); setShowAddDebt(true); setIsAddMenuOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">👥 Debt/Loan</a>
                      <a href="#" onClick={(e) => { e.preventDefault(); setShowAddCard(true); setIsAddMenuOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">💳 Credit Card</a>
                      <a href="#" onClick={(e) => { e.preventDefault(); setShowAddRecurring(true); setIsAddMenuOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">🔄 Recurring</a>
                    </div>
                  )}
                </div>

                {/* Primary "Add Expense" Button */}
                <button
                  onClick={() => setShowAddExpense(true)}
                  className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow-md hover:shadow-lg"
                >
                  <PlusCircle size={16} />
                  Add Expense
                </button>
              </div>
              {/*</div>*/}
            </header>

            {/* Navigation */}
            <nav className="mb-8">
              <div className="flex space-x-1 border-b border-gray-200 dark:border-gray-700 overflow-x-auto pb-px">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
                  { id: 'expenses', label: 'Expenses', icon: DollarSign },
                  { id: 'budgets', label: 'Budgets', icon: Target },
                  { id: 'debts', label: 'Debts/Loans', icon: Users },
                  { id: 'cards', label: 'Credit Cards', icon: CreditCard },
                  { id: 'recurring', label: 'Recurring', icon: Repeat },
                  { id: 'analytics', label: 'Analytics', icon: Calendar }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-t-lg transition-colors whitespace-nowrap text-sm font-medium ${
                      activeTab === tab.id
                        ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                    }`}
                  >
                    <tab.icon size={16} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto w-full">
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'expenses' && <ExpensesList />}
              {activeTab === 'budgets' && <BudgetsTab />}
              {activeTab === 'debts' && <DebtsTab />}
              {activeTab === 'cards' && <CreditCardsTab />}
              {activeTab === 'recurring' && <RecurringTab />}
              {activeTab === 'analytics' && <Analytics />}
            </main>

            {/* Modals */}
            {showAddExpense && <AddExpenseModal onClose={() => setShowAddExpense(false)} />}
            {showAddBudget && <AddBudgetModal onClose={() => setShowAddBudget(false)} />}
            {showAddDebt && <AddDebtModal onClose={() => setShowAddDebt(false)} />}
            {showAddCard && <AddCreditCardModal onClose={() => setShowAddCard(false)} />}
            {showAddRecurring && <AddRecurringModal onClose={() => setShowAddRecurring(false)} />}
          </div>
        </div>
      </div>
    </ExpenseContext.Provider>
  );
}


// --- All Components --- //

// Dashboard Component
function Dashboard() {
    const { state } = useContext(ExpenseContext);
    
    const thisMonth = new Date().toISOString().slice(0, 7);
    const thisMonthExpenses = state.expenses.filter(exp => exp.date.startsWith(thisMonth));
    const thisMonthTotal = thisMonthExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
    
    const lastMonthDate = new Date();
    lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
    const lastMonthStr = lastMonthDate.toISOString().slice(0, 7);
    const lastMonthExpenses = state.expenses.filter(exp => exp.date.startsWith(lastMonthStr));
    const lastMonthTotal = lastMonthExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
    
    const changePercent = lastMonthTotal > 0 ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal * 100) : (thisMonthTotal > 0 ? 100 : 0);

    const budgetAlerts = state.budgets.map(budget => {
        const spent = thisMonthExpenses
            .filter(exp => exp.category === budget.category)
            .reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
        const percentage = (spent / budget.amount) * 100;
        return { ...budget, spent, percentage };
    }).filter(b => b.percentage >= 80);

    const totalOwedToMe = state.debts.filter(d => d.type === 'owed_to_me').reduce((sum, d) => sum + parseFloat(d.amount), 0);
    const totalIOwe = state.debts.filter(d => d.type === 'i_owe').reduce((sum, d) => sum + parseFloat(d.amount), 0);

    const upcomingDues = state.creditCards.filter(card => {
        if (!card.dueDate) return false;
        const dueDate = new Date(card.dueDate);
        const today = new Date();
        const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 7;
    });

    return (
        <div className="space-y-6">
            {(budgetAlerts.length > 0 || upcomingDues.length > 0) && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="text-yellow-600" size={20} />
                        <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">Alerts</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                        {budgetAlerts.map(budget => (
                            <p key={budget.id} className="text-yellow-700 dark:text-yellow-300">
                                🎯 Budget alert: You've spent ₹{budget.spent.toLocaleString('en-IN')} ({budget.percentage.toFixed(0)}%) of your ₹{parseFloat(budget.amount).toLocaleString('en-IN')} budget for {budget.category}.
                            </p>
                        ))}
                        {upcomingDues.map(card => (
                            <p key={card.id} className="text-yellow-700 dark:text-yellow-300">
                                💳 Credit card due: {card.name} payment of ₹{parseFloat(card.outstandingAmount).toLocaleString('en-IN')} is due on {card.dueDate}.
                            </p>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Monthly Spending */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">This Month</p>
                    <p className="text-2xl font-bold">₹{thisMonthTotal.toLocaleString('en-IN')}</p>
                    <div className={`flex items-center gap-1 mt-2 text-sm ${changePercent >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                        <span>{changePercent >= 0 ? '↗' : '↘'}</span>
                        <span>{Math.abs(changePercent).toFixed(1)}% vs last month</span>
                    </div>
                </div>
                {/* Owed to Me */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Owed to Me</p>
                    <p className="text-2xl font-bold text-green-600">₹{totalOwedToMe.toLocaleString('en-IN')}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">{state.debts.filter(d => d.type === 'owed_to_me').length} active records</p>
                </div>
                {/* I Owe */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">I Owe</p>
                    <p className="text-2xl font-bold text-red-600">₹{totalIOwe.toLocaleString('en-IN')}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">{state.debts.filter(d => d.type === 'i_owe').length} active records</p>
                </div>
                {/* Credit Card Dues */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Credit Card Dues</p>
                    <p className="text-2xl font-bold text-orange-500">₹{state.creditCards.reduce((sum, card) => sum + parseFloat(card.outstandingAmount || 0), 0).toLocaleString('en-IN')}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">{upcomingDues.length} cards due soon</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Budget Progress */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4">Budget Progress</h3>
                    {state.budgets.length > 0 ? (
                        <div className="space-y-4">
                            {state.budgets.slice(0, 4).map(budget => {
                                const spent = thisMonthExpenses.filter(exp => exp.category === budget.category).reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
                                const percentage = Math.min((spent / budget.amount) * 100, 100);
                                return (
                                    <div key={budget.id}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="font-medium">{budget.category}</span>
                                            <span>₹{spent.toLocaleString('en-IN')} / ₹{parseFloat(budget.amount).toLocaleString('en-IN')}</span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                            <div className={`h-2.5 rounded-full ${percentage >= 100 ? 'bg-red-500' : percentage >= 80 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${percentage}%` }}></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-10 text-gray-500">
                            <Target size={40} className="mx-auto mb-2 opacity-50" />
                            <p>No budgets set yet.</p>
                        </div>
                    )}
                </div>

                {/* Recent Expenses */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4">Recent Expenses</h3>
                    {state.expenses.length > 0 ? (
                        <div className="space-y-3">
                            {state.expenses.slice(0, 5).map(expense => (
                                <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{DEFAULT_CATEGORIES[expense.category]?.icon || '📦'}</span>
                                        <div>
                                            <p className="font-medium">{expense.description}</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{expense.category}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold">₹{parseFloat(expense.amount).toLocaleString('en-IN')}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(expense.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10 text-gray-500">
                            <DollarSign size={40} className="mx-auto mb-2 opacity-50" />
                            <p>No expenses recorded yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}


// Expenses List Component
function ExpensesList() {
    const { state, dispatch } = useContext(ExpenseContext);

    const filteredExpenses = state.expenses.filter(expense => {
        const { category, dateRange, minAmount, maxAmount, paymentMethod } = state.filter;
        const { searchQuery } = state;
        
        const matchesSearch = searchQuery ? (expense.description.toLowerCase().includes(searchQuery.toLowerCase()) || expense.category.toLowerCase().includes(searchQuery.toLowerCase())) : true;
        const matchesCategory = category ? expense.category === category : true;
        const matchesPaymentMethod = paymentMethod ? expense.paymentMethod === paymentMethod : true;
        const matchesAmount = (!minAmount || parseFloat(expense.amount) >= parseFloat(minAmount)) && (!maxAmount || parseFloat(expense.amount) <= parseFloat(maxAmount));
        
        let matchesDate = true;
        if (dateRange !== 'all') {
            const expenseDate = new Date(expense.date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (dateRange === 'today') {
                matchesDate = expenseDate.getTime() === today.getTime();
            } else if (dateRange === 'week') {
                const weekAgo = new Date(today);
                weekAgo.setDate(today.getDate() - 7);
                matchesDate = expenseDate >= weekAgo;
            } else if (dateRange === 'month') {
                const monthAgo = new Date(today);
                monthAgo.setMonth(today.getMonth() - 1);
                matchesDate = expenseDate >= monthAgo;
            }
        }
        return matchesSearch && matchesCategory && matchesPaymentMethod && matchesAmount && matchesDate;
    });

    const exportToCSV = () => {
        const headers = ['Date', 'Description', 'Amount', 'Category', 'Payment Method', 'Notes'];
        const csvContent = [
            headers.join(','),
            ...filteredExpenses.map(e => [e.date, `"${e.description}"`, e.amount, e.category, e.paymentMethod || '', `"${e.notes || ''}"`].join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "expenses.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md border dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                    <input type="text" placeholder="Search..." value={state.searchQuery} onChange={e => dispatch({ type: 'SET_SEARCH', payload: e.target.value })} className="w-full form-input" />
                    <select value={state.filter.category} onChange={e => dispatch({ type: 'SET_FILTER', payload: { ...state.filter, category: e.target.value } })} className="form-input">
                        <option value="">All Categories</option>
                        {Object.keys(DEFAULT_CATEGORIES).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select value={state.filter.paymentMethod} onChange={e => dispatch({ type: 'SET_FILTER', payload: { ...state.filter, paymentMethod: e.target.value } })} className="form-input">
                        <option value="">All Payment Methods</option>
                        {Object.keys(PAYMENT_METHODS).map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select value={state.filter.dateRange} onChange={e => dispatch({ type: 'SET_FILTER', payload: { ...state.filter, dateRange: e.target.value } })} className="form-input">
                        <option value="all">All Time</option>
                        <option value="today">Today</option>
                        <option value="week">Last 7 Days</option>
                        <option value="month">Last 30 Days</option>
                    </select>
                    <input type="number" placeholder="Min amount" value={state.filter.minAmount} onChange={e => dispatch({ type: 'SET_FILTER', payload: { ...state.filter, minAmount: e.target.value } })} className="form-input" />
                    <input type="number" placeholder="Max amount" value={state.filter.maxAmount} onChange={e => dispatch({ type: 'SET_FILTER', payload: { ...state.filter, maxAmount: e.target.value } })} className="form-input" />
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t dark:border-gray-600">
                    <p className="text-sm text-gray-500">Showing {filteredExpenses.length} of {state.expenses.length} expenses</p>
                    <button onClick={exportToCSV} className="text-blue-500 hover:text-blue-600 text-sm flex items-center gap-1"><Download size={16} /> Export CSV</button>
                </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border dark:border-gray-700 overflow-hidden">
                {filteredExpenses.length > 0 ? (
                    <div className="divide-y dark:divide-gray-700">
                        {filteredExpenses.map(expense => <ExpenseItem key={expense.id} expense={expense} />)}
                    </div>
                ) : (
                    <div className="text-center py-12 text-gray-500"><Filter size={48} className="mx-auto mb-4 opacity-50" /><p>No expenses found.</p></div>
                )}
            </div>
        </div>
    );
}

// Expense Item Component
// Replace the entire ExpenseItem component
function ExpenseItem({ expense }) {
    const { dispatch } = useContext(ExpenseContext);
    const [isEditing, setIsEditing] = useState(false);
    const [showReceipt, setShowReceipt] = useState(false);

    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this expense?')) {
            dispatch({ type: 'DELETE_EXPENSE', payload: expense.id });
        }
    };

    return (
        <div className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
            <div className="grid grid-cols-12 gap-x-3 items-center">
                {/* Icon */}
                <div className="col-span-2 sm:col-span-1">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center text-xl relative" style={{ backgroundColor: DEFAULT_CATEGORIES[expense.category]?.color || '#999' }}>
                        {DEFAULT_CATEGORIES[expense.category]?.icon || '📦'}
                        {expense.receiptImage && <div className="absolute -top-1.5 -right-1.5 bg-green-500 w-4 h-4 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-700"><Receipt size={8} className="text-white" /></div>}
                    </div>
                </div>

                {/* Description & Metadata */}
                <div className="col-span-10 sm:col-span-7 md:col-span-8">
                    <h4 className="font-semibold">{expense.description}</h4>
                    <div className="flex items-center gap-2 flex-wrap text-xs text-gray-500 dark:text-gray-400">
                        <span>{expense.category}</span>
                        <span>•</span>
                        <span>{new Date(expense.date).toLocaleDateString()}</span>
                        {expense.paymentMethod && <><span>•</span><span className="flex items-center gap-1">{PAYMENT_METHODS[expense.paymentMethod]?.icon} {expense.paymentMethod}</span></>}
                    </div>
                </div>

                {/* Amount & Actions */}
                <div className="col-span-12 sm:col-span-4 md:col-span-3 mt-2 sm:mt-0 flex items-center justify-between">
                    <span className="text-lg font-bold sm:order-2 sm:ml-auto">₹{parseFloat(expense.amount).toLocaleString('en-IN')}</span>
                    <div className="flex gap-1 sm:order-1 sm:mr-4">
                        {expense.receiptImage && <button onClick={() => setShowReceipt(true)} className="text-gray-400 hover:text-green-500 p-1 transition-colors" title="View Receipt"><Eye size={16} /></button>}
                        <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-500 p-1 transition-colors" title="Edit"><Edit3 size={16} /></button>
                        <button onClick={handleDelete} className="text-gray-400 hover:text-red-500 p-1 transition-colors" title="Delete"><Trash2 size={16} /></button>
                    </div>
                </div>
            </div>

            {isEditing && <EditExpenseModal expense={expense} onClose={() => setIsEditing(false)} />}
            {showReceipt && expense.receiptImage && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 max-w-2xl max-h-full overflow-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">Receipt</h3>
                            <button onClick={() => setShowReceipt(false)} className="p-1 text-gray-500 hover:text-gray-300">&times;</button>
                        </div>
                        <img src={expense.receiptImage} alt="Receipt" className="max-w-full h-auto rounded-lg" />
                    </div>
                </div>
            )}
        </div>
    );
}

// Analytics Component
function Analytics() {
    const { state } = useContext(ExpenseContext);

    const monthlyTrend = state.expenses.reduce((acc, exp) => {
        const month = exp.date.slice(0, 7);
        acc[month] = (acc[month] || 0) + parseFloat(exp.amount);
        return acc;
    }, {});
    const monthlyData = Object.entries(monthlyTrend).sort(([a], [b]) => a.localeCompare(b)).slice(-12).map(([month, amount]) => ({ month, amount }));

    const categoryAnalysis = state.expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + parseFloat(exp.amount);
        return acc;
    }, {});
    const categoryData = Object.entries(categoryAnalysis).map(([name, value]) => ({ name, value, color: DEFAULT_CATEGORIES[name]?.color || '#999' })).sort((a, b) => b.value - a.value);

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
                <h3 className="text-xl font-semibold mb-4">Monthly Spending Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                        <Line type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
                <h3 className="text-xl font-semibold mb-4">Spending by Category</h3>
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={categoryData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={120} />
                        <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                        <Bar dataKey="value">
                            {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

// Budgets Tab Component
function BudgetsTab() {
    const { state, dispatch } = useContext(ExpenseContext);
    const thisMonth = new Date().toISOString().slice(0, 7);
    const thisMonthExpenses = state.expenses.filter(exp => exp.date.startsWith(thisMonth));

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {state.budgets.map(budget => {
                const spent = thisMonthExpenses.filter(e => e.category === budget.category).reduce((sum, e) => sum + parseFloat(e.amount), 0);
                const percentage = Math.min((spent / budget.amount) * 100, 100);
                const remaining = Math.max(budget.amount - spent, 0);
                return (
                    <div key={budget.id} className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-md border dark:border-gray-700 flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100">{budget.category}</h3>
                            <button onClick={() => dispatch({ type: 'DELETE_BUDGET', payload: budget.id })} className="text-gray-400 hover:text-red-500 transition-colors p-1 -mr-1 -mt-1"><Trash2 size={16} /></button>
                        </div>
                        <div className="flex-grow space-y-3">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                ₹{spent.toLocaleString('en-IN')} spent of ₹{parseFloat(budget.amount).toLocaleString('en-IN')}
                            </p>
                            <div>
                                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                                    <span>Progress</span>
                                    <span className="font-semibold">{percentage.toFixed(0)}%</span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                    <div 
                                        className={`h-2.5 rounded-full transition-all duration-500 ${percentage >= 100 ? 'bg-red-500' : percentage >= 80 ? 'bg-yellow-500' : 'bg-green-500'}`} 
                                        style={{ width: `${percentage}%` }}>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className={`text-right text-sm font-semibold mt-4 ${remaining === 0 ? 'text-red-500' : 'text-gray-600 dark:text-gray-300'}`}>
                            ₹{remaining.toLocaleString('en-IN')} remaining
                        </div>
                    </div>
                );
            })}
            {state.budgets.length === 0 && <div className="col-span-full text-center py-12 text-gray-500"><Target size={48} className="mx-auto mb-4 opacity-50" /><p>No budgets set.</p></div>}
        </div>
    );
}

// Debts Tab Component
function DebtsTab() {
    const { state } = useContext(ExpenseContext);
    const owedToMe = state.debts.filter(d => d.type === 'owed_to_me');
    const iOwe = state.debts.filter(d => d.type === 'i_owe');

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border dark:border-gray-700">
                <h3 className="font-semibold p-4 border-b dark:border-gray-700">Money Owed to Me 💰</h3>
                <div className="p-4 space-y-3">
                    {owedToMe.length > 0 ? owedToMe.map(debt => <DebtItem key={debt.id} debt={debt} />) : <p className="text-center text-gray-500 py-4">No one owes you money.</p>}
                </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border dark:border-gray-700">
                <h3 className="font-semibold p-4 border-b dark:border-gray-700">Money I Owe 💸</h3>
                <div className="p-4 space-y-3">
                    {iOwe.length > 0 ? iOwe.map(debt => <DebtItem key={debt.id} debt={debt} />) : <p className="text-center text-gray-500 py-4">You don't owe anyone money.</p>}
                </div>
            </div>
        </div>
    );
}

// Debt Item Component
function DebtItem({ debt }) {
    const { dispatch } = useContext(ExpenseContext);
    const [isEditing, setIsEditing] = useState(false);
    const isOverdue = debt.dueDate && new Date(debt.dueDate) < new Date();

    return (
        <div className={`p-3 rounded-lg border ${isOverdue ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700'}`}>
            <div className="flex items-center justify-between">
                <div>
                    <h4 className="font-semibold">{debt.personName}</h4>
                    <p className="text-sm text-gray-500">{debt.description}</p>
                    <p className={`text-sm ${isOverdue ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>Due: {debt.dueDate || 'N/A'}</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`text-lg font-bold ${debt.type === 'owed_to_me' ? 'text-green-600' : 'text-red-600'}`}>₹{parseFloat(debt.amount).toLocaleString('en-IN')}</span>
                    <button onClick={() => setIsEditing(true)} className="text-blue-500 p-1"><Edit3 size={16} /></button>
                    <button onClick={() => dispatch({ type: 'DELETE_DEBT', payload: debt.id })} className="text-red-500 p-1"><Trash2 size={16} /></button>
                </div>
            </div>
            {isEditing && <EditDebtModal debt={debt} onClose={() => setIsEditing(false)} />}
        </div>
    );
}

// Credit Cards Tab Component
function CreditCardsTab() {
    const { state } = useContext(ExpenseContext);
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {state.creditCards.map(card => <CreditCardItem key={card.id} card={card} />)}
            {state.creditCards.length === 0 && <div className="col-span-full text-center py-12 text-gray-500"><CreditCard size={48} className="mx-auto mb-4 opacity-50" /><p>No credit cards added.</p></div>}
        </div>
    );
}

// Credit Card Item Component
function CreditCardItem({ card }) {
    const { dispatch } = useContext(ExpenseContext);
    const [isEditing, setIsEditing] = useState(false);
    const isDueSoon = card.dueDate && (new Date(card.dueDate) - new Date()) / (1000 * 3600 * 24) <= 7;
    
    return (
        <div className={`p-6 rounded-xl shadow-md border ${isDueSoon ? 'border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20' : 'bg-white dark:bg-gray-800 dark:border-gray-700'}`}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold">{card.name}</h3>
                    <p className="text-sm text-gray-500">**** {card.lastFourDigits}</p>
                </div>
                <div className="flex gap-1">
                    <button onClick={() => setIsEditing(true)} className="text-blue-500 p-1"><Edit3 size={16} /></button>
                    <button onClick={() => dispatch({ type: 'DELETE_CREDIT_CARD', payload: card.id })} className="text-red-500 p-1"><Trash2 size={16} /></button>
                </div>
            </div>
            <div className="space-y-2">
                <div className="flex justify-between text-sm"><span>Outstanding</span><span className="font-semibold">₹{parseFloat(card.outstandingAmount || 0).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between text-sm"><span>Credit Limit</span><span className="font-semibold">₹{parseFloat(card.creditLimit || 0).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between text-sm"><span>Due Date</span><span className="font-semibold">{card.dueDate || 'N/A'}</span></div>
            </div>
            {isEditing && <EditCreditCardModal card={card} onClose={() => setIsEditing(false)} />}
        </div>
    );
}

// Recurring Tab Component
function RecurringTab() {
    const { state } = useContext(ExpenseContext);
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border dark:border-gray-700">
            <h3 className="font-semibold p-4 border-b dark:border-gray-700">Recurring Expenses</h3>
            <div className="p-4 space-y-3">
                {state.recurringExpenses.length > 0 ? state.recurringExpenses.map(rec => <RecurringItem key={rec.id} recurring={rec} />) : <p className="text-center text-gray-500 py-4">No recurring expenses set up.</p>}
            </div>
        </div>
    );
}

// Recurring Item Component
function RecurringItem({ recurring }) {
    const { dispatch } = useContext(ExpenseContext);
    const [isEditing, setIsEditing] = useState(false);
    return (
        <div className="p-3 rounded-lg border bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600">
            <div className="flex items-center justify-between">
                <div>
                    <h4 className="font-semibold">{recurring.description}</h4>
                    <p className="text-sm text-gray-500">{recurring.category} • {recurring.frequency}</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-lg font-bold">₹{parseFloat(recurring.amount).toLocaleString('en-IN')}</span>
                    <button onClick={() => setIsEditing(true)} className="text-blue-500 p-1"><Edit3 size={16} /></button>
                    <button onClick={() => dispatch({ type: 'DELETE_RECURRING', payload: recurring.id })} className="text-red-500 p-1"><Trash2 size={16} /></button>
                </div>
            </div>
            {isEditing && <EditRecurringModal recurring={recurring} onClose={() => setIsEditing(false)} />}
        </div>
    );
}


// --- All Modals --- //


// Base Modal Component
function Modal({ title, onClose, children, size = "md" }) {
    const sizeClasses = {
        sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl"
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full ${sizeClasses[size]} max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200`}>
                {/* Sticky Header */}
                <div className="sticky top-0 bg-white dark:bg-gray-800 px-8 py-5 border-b border-gray-100 dark:border-gray-800 rounded-t-2xl z-10">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
                        <button 
                            onClick={onClose} 
                            className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 flex items-center justify-center"
                            aria-label="Close modal"
                        >
                            <X size={20} className="text-gray-600 dark:text-gray-300" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="overflow-y-auto px-8 pb-8 pt-6">
                    {children}
                </div>
            </div>
        </div>
    );
}

function AddExpenseModal({ onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState({ description: '', amount: '', category: '', paymentMethod: '', date: new Date().toISOString().split('T')[0], notes: '', receiptImage: null, receiptName: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.description && formData.amount && formData.category) {
            dispatch({ type: 'ADD_EXPENSE', payload: formData });
            onClose();
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setFormData({ ...formData, receiptImage: reader.result, receiptName: file.name });
            reader.readAsDataURL(file);
        }
    };

    const formFieldClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base";

    return (
        <Modal title="Add New Expense" onClose={onClose} size="lg">
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    {/* Description */}
                    <div className="space-y-2">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description <span className="text-red-500">*</span></label>
                        <input id="description" type="text" placeholder="e.g., Dinner with colleagues" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required className={formFieldClass} />
                    </div>

                    {/* Amount & Date */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">₹</span>
                                <input id="amount" type="number" placeholder="0.00" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required className={`${formFieldClass} pl-8`} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                            <input id="date" type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className={formFieldClass} />
                        </div>
                    </div>

                    {/* Category & Payment Method */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category <span className="text-red-500">*</span></label>
                            <select id="category" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required className={formFieldClass}>
                                <option value="" disabled>Select a category</option>
                                {Object.keys(DEFAULT_CATEGORIES).map(c => <option key={c} value={c}>{DEFAULT_CATEGORIES[c].icon} {c}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Method</label>
                            <select id="paymentMethod" value={formData.paymentMethod} onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })} className={formFieldClass}>
                                <option value="">Select a payment method</option>
                                {Object.keys(PAYMENT_METHODS).map(m => <option key={m} value={m}>{PAYMENT_METHODS[m].icon} {m}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Receipt Upload */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Receipt</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} id="receipt-upload" className="hidden" />
                        <label htmlFor="receipt-upload" className="w-full flex items-center justify-center px-4 py-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-blue-400 transition-colors duration-200 bg-gray-50 dark:bg-gray-800/50">
                            {formData.receiptImage ? (
                                <div className="text-center text-green-500">
                                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2" />
                                    <p className="text-sm font-semibold">{formData.receiptName}</p>
                                    <p className="text-xs text-gray-400 mt-1">Click to upload a different file</p>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <UploadCloud className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Click to upload receipt image</p>
                                    <p className="text-xs text-gray-400 mt-1">PNG or JPG</p>
                                </div>
                            )}
                        </label>
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
                        <textarea id="notes" placeholder="Add any extra details..." value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} className={`${formFieldClass} min-h-[80px]`} />
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-6 mt-8 border-t border-gray-100 dark:border-gray-800">
                    <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 text-base">Cancel</button>
                    <button type="submit" className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 text-base">Add Expense</button>
                </div>
            </form>
        </Modal>
    );
}

function EditExpenseModal({ expense, onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState(expense);

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch({ type: 'UPDATE_EXPENSE', payload: formData });
        onClose();
    };
    
    return (
        <Modal title="Edit Expense" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Form fields identical to AddExpenseModal, pre-filled with `formData` */}
                <input type="text" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required className="form-input" />
                <input type="number" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required className="form-input" />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required className="form-input">
                    {Object.keys(DEFAULT_CATEGORIES).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {/* ... other fields ... */}
                <div className="flex gap-3 pt-2">
                    <button type="button" onClick={onClose} className="btn-secondary w-full">Cancel</button>
                    <button type="submit" className="btn-primary w-full">Update</button>
                </div>
            </form>
        </Modal>
    );
}

function AddBudgetModal({ onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState({ category: '', amount: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.category && formData.amount) {
            dispatch({ type: 'ADD_BUDGET', payload: formData });
            onClose();
        }
    };

    const formFieldClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base";

    return (
        <Modal title="Set New Budget" onClose={onClose} size="md">
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category <span className="text-red-500">*</span></label>
                        <select id="category" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required className={formFieldClass}>
                            <option value="" disabled>Select a category</option>
                            {Object.keys(DEFAULT_CATEGORIES).map(c => <option key={c} value={c}>{DEFAULT_CATEGORIES[c].icon} {c}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Budget Amount <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">₹</span>
                            <input id="amount" type="number" placeholder="0.00" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required className={`${formFieldClass} pl-8`} />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 pt-6 mt-8 border-t border-gray-100 dark:border-gray-800">
                    <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 text-base">Cancel</button>
                    <button type="submit" className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 text-base">Set Budget</button>
                </div>
            </form>
        </Modal>
    );
}

// Add/Edit Debt Modal
function AddDebtModal({ onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState({ personName: '', amount: '', type: 'owed_to_me', description: '', dueDate: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.personName && formData.amount) {
            dispatch({ type: 'ADD_DEBT', payload: formData });
            onClose();
        }
    };

    return <DebtFormModal title="Add Debt / Loan" formData={formData} setFormData={setFormData} handleSubmit={handleSubmit} onClose={onClose} submitText="Add Debt" />;
}

function EditDebtModal({ debt, onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState(debt);

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch({ type: 'UPDATE_DEBT', payload: formData });
        onClose();
    };

    return <DebtFormModal title="Edit Debt / Loan" formData={formData} setFormData={setFormData} handleSubmit={handleSubmit} onClose={onClose} submitText="Update Debt" />;
}

// A reusable form component for both Add and Edit Debt modals
function DebtFormModal({ title, formData, setFormData, handleSubmit, onClose, submitText }) {
    const formFieldClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base";

    return (
        <Modal title={title} onClose={onClose} size="lg">
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                        <select id="type" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className={formFieldClass}>
                            <option value="owed_to_me">Someone owes me</option>
                            <option value="i_owe">I owe someone</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="personName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Person's Name <span className="text-red-500">*</span></label>
                        <input id="personName" type="text" placeholder="e.g., John Doe" value={formData.personName} onChange={e => setFormData({ ...formData, personName: e.target.value })} required className={formFieldClass} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">₹</span>
                                <input id="amount" type="number" placeholder="0.00" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required className={`${formFieldClass} pl-8`} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Due Date</label>
                            <input id="dueDate" type="date" value={formData.dueDate} onChange={e => setFormData({ ...formData, dueDate: e.target.value })} className={formFieldClass} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                        <textarea id="description" placeholder="e.g., Loan for a new project" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className={`${formFieldClass} min-h-[80px]`} />
                    </div>
                </div>

                <div className="flex gap-4 pt-6 mt-8 border-t border-gray-100 dark:border-gray-800">
                    <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 text-base">Cancel</button>
                    <button type="submit" className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 text-base">{submitText}</button>
                </div>
            </form>
        </Modal>
    );
}

// Add/Edit Credit Card Modal
function AddCreditCardModal({ onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState({ name: '', lastFourDigits: '', creditLimit: '', outstandingAmount: '', dueDate: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.name && formData.lastFourDigits) {
            dispatch({ type: 'ADD_CREDIT_CARD', payload: formData });
            onClose();
        }
    };

    return <CreditCardFormModal title="Add Credit Card" formData={formData} setFormData={setFormData} handleSubmit={handleSubmit} onClose={onClose} submitText="Add Card" />;
}

function EditCreditCardModal({ card, onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState(card);

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch({ type: 'UPDATE_CREDIT_CARD', payload: formData });
        onClose();
    };

    return <CreditCardFormModal title="Edit Credit Card" formData={formData} setFormData={setFormData} handleSubmit={handleSubmit} onClose={onClose} submitText="Update Card" />;
}

function CreditCardFormModal({ title, formData, setFormData, handleSubmit, onClose, submitText }) {
    const formFieldClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base";

    return (
        <Modal title={title} onClose={onClose} size="lg">
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Card Name <span className="text-red-500">*</span></label>
                            <input id="name" type="text" placeholder="e.g., HDFC Millennia" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required className={formFieldClass} />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="lastFourDigits" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Last 4 Digits <span className="text-red-500">*</span></label>
                            <input id="lastFourDigits" type="text" placeholder="1234" value={formData.lastFourDigits} onChange={e => setFormData({ ...formData, lastFourDigits: e.target.value })} required maxLength="4" className={formFieldClass} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label htmlFor="creditLimit" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Credit Limit</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">₹</span>
                                <input id="creditLimit" type="number" placeholder="0.00" value={formData.creditLimit} onChange={e => setFormData({ ...formData, creditLimit: e.target.value })} className={`${formFieldClass} pl-8`} />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <label htmlFor="outstandingAmount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Outstanding Amount</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">₹</span>
                                <input id="outstandingAmount" type="number" placeholder="0.00" value={formData.outstandingAmount} onChange={e => setFormData({ ...formData, outstandingAmount: e.target.value })} className={`${formFieldClass} pl-8`} />
                            </div>
                        </div>
                    </div>

                     <div className="space-y-2">
                        <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Next Due Date</label>
                        <input id="dueDate" type="date" value={formData.dueDate} onChange={e => setFormData({ ...formData, dueDate: e.target.value })} className={formFieldClass} />
                    </div>
                </div>

                <div className="flex gap-4 pt-6 mt-8 border-t border-gray-100 dark:border-gray-800">
                    <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 text-base">Cancel</button>
                    <button type="submit" className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 text-base">{submitText}</button>
                </div>
            </form>
        </Modal>
    );
}

// Add/Edit Recurring Modal
function AddRecurringModal({ onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState({ description: '', amount: '', category: '', frequency: 'monthly' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.description && formData.amount && formData.category) {
            dispatch({ type: 'ADD_RECURRING', payload: formData });
            onClose();
        }
    };

    return <RecurringFormModal title="Add Recurring Expense" formData={formData} setFormData={setFormData} handleSubmit={handleSubmit} onClose={onClose} submitText="Add Recurring" />;
}

function EditRecurringModal({ recurring, onClose }) {
    const { dispatch } = useContext(ExpenseContext);
    const [formData, setFormData] = useState(recurring);

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch({ type: 'UPDATE_RECURRING', payload: formData });
        onClose();
    };

    return <RecurringFormModal title="Edit Recurring Expense" formData={formData} setFormData={setFormData} handleSubmit={handleSubmit} onClose={onClose} submitText="Update" />;
}

function RecurringFormModal({ title, formData, setFormData, handleSubmit, onClose, submitText }) {
    const formFieldClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base";

    return (
        <Modal title={title} onClose={onClose} size="lg">
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description <span className="text-red-500">*</span></label>
                        <input id="description" type="text" placeholder="e.g., Netflix Subscription" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required className={formFieldClass} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">₹</span>
                                <input id="amount" type="number" placeholder="0.00" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required className={`${formFieldClass} pl-8`} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category <span className="text-red-500">*</span></label>
                            <select id="category" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required className={formFieldClass}>
                                <option value="" disabled>Select a category</option>
                                {Object.keys(DEFAULT_CATEGORIES).map(c => <option key={c} value={c}>{DEFAULT_CATEGORIES[c].icon} {c}</option>)}
                            </select>
                        </div>
                    </div>

                     <div className="space-y-2">
                        <label htmlFor="frequency" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Frequency</label>
                        <select id="frequency" value={formData.frequency} onChange={e => setFormData({ ...formData, frequency: e.target.value })} className={formFieldClass}>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                            <option value="yearly">Yearly</option>
                        </select>
                    </div>
                </div>

                <div className="flex gap-4 pt-6 mt-8 border-t border-gray-100 dark:border-gray-800">
                    <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 text-base">Cancel</button>
                    <button type="submit" className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 text-base">{submitText}</button>
                </div>
            </form>
        </Modal>
    );
}

export default App;
