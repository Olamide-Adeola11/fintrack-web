import api from "./api";

// GET - Retrieve all transactions
export const getTransactions = async () => {
  const response = await api.get("/api/transactions/");
  return response.data;
};

// POST - Create a transaction
export const createTransaction = async (transactionData) => {
  const response = await api.post(
    "/api/transactions/",
    transactionData
  );
  return response.data;
};

// PUT - Update a transaction
export const updateTransaction = async (transactionId, transactionData) => {
  const response = await api.put(
    `/api/transactions/${transactionId}`,
    transactionData
  );
  return response.data;
};

// DELETE - Delete a transaction
export const deleteTransaction = async (transactionId) => {
  const response = await api.delete(
    `/api/transactions/${transactionId}`
  );
  return response.data;
};