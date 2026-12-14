import api from "./api";

// GET - Retrieve all savings goals
export const getSavingsGoals = async () => {
  const response = await api.get("/api/savings/");
  return response.data;
};

// POST - Create a savings goal
export const createSavingsGoal = async (goalData) => {
  const response = await api.post(
    "/api/savings/",
    goalData
  );
  return response.data;
};

// PUT - Update a savings goal
export const updateSavingsGoal = async (goalId, goalData) => {
  const response = await api.put(
    `/api/savings/${goalId}`,
    goalData
  );
  return response.data;
};

// DELETE - Remove a savings goal
export const deleteSavingsGoal = async (goalId) => {
  const response = await api.delete(
    `/api/savings/${goalId}`
  );
  return response.data;
};