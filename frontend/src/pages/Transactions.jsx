import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Pagination & Sorting States
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sort, setSort] = useState('date,desc');

  // Modal Control States
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form Fields
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Fetch Categories once on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/api/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch Transactions whenever page or sort criteria changes
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/api/transactions?page=${page}&size=10&sort=${sort}`);
      setTransactions(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch (err) {
      console.error('Error loading transactions:', err);
      setError('Could not load transaction logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, sort]);

  // Handle open modal for ADD
  const handleOpenAdd = () => {
    setIsEditing(false);
    setEditingId(null);
    setAmount('');
    setType('EXPENSE');
    setDescription('');
    setDate(new Date().toISOString().substring(0, 10));
    setPaymentMethod('UPI');
    setFormError('');
    
    // Auto-select first category matching the selected type
    const firstCat = categories.find(c => c.type === 'EXPENSE');
    setCategoryId(firstCat ? firstCat.id : '');
    
    setShowModal(true);
  };

  // Handle open modal for EDIT
  const handleOpenEdit = (tx) => {
    setIsEditing(true);
    setEditingId(tx.id);
    setAmount(tx.amount);
    setType(tx.type);
    setCategoryId(tx.categoryId);
    setDescription(tx.description || '');
    setDate(tx.date);
    setPaymentMethod(tx.paymentMethod);
    setFormError('');
    setShowModal(true);
  };

  // Adjust category when transaction type toggles
  const handleTypeChange = (newType) => {
    setType(newType);
    const matchingCat = categories.find(c => c.type === newType);
    setCategoryId(matchingCat ? matchingCat.id : '');
  };

  // Submit Modal Form (Add or Edit)
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!amount || parseFloat(amount) <= 0) {
      setFormError('Please enter a positive transaction amount');
      return;
    }
    if (!categoryId) {
      setFormError('Please select a transaction category');
      return;
    }

    setIsSaving(true);
    const payload = {
      amount: parseFloat(amount),
      type,
      categoryId: parseInt(categoryId),
      description,
      date,
      paymentMethod,
    };

    try {
      if (isEditing) {
        await api.put(`/api/transactions/${editingId}`, payload);
      } else {
        await api.post('/api/transactions', payload);
      }
      setShowModal(false);
      fetchTransactions();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to save transaction record.';
      setFormError(errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle transaction removal
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this record?')) {
      return;
    }
    try {
      await api.delete(`/api/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      alert('Failed to delete transaction. Please try again.');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Filter categories matching the currently selected type (INCOME or EXPENSE)
  const filteredCategories = categories.filter(c => c.type === type);

  return (
    <Layout>
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[32px] font-extrabold text-on-surface tracking-tight">Transactions Log</h1>
          <p className="text-[14px] text-outline font-medium mt-1">Manage and audit your cash flow records.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-8 py-3.5 bg-primary text-on-primary rounded-full font-semibold text-[14px] sunset-glow hover-lift transition-all active-scale self-start flex items-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Log Cashflow
        </button>
      </div>

      {/* Control bar (Filters & Sorting) */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 sunset-glow mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-[13px] font-bold text-outline uppercase tracking-wider">Sort By:</label>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(0); // Reset page to first
            }}
            className="px-4 py-2 bg-background border border-outline-variant/60 rounded-full text-[13px] focus:outline-none focus:border-primary text-on-surface font-semibold cursor-pointer"
          >
            <option value="date,desc">Newest Date</option>
            <option value="date,asc">Oldest Date</option>
            <option value="amount,desc">Highest Amount</option>
            <option value="amount,asc">Lowest Amount</option>
          </select>
        </div>

        {/* Mini Pagination Info */}
        {totalPages > 1 && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="w-9 h-9 rounded-full border border-outline-variant/60 flex items-center justify-center text-outline hover:text-primary hover:border-primary active-scale transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <span className="text-[13px] font-bold text-outline">
              Page {page + 1} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="w-9 h-9 rounded-full border border-outline-variant/60 flex items-center justify-center text-outline hover:text-primary hover:border-primary active-scale transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Table view */}
      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      ) : error ? (
        <div className="bg-surface-container p-8 rounded-xl border border-error/10 text-center text-error">
          {error}
        </div>
      ) : transactions.length > 0 ? (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 sunset-glow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/20 text-[11px] font-bold text-outline uppercase tracking-wider bg-surface-container-low/40">
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Description</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Payment Method</th>
                  <th className="py-4 px-6 text-right">Amount</th>
                  <th className="py-4 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isExpense = tx.type === 'EXPENSE';
                  return (
                    <tr key={tx.id} className="border-b border-outline-variant/10 last:border-0 hover:bg-surface-container-low/30 transition-colors">
                      {/* Category */}
                      <td className="py-4 px-6 font-semibold text-[14px] flex items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            isExpense ? 'bg-primary' : 'bg-green-500'
                          }`}
                        ></span>
                        {tx.categoryName}
                      </td>
                      {/* Description */}
                      <td className="py-4 px-6 text-[14px] text-on-surface-variant truncate max-w-[200px]">
                        {tx.description || <span className="italic text-outline">No description</span>}
                      </td>
                      {/* Date */}
                      <td className="py-4 px-6 text-[13px] text-on-surface-variant">
                        {formatDate(tx.date)}
                      </td>
                      {/* Payment Method */}
                      <td className="py-4 px-6 text-[13px] font-semibold text-outline">
                        {tx.paymentMethod}
                      </td>
                      {/* Amount */}
                      <td
                        className={`py-4 px-6 text-right font-bold text-[14px] ${
                          isExpense ? 'text-primary' : 'text-green-600'
                        }`}
                      >
                        {isExpense ? '-' : '+'}
                        {formatCurrency(tx.amount)}
                      </td>
                      {/* Actions */}
                      <td className="py-4 px-6 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleOpenEdit(tx)}
                            className="w-8 h-8 rounded-full border border-outline-variant/50 flex items-center justify-center text-outline hover:text-primary hover:border-primary active-scale transition-all cursor-pointer"
                            title="Edit"
                          >
                            <span className="material-symbols-outlined text-[16px]">edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(tx.id)}
                            className="w-8 h-8 rounded-full border border-outline-variant/50 flex items-center justify-center text-outline hover:text-error hover:border-error active-scale transition-all cursor-pointer"
                            title="Delete"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant/30 sunset-glow text-center flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center">
            <span className="material-symbols-outlined text-outline text-[32px]">payments</span>
          </div>
          <h2 className="text-[20px] font-bold">No Transactions Found</h2>
          <p className="text-[14px] text-on-surface-variant max-w-sm">
            You haven't logged any income or expense records yet. Use the Log Cashflow button to add your first transaction.
          </p>
        </div>
      )}

      {/* Pagination Bottom Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-5 py-2 rounded-full border border-outline-variant text-[13px] font-bold text-outline hover:text-primary hover:border-primary active-scale transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            Previous
          </button>
          <button
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-5 py-2 rounded-full border border-outline-variant text-[13px] font-bold text-outline hover:text-primary hover:border-primary active-scale transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      {/* Modal Overlay (Backdrop blur + Form) */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 backdrop-blur-sm p-4">
          <div className="w-full max-w-[500px] bg-surface-container-lowest p-8 rounded-xl sunset-glow border border-primary/5 flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[22px] font-bold text-on-surface">
                {isEditing ? 'Edit Transaction' : 'Log New Transaction'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3.5 rounded-xl bg-error-container text-on-error-container text-[13px] font-medium border border-error/10">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="flex flex-col gap-5">
              {/* Type Toggle (Income / Expense) */}
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Flow Type</label>
                <div className="flex bg-surface-container rounded-full p-1 border border-outline-variant/30">
                  <button
                    type="button"
                    onClick={() => handleTypeChange('EXPENSE')}
                    className={`flex-1 py-2 text-center text-[13px] font-bold rounded-full transition-all cursor-pointer ${
                      type === 'EXPENSE'
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange('INCOME')}
                    className={`flex-1 py-2 text-center text-[13px] font-bold rounded-full transition-all cursor-pointer ${
                      type === 'INCOME'
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              {/* Amount Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-5 py-3 rounded-full border border-outline-variant/60 bg-white focus:outline-none focus:border-primary text-[14px] transition-all"
                />
              </div>

              {/* Dynamic Category Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Category</label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-5 py-3 rounded-full border border-outline-variant/60 bg-white focus:outline-none focus:border-primary text-[14px] transition-all font-semibold cursor-pointer"
                >
                  <option value="" disabled>Select Category</option>
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Transaction Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-5 py-3 rounded-full border border-outline-variant/60 bg-white focus:outline-none focus:border-primary text-[14px] transition-all cursor-pointer"
                />
              </div>

              {/* Payment Method Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Payment Method</label>
                <select
                  required
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-5 py-3 rounded-full border border-outline-variant/60 bg-white focus:outline-none focus:border-primary text-[14px] transition-all font-semibold cursor-pointer"
                >
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="DEBIT_CARD">Debit Card</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="WALLET">Mobile Wallet</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              {/* Description field */}
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Description (Optional)</label>
                <input
                  type="text"
                  maxLength={255}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Grocery purchase, Salary deposit..."
                  className="w-full px-5 py-3 rounded-full border border-outline-variant/60 bg-white focus:outline-none focus:border-primary text-[14px] transition-all"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 rounded-full border border-outline-variant text-[13px] font-bold text-outline hover:text-primary hover:border-primary active-scale transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-8 py-2.5 bg-primary text-on-primary rounded-full text-[13px] font-bold sunset-glow hover-lift active-scale transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isSaving ? 'Saving Record...' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default Transactions;
