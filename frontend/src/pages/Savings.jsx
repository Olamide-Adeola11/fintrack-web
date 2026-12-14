
import { useEffect, useState } from "react";
import { Plus, Target, Wallet, TrendingUp } from "lucide-react";
import {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal
} from "../services/savings";
function Savings() {
  const [showModal, setShowModal] = useState(false);
const [goalName, setGoalName] = useState("");
const [targetAmount, setTargetAmount] = useState("");
const [initialSavings, setInitialSavings] = useState("");
const [deadline, setDeadline] = useState("");
const [showContributionModal, setShowContributionModal] = useState(false);
const [selectedGoal, setSelectedGoal] = useState(null);
const [contributionAmount, setContributionAmount] = useState("");
  
const [goals, setGoals] = useState([]);

useEffect(() => {
  const loadGoals = async () => {
    try {
      const data = await getSavingsGoals();
    setGoals(
  data.map((goal) => ({
    id: goal.id,
    name: goal.name,
    target: goal.target_amount,
    saved: goal.current_amount,
    deadline: goal.deadline,
  }))
);
    } catch (error) {
      console.error("Failed to load savings goals:", error);
    }
  };

  loadGoals();
}, []);

  const totalTarget = goals.reduce(
    (total, goal) => total + goal.target,
    0
  );

  const totalSaved = goals.reduce(
    (total, goal) => total + goal.saved,
    0
  );

  const totalRemaining = totalTarget - totalSaved;

  const handleCreateGoal = async (e) => {
  e.preventDefault();

  if (!goalName.trim() || !targetAmount || !deadline) {
    alert("Please complete all required fields.");
    return;
  }

  if (Number(targetAmount) <= 0 || Number(initialSavings || 0) < 0) {
    alert("Please enter valid amounts.");
    return;
  }

  if (Number(initialSavings || 0) > Number(targetAmount)) {
    alert("Initial savings cannot exceed the target amount.");
    return;
  }

  const newGoal = {
    name: goalName.trim(),
    target_amount: Number(targetAmount),
    current_amount: Number(initialSavings || 0),
    deadline,
  };

  try {
    await createSavingsGoal(newGoal);

    const data = await getSavingsGoals();

    setGoals(data.map((goal) => ({
      id: goal.id,
      name: goal.name,
      target: goal.target_amount,
      saved: goal.current_amount,
      deadline: goal.deadline,
    })));

    setGoalName("");
    setTargetAmount("");
    setInitialSavings("");
    setDeadline("");
    setShowModal(false);
  } catch (error) {
    console.error("Failed to create savings goal:", error);
    alert("Could not create savings goal. Please try again.");
  }
};

const handleDeleteGoal = async (goalId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this savings goal?"
  );

  if (!confirmed) return;

  try {
    await deleteSavingsGoal(goalId);
    setGoals((prev) => prev.filter((goal) => goal.id !== goalId));
  } catch (error) {
    console.error("Failed to delete savings goal:", error);
    alert("Could not delete savings goal. Please try again.");
  }
};

const handleAddContribution = async (e) => {
  e.preventDefault();

  const amount = Number(contributionAmount);

  if (!amount || amount <= 0) {
    alert("Please enter a valid contribution amount.");
    return;
  }

  const goal = goals.find((item) => item.id === selectedGoal);

  if (!goal) return;

  try {
    await updateSavingsGoal(goal.id, {
      name: goal.name,
      target_amount: goal.target,
      current_amount: goal.saved + amount,
      deadline: goal.deadline || null,
    });

    const data = await getSavingsGoals();

    setGoals(data.map((item) => ({
      id: item.id,
      name: item.name,
      target: item.target_amount,
      saved: item.current_amount,
      deadline: item.deadline,
    })));

    setContributionAmount("");
    setSelectedGoal(null);
    setShowContributionModal(false);
  } catch (error) {
    console.error("Failed to add savings contribution:", error);
    alert("Could not save contribution. Please try again.");
  }
};

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          
          <h1>Savings Goals</h1>
          <p>Set targets and track your savings progress.</p>
        </div>

         <button
  className="create-action-btn"
  onClick={() => setShowModal(true)}
