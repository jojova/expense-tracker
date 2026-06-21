import { useState, useEffect, useRef } from "react";
import { Transaction } from "../types/transaction";
import CategoryCard from "../components/CategoryCard";
import { addTransaction } from "../service/transactionServices";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { FaUndoAlt, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

const now = new Date();
const options = { timeZone: "Asia/Kolkata" };

const defaultData: Transaction = {
  entityType: "",
  ID: "",
  date: now.toLocaleDateString("en-CA", options),
  time: now.toLocaleTimeString("en-US", { ...options, hour12: false }),
  type: "Expense",
  category: "Food",
  mode: "UPI",
  amount: "",
  description: "",
};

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

const inputClass =
  "w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-foreground placeholder-muted-fg focus:border-accent focus:outline-none transition-colors";
const labelClass = "mb-1 block text-xs font-semibold text-muted-fg";

const AddTransactionPage = () => {
  const [formData, setFormData] = useState<Transaction>(defaultData);
  const [keepAdding, setKeepAdding] = useState<boolean>(false);
  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);

  const queryClient = useQueryClient();
  const { idToken } = useAuth();
  const navigate = useNavigate();

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    if (name === "amount" && value !== "" && !/^\d*\.?\d{0,2}$/.test(value)) return;
    if (name === "description" && value.length > 200) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateAndSubmit = () => {
    const amt = parseFloat(formData.amount);
    if (!formData.amount || isNaN(amt) || amt <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    addTransactionMutation.mutate(formData);
  };

  const handleFieldChange = (fieldName: string, value: string) => {
    if (fieldName === "type") {
      setFormData((prev) => ({
        ...prev,
        type: value,
        category: value === "Expense" ? "Food" : "Salary",
      }));
    } else {
      setFormData((prev) => ({ ...prev, [fieldName]: value }));
    }
  };

  const addTransactionMutation = useMutation<void, Error, Transaction>({
    mutationFn: async (transactionData: Transaction) => {
      await addTransaction(idToken, transactionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast.success("Transaction added!");
      if (!keepAdding) {
        navigate("/");
      } else {
        // Preserve date and time; reset everything else
        setFormData((prev) => ({
          ...defaultData,
          date: prev.date,
          time: prev.time,
        }));
      }
    },
    onError: (error: Error) => {
      toast.error("Failed to add transaction", { description: error.message });
    },
  });

  // Keep refs up-to-date so the FAB event handler always sees latest state
  const formDataRef = useRef(formData);
  formDataRef.current = formData;
  const mutationRef = useRef(addTransactionMutation);
  mutationRef.current = addTransactionMutation;

  useEffect(() => {
    const handler = () => {
      const amt = parseFloat(formDataRef.current.amount);
      if (!formDataRef.current.amount || isNaN(amt) || amt <= 0) {
        toast.error("Enter a valid amount");
        return;
      }
      mutationRef.current.mutate(formDataRef.current);
    };
    window.addEventListener("fab-submit-transaction", handler);
    return () => window.removeEventListener("fab-submit-transaction", handler);
  }, []);

  const categories =
    formData.type === "Expense" ? expenseCategories : incomeCategories;

  const detailsSummary = `${formData.date} · ${formData.time.slice(0, 5)}${formData.description ? ` · ${formData.description}` : ""}`;

  return (
    <div className="no-scrollbar h-full w-full overflow-y-auto bg-background">
      <div className="mx-auto max-w-lg px-4 py-4">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-lg font-bold text-foreground">Add Transaction</h1>
          <div className="flex items-center gap-1">
            <button
              title="Reset form"
              onClick={() => setFormData(defaultData)}
              className="cursor-pointer rounded-lg p-2 text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
            >
              <FaUndoAlt className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => navigate("/")}
              className="cursor-pointer rounded-lg p-2 text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
            >
              <IoClose className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Amount — hero field */}
          <div className="rounded-xl border border-border bg-surface px-4 py-5">
            <label className={labelClass}>Amount (₹)</label>
            <input
              type="text"
              inputMode="decimal"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full bg-transparent text-4xl font-bold text-foreground placeholder-border focus:outline-none"
            />
          </div>

          {/* Type */}
          <div>
            <label className={labelClass}>Type</label>
            <div className="flex gap-2">
              <button
                onClick={() => handleFieldChange("type", "Expense")}
                className={`flex-1 cursor-pointer rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                  formData.type === "Expense"
                    ? "bg-expense text-white"
                    : "bg-muted text-muted-fg hover:bg-border"
                }`}
              >
                Expense
              </button>
              <button
                onClick={() => handleFieldChange("type", "Income")}
                className={`flex-1 cursor-pointer rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                  formData.type === "Income"
                    ? "bg-income text-white"
                    : "bg-muted text-muted-fg hover:bg-border"
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Category */}
          <div>
            <label className={labelClass}>Category</label>
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${Math.min(categories.length, 4)}, minmax(0, 1fr))`,
              }}
            >
              {categories.map((cat) => (
                <CategoryCard
                  key={cat}
                  category={cat}
                  selectedCategory={formData.category}
                  onClick={() => handleFieldChange("category", cat)}
                />
              ))}
            </div>
          </div>

          {/* Mode */}
          <div>
            <label className={labelClass}>Payment Mode</label>
            <div className="flex gap-2">
              {["UPI", "Cash", "Card"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => handleFieldChange("mode", mode)}
                  className={`flex-1 cursor-pointer rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                    formData.mode === mode
                      ? "bg-accent text-white"
                      : "bg-muted text-muted-fg hover:bg-border"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Collapsible details */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <button
              onClick={() => setDetailsOpen((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
            >
              <span className="text-xs font-semibold text-muted-fg">
                Details
              </span>
              <div className="flex items-center gap-2">
                {!detailsOpen && (
                  <span className="max-w-48 truncate text-[11px] text-muted-fg">
                    {detailsSummary}
                  </span>
                )}
                {detailsOpen ? (
                  <FaChevronUp className="h-3 w-3 text-muted-fg" />
                ) : (
                  <FaChevronDown className="h-3 w-3 text-muted-fg" />
                )}
              </div>
            </button>

            {detailsOpen && (
              <div className="flex flex-col gap-4 border-t border-border px-4 pb-4 pt-3">
                {/* Date + Time */}
                <div className="flex gap-3">
                  <div className="flex-1">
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
                  <div className="flex-1">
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

                {/* Description */}
                <div>
                  <label htmlFor="description" className={labelClass}>
                    Note (optional)
                  </label>
                  <input
                    type="text"
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="What's this for?"
                    className={inputClass}
                  />
                </div>

                {/* Keep adding toggle */}
                <label className="flex cursor-pointer items-center gap-2.5">
                  <div
                    className={`relative h-5 w-9 rounded-full transition-colors ${
                      keepAdding ? "bg-accent" : "bg-border"
                    }`}
                    onClick={() => setKeepAdding((v) => !v)}
                  >
                    <div
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        keepAdding ? "translate-x-4" : "translate-x-0.5"
                      }`}
                    />
                  </div>
                  <span className="text-xs font-medium text-muted-fg">
                    Keep adding after submit
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            onClick={validateAndSubmit}
            disabled={addTransactionMutation.isPending || !formData.amount}
            className="w-full cursor-pointer rounded-xl bg-accent py-3 text-sm font-semibold text-white shadow-sm transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
          >
            {addTransactionMutation.isPending ? "Adding…" : "Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddTransactionPage;
