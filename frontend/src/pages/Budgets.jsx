import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Fields
  const [amount, setAmount] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1); // Current month (1-12)
  const [year, setYear] = useState(new Date().getFullYear()); // Current year
  
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Edit State Controls
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' },
  ];

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/api/budgets?page=${page}&size=6&sort=year,desc`);
      setBudgets(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch (err) {
      console.error('Error fetching budgets:', err);
      setError('Could not load budget configuration logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, [page]);

  // Handle Save (Add or Update)
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!amount || parseFloat(amount) <= 0) {
      setFormError('Please enter a positive budget limit amount');
      return;
    }

    setIsSaving(true);
    const payload = {
      amount: parseFloat(amount),
      month: parseInt(month),
      year: parseInt(year),
    };

    try {
      if (isEditing) {
        await api.put(`/api/budgets/${editingId}`, payload);
        setFormSuccess('Budget limit modified successfully!');
      } else {
        await api.post('/api/budgets', payload);
        setFormSuccess('New budget limit configured successfully!');
      }

      // Reset form fields
      setAmount('');
      setIsEditing(false);
      setEditingId(null);
      fetchBudgets();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to save budget settings.';
      setFormError(errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  // Trigger edit mode for a row
  const handleEditClick = (b) => {
    setIsEditing(true);
    setEditingId(b.id);
    setAmount(b.amount);
    setMonth(b.month);
    setYear(b.year);
    setFormError('');
    setFormSuccess('');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditingId(null);
    setAmount('');
    setMonth(new Date().getMonth() + 1);
    setYear(new Date().getFullYear());
    setFormError('');
    setFormSuccess('');
  };

  // Handle budget removal
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this budget limit?')) {
      return;
    }
    try {
      await api.delete(`/api/budgets/${id}`);
      fetchBudgets();
    } catch (err) {
      alert('Failed to delete budget limit. Please try again.');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val || 0);
  };

  const getMonthName = (mValue) => {
    const match = months.find(m => m.value === mValue);
    return match ? match.name : '';
  };

  return (
    <Layout>
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-[32px] font-extrabold text-on-surface tracking-tight">Monthly Budgets</h1>
        <p className="text-[14px] text-outline font-medium mt-1">Configure spending boundaries and monitor targets.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Set Budget Form Card (4 columns) */}
        <div className="lg:col-span-4 bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/30 sunset-glow">
          <h2 className="text-[20px] font-bold text-on-surface mb-2">
            {isEditing ? 'Modify Target' : 'Configure Limit'}
          </h2>
          <p className="text-[13px] text-on-surface-variant mb-6">
            Configure monthly targets to prevent financial leaks.
          </p>

          {formError && (
            <div className="mb-4 p-3.5 rounded-xl bg-error-container text-on-error-container text-[13px] font-medium border border-error/10">
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className="mb-4 p-3.5 rounded-xl bg-primary-fixed text-on-primary-fixed text-[13px] font-semibold border border-primary/10 animate-pulse">
              {formSuccess}
            </div>
          )}

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            {/* Amount */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Spending Limit ($)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="1000.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-5 py-3 rounded-full border border-outline-variant/60 bg-white focus:outline-none focus:border-primary text-[14px] transition-all"
              />
            </div>

            {/* Month */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Target Month</label>
              <select
                required
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full px-5 py-3 rounded-full border border-outline-variant/60 bg-white focus:outline-none focus:border-primary text-[14px] transition-all font-semibold cursor-pointer"
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Year */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-outline uppercase tracking-wider px-1">Target Year</label>
              <input
                type="number"
                required
                min="2000"
                max="2100"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-5 py-3 rounded-full border border-outline-variant/60 bg-white focus:outline-none focus:border-primary text-[14px] transition-all"
              />
            </div>

            {/* Form Controls */}
            <div className="flex flex-col gap-2 mt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3 bg-primary text-on-primary font-semibold text-[14px] rounded-full sunset-glow hover-lift active-scale transition-all cursor-pointer disabled:opacity-50"
              >
                {isSaving ? 'Saving settings...' : isEditing ? 'Update Target' : 'Configure Limit'}
              </button>

              {isEditing && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="w-full py-3 rounded-full border border-outline-variant text-[13px] font-bold text-outline hover:text-primary hover:border-primary active-scale transition-all cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Side: Active Budgets Tracker List (8 columns) */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="flex h-[30vh] items-center justify-center bg-surface-container-lowest border border-outline-variant/30 rounded-xl sunset-glow">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : error ? (
            <div className="bg-surface-container p-8 rounded-xl border border-error/10 text-center text-error">
              {error}
            </div>
          ) : budgets.length > 0 ? (
            <div className="flex flex-col gap-6">
              {/* Budgets Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {budgets.map((b) => {
                  const isLimitExceeded = b.usedAmount > b.amount;
                  const isNearLimit = b.usagePercentage >= 90;

                  return (
                    <div
                      key={b.id}
                      className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/30 sunset-glow flex flex-col justify-between"
                    >
                      <div>
                        {/* Budget month label */}
                        <div className="flex justify-between items-start mb-4">
                          <span className="text-[16px] font-bold text-on-surface">
                            {getMonthName(b.month)} {b.year}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              isLimitExceeded
                                ? 'bg-pink-100 text-primary'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {isLimitExceeded ? 'Exceeded' : 'Active'}
                          </span>
                        </div>

                        {/* Limit display */}
                        <div className="flex justify-between items-baseline mb-4">
                          <p className="text-[28px] font-extrabold text-on-surface tracking-tight">
                            {b.usagePercentage}%
                          </p>
                          <span className="text-[13px] font-bold text-outline">
                            Limit: {formatCurrency(b.amount)}
                          </span>
                        </div>

                        {/* Progress slider bar */}
                        <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden mb-4">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isNearLimit ? 'bg-primary' : 'bg-tertiary'
                            }`}
                            style={{ width: `${Math.min(b.usagePercentage, 100)}%` }}
                          ></div>
                        </div>

                        {/* Breakdown aggregates */}
                        <div className="flex justify-between text-[12px] font-semibold text-outline-variant px-1">
                          <span className="text-outline">Spent: {formatCurrency(b.usedAmount)}</span>
                          <span
                            className={
                              isLimitExceeded
                                ? 'text-primary font-bold'
                                : 'text-on-surface-variant'
                            }
                          >
                            {isLimitExceeded ? 'Over: ' : 'Left: '}
                            {formatCurrency(Math.abs(b.remainingAmount))}
                          </span>
                        </div>
                      </div>

                      {/* Card Action Controls */}
                      <div className="flex justify-end gap-2 border-t border-outline-variant/10 pt-4 mt-6">
                        <button
                          onClick={() => handleEditClick(b)}
                          className="px-4 py-2 text-[12px] font-bold text-outline border border-outline-variant/60 hover:text-primary hover:border-primary rounded-full active-scale transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">edit</span>
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(b.id)}
                          className="px-4 py-2 text-[12px] font-bold text-outline border border-outline-variant/60 hover:text-error hover:border-error rounded-full active-scale transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">delete</span>
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-4">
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
            </div>
          ) : (
            <div className="bg-surface-container-lowest p-16 rounded-xl border border-outline-variant/30 sunset-glow text-center flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center">
                <span className="material-symbols-outlined text-outline text-[32px]">account_balance_wallet</span>
              </div>
              <h2 className="text-[20px] font-bold">No Budget Targets Defined</h2>
              <p className="text-[14px] text-on-surface-variant max-w-sm">
                Set boundaries to keep your expenses in check. Configured budget limits will appear in this panel.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Budgets;
