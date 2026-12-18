import { Transaction } from "../types/transaction";

export const getAllTransactions = async (
  idToken: string | null,
): Promise<Transaction[]> => {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_ENDPOINT}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch transactions");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return [];
  }
};

export const addTransaction = async (
  idToken: string | null,
  transaction: Transaction,
) => {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_ENDPOINT}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(transaction),
    });
    if (!response.ok) {
      throw new Error("Failed to add transaction");
    }
  } catch (error) {
    console.error("Error adding transaction:", error);
  }
};

export const editTransaction = async (
  idToken: string | null,
  transaction: Transaction,
) => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_ENDPOINT}/${transaction.ID}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(transaction),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to edit transaction!");
    }

    return response.json();
  } catch (error) {
    console.error("Failed editing transaction: ", error);
    throw error;
  }
};

export const deleteTransaction = async (
  idToken: string | null,
  transactionID: string,
) => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_ENDPOINT}/${transactionID}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to delete transaction");
    }
  } catch (error) {
    console.error("Failed deleting transaction:", error);
  }
};
