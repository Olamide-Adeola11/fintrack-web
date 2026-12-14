
import { useEffect, useState } from "react";
import { Plus, Wallet, TrendingDown, PiggyBank } from "lucide-react";
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget
} from "../services/budgets";

function Budgets() {
  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [budgetCategory, setBudgetCategory] = useState("");
  const [budgetLimit, setBudgetLimit] = useState("");
  const [budgetMonth, setBudgetMonth] = useState("2026-12");
  const [budgets, setBudgets] = useState([]);

  useEffect(() => {
    const loadBudgets = async () => {
      try {
        const data = await getBudgets();

        setBudgets(data.map((budget) => ({
          id: budget.id,
          category: budget.category,
          limit: budget.amount,
          spent: 0,
          month: new Date(
            `${budget.month}T00:00:00`
          ).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          }),
        })));
        monthValue: budget.month.slice(0, 7)

      } catch (error) {
        console.error("Failed to load budgets:", error);
      }
    };

    loadBudgets();
  }, []);

  const totalBudget = budgets.reduce(
    (total, budget) => total + budget.limit,
    0
  );

  const totalSpent = budgets.reduce(
    (total, budget) => total + budget.spent,
    0
  );

  const remainingBudget = totalBudget - totalSpent;

  const handleCreateBudget = async (e) => {
    e.preventDefault();

    if (!budgetCategory || !budgetLimit || !budgetMonth) {
      alert("Please complete all fields.");
      return;
    }

    if (Number(budgetLimit) <= 0) {
      alert("Budget limit must be greater than zero.");
      return;
    }

    const newBudget = {
      category: budgetCategory,
      amount: Number(budgetLimit),
      month: `${budgetMonth}-01`,
    };

    try {
  if (editingBudget) {
    await updateBudget(editingBudget.id, newBudget);
  } else {
    await createBudget(newBudget);
  }

      const data = await getBudgets();

      setBudgets(data.map((budget) => ({
        id: budget.id,
        category: budget.category,
        limit: budget.amount,
        spent: 0,
        month: new Date(
          `${budget.month}T00:00:00`
        ).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }),
      })));

      setBudgetCategory("");
      setBudgetLimit("");
      setBudgetMonth("2026-12");
      setEditingBudget(null);
      setShowModal(false);
    } catch (error) {
      console.error("Failed to create budget:", error);
      alert("Could not create budget. Please try again.");
    }
  };

  const handleEditBudget = (budget) => {
  setEditingBudget(budget);
  setBudgetCategory(budget.category);
  setBudgetLimit(String(budget.limit));
  setBudgetMonth(budget.monthValue);
  setShowModal(true);
};


  const handleDeleteBudget = async (budgetId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmed) return;

    try {
      await deleteBudget(budgetId);

      setBudgets((prev) =>
        prev.filter((budget) => budget.id !== budgetId)
      );
    } catch (error) {
      console.error("Failed to delete budget:", error);
      alert("Could not delete budget. Please try again.");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Budgets</h1>
          <p>Plan your spending and stay within your limits.</p>
        </div>

        <button
          className="create-action-btn"
          onClick={() => setShowModal(true)}
        >
          <Plus size={18} />
          Create Budget
        </button>

        {showModal && (
          <div className="modal-overlay">
            <div className="transaction-modal">
              <div className="modal-header">
                <div>
                 <h2>{editingBudget ? "Edit Budget" : "Create Budget"}</h2> 
                  <p>Set a monthly spending limit for a category.</p>
                </div>

                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setShowModal(false)}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleCreateBudget}>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={budgetCategory}
                    onChange={(e) => setBudgetCategory(e.target.value)}
                  >
                    <option value="">Select category</option>
                    <option value="Food & Dining">Food & Dining</option>
                    <option value="Transport">Transport</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Data & Airtime">Data & Airtime</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Healthcare">Healthcare</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Monthly Budget Limit (₦)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 100000"
                    value={budgetLimit}
                    onChange={(e) => setBudgetLimit(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Budget Month</label>
                  <input
                    type="month"
                    value={budgetMonth}
                    onChange={(e) => setBudgetMonth(e.target.value)}
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>

                  <button type="submit" className="primary-btn">
  {editingBudget ? "Update Budget" : "Save Budget"}
</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <div className="budget-summary-grid">
        <div className="budget-summary-card">
          <Wallet size={22} />
          <p>Total Budget</p>
          <h2>₦{totalBudget.toLocaleString("en-NG")}</h2>
        </div>

        <div className="budget-summary-card">
          <TrendingDown size={22} />
          <p>Total Spent</p>
          <h2>₦{totalSpent.toLocaleString("en-NG")}</h2>
        </div>

        <div className="budget-summary-card">
          <PiggyBank size={22} />
          <p>Remaining Budget</p>
          <h2>₦{remainingBudget.toLocaleString("en-NG")}</h2>
        </div>
      </div>

      <div className="budgets-section">
        <h2>Your Monthly Budgets</h2>

        <div className="budgets-grid">
          {budgets.map((budget) => {
            const progress = Math.min(
              (budget.spent / budget.limit) * 100,
              100
            );

            const isOverBudget = budget.spent > budget.limit;

            return (
              <div className="budget-card" key={budget.id}>
                <div className="budget-card-header">
                  <div>
                    <h3>{budget.category}</h3>
                    <p>{budget.month}</p>
                  </div>

                  <span className={isOverBudget ? "over-budget" : "within-budget"}>
                    {isOverBudget ? "Over Budget" : "On Track"}
                  </span>

                  <div className="budget-card-actions">
  <button
    className="edit-budget-btn"
    onClick={() => handleEditBudget(budget)}
  >
    Edit
  </button>

  <button
    className="delete-budget-btn"
    onClick={() => handleDeleteBudget(budget.id)}
  >
    Delete
  </button>
</div>
                </div>

                <div className="budget-progress-bar">
                  <div
                    className={isOverBudget ? "progress-danger" : ""}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="budget-amounts">
                  <span>
                    ₦{budget.spent.toLocaleString("en-NG")} spent
                  </span>
                  <span>
                    ₦{budget.limit.toLocaleString("en-NG")} limit
                  </span>
                </div>

                <p className="budget-remaining">
                  {isOverBudget
                    ? `₦${(budget.spent - budget.limit).toLocaleString("en-NG")} over budget`
                    : `₦${(budget.limit - budget.spent).toLocaleString("en-NG")} remaining`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Budgets;
