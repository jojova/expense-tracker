import { useState } from "react";
import { Transaction } from "../types/transaction";
import CategoryCard from "../components/CategoryCard";
import { editTransaction } from "../service/transactionServices";
import { toast } from "react-toastify";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { FaUndoAlt } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

const expenseCategories = [
  "Food",
  "Shopping",
  "Petrol",
  "Travel",
  "Phone",
  "Rent",
  "Miscellaneous",
];

const incomeCategories = ["Salary", "Refund", "Borrow"];

const EditTransactionPage = () => {
  const queryClient = useQueryClient();
  const { idToken } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const { transactionProps: initialTransactionProps } = location.state as {
    transactionProps: Transaction;
  };

  const [transactionProps, setTransactionProps] = useState<Transaction>(
    initialTransactionProps,
  );
  const [formData, setFormData] = useState<Transaction>({
    ...transactionProps,
    entityType: transactionProps.entityType || "transactions",
  });
  const [isFormDataUnchanged, setIsFormDataUnchanged] = useState(true);

  const isFormUnchanged = (updatedFormData: Transaction) => {
    return JSON.stringify(updatedFormData) === JSON.stringify(transactionProps);
  };

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;
    setFormData((prevData) => {
      const updatedFormData = { ...prevData, [name]: value };
      setIsFormDataUnchanged(isFormUnchanged(updatedFormData));
      return updatedFormData;
    });
  };

  const handleFieldChange = (fieldName: string, value: string) => {
    setFormData((prevData) => {
      const updatedFormData = { ...prevData, [fieldName]: value };
      if (fieldName === "type") {
        if (value === "Expense" && transactionProps.type === "Expense") {
          updatedFormData.category = transactionProps.category;
        } else if (value === "Income" && transactionProps.type === "Income") {
          updatedFormData.category = transactionProps.category;
        } else {
          updatedFormData.category = "";
          setIsFormDataUnchanged(true);
        }
      }
      if (updatedFormData.category !== "")
        setIsFormDataUnchanged(isFormUnchanged(updatedFormData));
      return updatedFormData;
    });
  };

  const editTransactionMutation = useMutation<void, Error, Transaction>({
    mutationFn: async (transactionData: Transaction) => {
      await editTransaction(idToken, transactionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setTransactionProps(formData);
      setIsFormDataUnchanged(true);
      toast.success("Transaction edited successfully!");
      navigate("/");
    },
    onError: (error: Error) => {
      toast.error(`Failed to edit transaction! \n ${error.message}`);
    },
  });

  const handleSubmit = () => {
    editTransactionMutation.mutate(formData);
  };

  const labelClass =
    "font-Jost mb-0.5 block text-xs font-semibold text-white opacity-90";
  const inputClass =
    "font-Jost w-full rounded-lg border border-accentColor bg-secondaryColor px-3 py-1.5 text-sm text-white placeholder-white/50 focus:outline-none focus:border-white/50";
  const selectedBtn = "bg-secondaryColor border-2 border-accentColor";
  const unselectedBtn = "bg-accentColor/40 border border-accentColor/20";

  const currentCategories =
    formData.type === "Expense" ? expenseCategories : incomeCategories;

  return (
    <div className="bg-primaryColor h-full w-full p-2 pb-3">
      <div className="bg-tertiaryColor flex h-full w-full flex-col overflow-hidden rounded-2xl p-4 shadow-xl lg:mx-auto lg:w-[90%]">
        <div className="no-scrollbar flex min-h-0 flex-1 flex-col justify-between gap-y-0 overflow-y-auto lg:justify-start lg:gap-y-3">
          {/* Title, Reset, Close */}
          <div className="flex w-full items-center justify-between">
            <h2 className="font-Jost text-lg font-semibold text-white underline">
              Edit Transaction
            </h2>
            <div className="flex items-center gap-x-2">
              <button
                title="Reset Form"
                onClick={() => {
                  setIsFormDataUnchanged(true);
                  setFormData(initialTransactionProps);
                }}
                className="btn-circle btn-sm bg-secondaryColor flex items-center justify-center text-white"
              >
                <FaUndoAlt className="text-xs" />
              </button>
              <button
                onClick={() => navigate("/")}
                className="btn-circle btn-sm bg-secondaryColor flex items-center justify-center text-white"
              >
                <IoClose className="text-sm" />
              </button>
            </div>
          </div>

          {/* Date and Time */}
          <div className="flex w-full gap-x-3">
            <div className="flex w-1/2 flex-col">
              <label htmlFor="date" className={labelClass}>
                Date
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div className="flex w-1/2 flex-col">
              <label htmlFor="time" className={labelClass}>
                Time
              </label>
              <input
                type="time"
                id="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          {/* Amount and Description */}
          <div className="flex w-full flex-col gap-y-3 lg:flex-row lg:gap-x-3 lg:gap-y-0">
            <div className="flex w-full flex-col lg:w-1/2">
              <label htmlFor="amount" className={labelClass}>
                Amount
              </label>
              <input
                type="text"
                id="amount"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                className={inputClass}
                placeholder="0.00"
              />
            </div>
            <div className="flex w-full flex-col lg:w-1/2">
              <label htmlFor="description" className={labelClass}>
                Description
              </label>
              <input
                type="text"
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className={inputClass}
                placeholder="Optional"
              />
            </div>
          </div>

          {/* Type */}
          <div className="flex flex-col gap-y-1">
            <label className={labelClass}>Type</label>
            <div className="flex w-full gap-x-3">
              <button
                className={`font-Jost text-expenseRed flex-1 rounded-lg py-1.5 text-sm font-semibold transition-all ${formData.type === "Expense" ? selectedBtn : unselectedBtn}`}
                onClick={() => handleFieldChange("type", "Expense")}
              >
                Expense
              </button>
              <button
                className={`font-Jost text-incomeGreen flex-1 rounded-lg py-1.5 text-sm font-semibold transition-all ${formData.type === "Income" ? selectedBtn : unselectedBtn}`}
                onClick={() => handleFieldChange("type", "Income")}
              >
                Income
              </button>
            </div>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-y-1">
            <label className={labelClass}>Category</label>
            {formData.type === "Expense" ? (
              <>
                {/* Desktop: all 7 in one row */}
                <div
                  className="hidden lg:grid lg:gap-2"
                  style={{ gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}
                >
                  {expenseCategories.map((category) => (
                    <CategoryCard
                      key={category}
                      category={category}
                      selectedCategory={formData.category}
                      onClick={() => handleFieldChange("category", category)}
                    />
                  ))}
                </div>
                {/* Mobile: 4 on top row, 3 centered on bottom row */}
                <div className="flex flex-col gap-y-2 lg:hidden">
                  <div className="grid grid-cols-4 gap-2">
                    {expenseCategories.slice(0, 4).map((category) => (
                      <CategoryCard
                        key={category}
                        category={category}
                        selectedCategory={formData.category}
                        onClick={() => handleFieldChange("category", category)}
                      />
                    ))}
                  </div>
                  <div className="flex justify-center gap-2">
                    {expenseCategories.slice(4).map((category) => (
                      <div key={category} className="w-[calc(25%-0.375rem)]">
                        <CategoryCard
                          category={category}
                          selectedCategory={formData.category}
                          onClick={() =>
                            handleFieldChange("category", category)
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div
                className={`grid gap-2 ${currentCategories.length <= 3 ? "grid-cols-3" : "grid-cols-4"}`}
              >
                {currentCategories.map((category) => (
                  <CategoryCard
                    key={category}
                    category={category}
                    selectedCategory={formData.category}
                    onClick={() => handleFieldChange("category", category)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Mode */}
          <div className="flex flex-col gap-y-1">
            <label className={labelClass}>Mode</label>
            <div className="flex w-full gap-x-3">
              {["UPI", "Cash", "Card"].map((mode) => (
                <button
                  key={mode}
                  className={`font-Jost flex-1 rounded-lg py-1.5 text-sm font-semibold text-white transition-all ${formData.mode === mode ? selectedBtn : unselectedBtn}`}
                  onClick={() => handleFieldChange("mode", mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isFormDataUnchanged || editTransactionMutation.isPending}
            className="bg-secondaryColor font-Jost w-full rounded-xl py-2 text-sm font-semibold text-white shadow-md transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
          >
            {editTransactionMutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditTransactionPage;
