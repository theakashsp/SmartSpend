import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import api from "../api/axios";

const CHART_COLORS = [
  "#0284c7",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

const escapeCsvCell = (value) => {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
};

function Dashboard() {
  const navigate = useNavigate();

  const email = localStorage.getItem("email") || "";
  const userName = localStorage.getItem("userName") || "";
  const budgetKey = email ? `budget_${email}` : "budget";

  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState(
    () => Number(localStorage.getItem(budgetKey)) || 15000
  );
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("expense");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [editingId, setEditingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchExpenses = useCallback(async () => {
    try {
      const res = await api.get("/api/expenses");
      setExpenses(res.data);
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Failed to load transactions.",
      });
    }
  }, []);

  useEffect(() => {
    let active = true;

    api
      .get("/api/expenses")
      .then((res) => {
        if (active) {
          setExpenses(res.data);
        }
      })
      .catch((error) => {
        if (active) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message || "Failed to load transactions.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const totalIncome = expenses
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = expenses
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpense;

  const categoryTotals = expenses
    .filter((item) => item.type === "expense")
    .reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});

  const categoryData = Object.keys(categoryTotals).map((cat) => ({
    name: cat,
    value: categoryTotals[cat],
  }));

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("");
    setType("expense");
    setDate(new Date().toISOString().slice(0, 10));
    setEditingId(null);
  };

  const handleSubmitExpense = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    const parsedAmount = Number(amount);
    if (!title.trim() || !category.trim()) {
      setFeedback({
        type: "error",
        message: "Please enter both a title and category.",
      });
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFeedback({
        type: "error",
        message: "Amount must be a positive number.",
      });
      return;
    }

    const payload = {
      title: title.trim(),
      amount: parsedAmount,
      category: category.trim(),
      type,
      date,
    };

    try {
      setSubmitting(true);
      if (editingId) {
        await api.put(`/api/expenses/${editingId}`, payload);
        setFeedback({
          type: "success",
          message: "Transaction updated successfully.",
        });
      } else {
        await api.post("/api/expenses", payload);
        setFeedback({
          type: "success",
          message: "Transaction added successfully.",
        });
      }

      resetForm();
      await fetchExpenses();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Failed to save transaction.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const editExpense = (expense) => {
    setTitle(expense.title);
    setAmount(String(expense.amount));
    setCategory(expense.category);
    setType(expense.type);
    setDate(
      expense.date
        ? new Date(expense.date).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    );
    setEditingId(expense._id);
    setFeedback({ type: "", message: "" });
  };

  const deleteExpense = async (id) => {
    setFeedback({ type: "", message: "" });
    try {
      await api.delete(`/api/expenses/${id}`);
      if (editingId === id) {
        resetForm();
      }
      setFeedback({
        type: "success",
        message: "Transaction deleted successfully.",
      });
      await fetchExpenses();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Failed to delete transaction.",
      });
    }
  };

  const saveBudget = () => {
    if (!Number.isFinite(budget) || budget < 0) {
      setFeedback({
        type: "error",
        message: "Budget must be zero or greater.",
      });
      return;
    }
    localStorage.setItem(budgetKey, String(budget));
    setFeedback({ type: "success", message: "Monthly budget saved." });
  };

  const downloadExpenses = () => {
    if (expenses.length === 0) {
      setFeedback({
        type: "error",
        message: "No transactions available to export.",
      });
      return;
    }

    const csvRows = [
      ["Title", "Amount", "Category", "Type", "Date"],
      ...expenses.map((expense) => [
        escapeCsvCell(expense.title),
        escapeCsvCell(expense.amount),
        escapeCsvCell(expense.category),
        escapeCsvCell(expense.type),
        escapeCsvCell(
          expense.date
            ? new Date(expense.date).toISOString().slice(0, 10)
            : ""
        ),
      ]),
    ];

    const csvContent = csvRows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expenses.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("userName");
    navigate("/");
  };

  const avatarInitial = (userName || email || "U").charAt(0).toUpperCase();

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>SmartSpend Dashboard</h1>
        <button onClick={handleLogout} className="btn btn-secondary">
          Logout
        </button>
      </header>

      {feedback.message && (
        <div
          className={`alert ${
            feedback.type === "error" ? "alert-error" : "alert-success"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="dashboard-grid">
        {/* User Profile */}
        <div className="card profile-card">
          <div className="avatar-circle">{avatarInitial}</div>
          <h2>User Profile</h2>
          {userName && (
            <p>
              <strong>{userName}</strong>
            </p>
          )}
          <p>{email}</p>
        </div>

        {/* Financial Summary */}
        <div className="card">
          <h2>Financial Summary</h2>
          <p>
            <strong>Total Balance:</strong> ₹{balance.toLocaleString("en-IN")}
          </p>
          <p>
            <strong>Total Income:</strong> ₹{totalIncome.toLocaleString("en-IN")}
          </p>
          <p>
            <strong>Total Expenses:</strong> ₹
            {totalExpense.toLocaleString("en-IN")}
          </p>
          <p>
            <strong>Total Transactions:</strong> {expenses.length}
          </p>
        </div>

        {/* Budget Management */}
        <div className="card">
          <h2>Budget Management</h2>
          <div className="budget-row">
            <input
              className="input"
              type="number"
              min="0"
              placeholder="Enter Monthly Budget"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
            />
            <button onClick={saveBudget} className="btn btn-primary">
              Save
            </button>
          </div>

          <p>
            <strong>Budget:</strong> ₹{budget.toLocaleString("en-IN")}
          </p>
          <p>
            <strong>Spent:</strong> ₹{totalExpense.toLocaleString("en-IN")}
          </p>
          <p>
            <strong>Remaining:</strong> ₹
            {(budget - totalExpense).toLocaleString("en-IN")}
          </p>

          {totalExpense > budget && (
            <p style={{ color: "#dc2626", fontWeight: "bold" }}>
              Budget limit exceeded!
            </p>
          )}

          <div style={{ marginTop: "16px" }}>
            <button onClick={downloadExpenses} className="btn btn-secondary">
              Download CSV Report
            </button>
          </div>
        </div>

        {/* Expense Analytics */}
        <div className="card">
          <h2>Expense Analytics</h2>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p>No expense data available</p>
          )}
        </div>
      </div>

      {/* Expense Management */}
      <div className="card" style={{ marginTop: "24px" }}>
        <h2>Expense Management</h2>

        <form onSubmit={handleSubmitExpense} className="expense-form">
          <input
            className="input"
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <input
            className="input"
            type="number"
            min="0.01"
            step="any"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <input
            className="input"
            type="text"
            placeholder="Category (e.g., Food, Travel)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />

          <select
            className="select"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <input
            className="input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {editingId ? "Update" : "Add"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="table-wrapper">
          <table className="expense-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Type</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center" }}>
                    No transactions recorded yet.
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => (
                  <tr key={expense._id}>
                    <td>{expense.title}</td>
                    <td>₹{Number(expense.amount).toLocaleString("en-IN")}</td>
                    <td>{expense.category}</td>
                    <td>
                      <span
                        className={`badge ${
                          expense.type === "income"
                            ? "badge-income"
                            : "badge-expense"
                        }`}
                      >
                        {expense.type}
                      </span>
                    </td>
                    <td>
                      {expense.date
                        ? new Date(expense.date).toLocaleDateString("en-IN")
                        : "-"}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => editExpense(expense)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => deleteExpense(expense._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