>
  <Plus size={18} />
  Create Goal
</button>

{showModal && (
  <div className="modal-overlay">
    <div className="transaction-modal">
      <div className="modal-header">
        <div>
          <h2>Create Savings Goal</h2>
          <p>Set a target and start saving towards it.</p>
        </div>

        <button
          type="button"
          className="modal-close"
          onClick={() => setShowModal(false)}
        >
          ×
        </button>
      </div>

      <form onSubmit={handleCreateGoal}>
        <div className="form-group">
          <label>Goal Name</label>
          <input
            type="text"
            placeholder="e.g. New Laptop"
            value={goalName}
            onChange={(e) => setGoalName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Target Amount (₦)</label>
          <input
            type="number"
            min="1"
            placeholder="e.g. 500000"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Initial Savings (₦)</label>
          <input
            type="number"
            min="0"
            placeholder="e.g. 50000"
            value={initialSavings}
            onChange={(e) => setInitialSavings(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Target Date</label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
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

          <button type="submit" className="create-action-btn">
            Create Goal
          </button>
        </div>
      </form>
    </div>
  </div>
)}


{showContributionModal && (
  <div className="modal-overlay">
    <div className="transaction-modal">
      <div className="modal-header">
        <div>
          <h2>Add Savings</h2>
          <p>Make a contribution towards your goal.</p>
        </div>

        <button
          type="button"
          className="modal-close"
          onClick={() => {
            setShowContributionModal(false);
            setSelectedGoal(null);
          }}
        >
          ×
        </button>
      </div>

      <form onSubmit={handleAddContribution}>
        <div className="form-group">
          <label>Contribution Amount (₦)</label>
          <input
            type="number"
            min="1"
            placeholder="Enter amount"
            value={contributionAmount}
            onChange={(e) => setContributionAmount(e.target.value)}
          />
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => {
              setShowContributionModal(false);
              setSelectedGoal(null);
            }}
          >
            Cancel
          </button>

          <button type="submit" className="primary-btn">
            Add Savings
          </button>
        </div>
      </form>
    </div>
  </div>
)}


      </div>

      <div className="savings-summary-grid">
        <div className="savings-summary-card">
          <Wallet size={22} />
          <p>Total Saved</p>
          <h2>₦{totalSaved.toLocaleString("en-NG")}</h2>
        </div>

        <div className="savings-summary-card">
          <Target size={22} />
          <p>Total Target</p>
          <h2>₦{totalTarget.toLocaleString("en-NG")}</h2>
        </div>

        <div className="savings-summary-card">
          <TrendingUp size={22} />
          <p>Remaining Amount</p>
          <h2>₦{totalRemaining.toLocaleString("en-NG")}</h2>
        </div>
      </div>

      <div className="savings-goals-section">
        <h2>Your Goals</h2>

        <div className="savings-goals-grid">
          {goals.map((goal) => {
            const progress = Math.min(
              (goal.saved / goal.target) * 100,
              100
            );

            return (
              <div className="savings-goal-card" key={goal.id}>
                <div className="savings-goal-header">
  <div className="savings-goal-icon">
    <Target size={22} />
  </div>

  <div className="savings-goal-actions">
    <span>{Math.round(progress)}%</span>

    <button
      className="delete-goal-btn"
      onClick={() => handleDeleteGoal(goal.id)}
    >
      Delete
    </button>
  </div>
</div>

                <h3>{goal.name}</h3>

                <p className="savings-deadline">
                  Target date: {goal.deadline}
                </p>

                <div className="savings-progress-bar">
                  <div style={{ width: `${progress}%` }} />
                </div>

                 <button
  className="add-contribution-btn"
  onClick={() => {
    setSelectedGoal(goal.id);
    setShowContributionModal(true);
  }}
>
  + Add Money
</button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Savings;
