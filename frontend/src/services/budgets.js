import api from "./api";

// GET - Retrieve all budgets
export const getBudgets = async () => {
  const response = await api.get("/api/budgets/");
  return response.data;
};

// POST - Create a budget
export const createBudget = async (budgetData) => {
  const response = await api.post(
    "/api/budgets/",
    budgetData
  );
  return response.data;
};

// PUT - Update a budget
export const updateBudget = async (budgetId, budgetData) => {
  const response = await api.put(
    `/api/budgets/${budgetId}`,
    budgetData
  );
  return response.data;
};

// DELETE - Remove a budget
export const deleteBudget = async (budgetId) => {
  const response = await api.delete(
    `/api/budgets/${budgetId}`
  );
  return response.data;
};