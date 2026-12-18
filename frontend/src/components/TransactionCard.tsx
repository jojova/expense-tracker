import { useState, useEffect, useRef } from "react";
import { FaPen, FaTrashAlt } from "react-icons/fa";
import { Transaction } from "../types/transaction";
import { deleteTransaction } from "../service/transactionServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "./ConfirmDialog";

const imageModules = import.meta.glob("../assets/*.png", {
  eager: true,
  import: "default",
});

const getImage = (name: string): string => {
  const key = `../assets/${name.toLowerCase().replace(/\s+/g, "-")}.png`;
  return (imageModules[key] as string) ?? "";
};

const TransactionCard = (props: Transaction & { highlight?: boolean }) => {
  const typeImage = getImage(props.category);
  const modeImage = getImage(props.mode);

  const rowRef = useRef<HTMLDivElement>(null);
  const [pulsing, setPulsing] = useState(!!props.highlight);

  useEffect(() => {
    if (!props.highlight) return;
    const t1 = setTimeout(() => {
      rowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 300);
    const t2 = setTimeout(() => setPulsing(false), 2300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [props.highlight]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const queryClient = useQueryClient();
  const { idToken } = useAuth();
  const navigate = useNavigate();

  const deleteTransactionMutation = useMutation({
    mutationFn: async (transactionID: string) => {
      await deleteTransaction(idToken, transactionID);
    },
    onSuccess: (_data, transactionID) => {
      queryClient.setQueryData(["transactions"], (oldData: Transaction[]) => {
        return (
          oldData?.filter((transaction) => transaction.ID !== transactionID) ||
          []
        );
      });
      toast.success("Transaction deleted successfully!");
    },
    onError: (error: Error) => {
      toast.error("Failed to delete transaction", { description: error.message });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });

  const handleDelete = () => setConfirmOpen(true);

  return (
    <>
    <ConfirmDialog
      open={confirmOpen}
      title="Delete transaction?"
      description={`${props.category} · ${props.type === "Income" ? "+" : "−"}₹${Number(props.amount).toLocaleString("en-IN")}`}
      confirmLabel="Delete"
      destructive
      onConfirm={() => {
        setConfirmOpen(false);
        deleteTransactionMutation.mutate(props.ID);
      }}
      onCancel={() => setConfirmOpen(false)}
    />
    <div
      ref={rowRef}
      onClick={(e) => e.stopPropagation()}
      className={`flex items-center gap-3 px-4 py-3 transition-colors duration-300 ${pulsing ? "animate-highlight" : ""}`}
    >
      {/* Category icon */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
        <img src={typeImage} alt="" className="h-5 w-5 object-contain" />
      </div>

      {/* Category + description + mode/time */}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{props.category}</p>
        {props.description && (
          <p className="truncate text-xs text-muted-fg">{props.description}</p>
        )}
        <div className="mt-0.5 flex items-center gap-1.5">
          <img src={modeImage} alt="" className="h-3 w-3 opacity-50" />
          <span className="text-[10px] text-muted-fg">
            {props.mode}{props.time ? ` · ${props.time.slice(0, 5)}` : ""}
          </span>
        </div>
      </div>

      {/* Amount */}
      <span
        className={`text-sm font-bold ${
          props.type === "Income" ? "text-income" : "text-expense"
        }`}
      >
        {props.type === "Income" ? "+" : "−"}₹
        {Number(props.amount).toLocaleString("en-IN")}
      </span>

      {/* Actions */}
      <div className="flex items-center gap-0.5">
        <button
          onClick={() =>
            navigate(`/edit-transaction?ID=${props.ID}`, {
              state: { transactionProps: props },
            })
          }
          disabled={deleteTransactionMutation.isPending}
          className="cursor-pointer rounded-lg p-1.5 text-muted-fg transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
        >
          <FaPen className="h-3 w-3" />
        </button>
        <button
          onClick={handleDelete}
          disabled={deleteTransactionMutation.isPending}
          className="cursor-pointer rounded-lg p-1.5 text-muted-fg transition-colors hover:bg-expense-muted hover:text-expense disabled:opacity-40"
        >
          <FaTrashAlt className="h-3 w-3" />
        </button>
      </div>
    </div>
    </>
  );
};

export default TransactionCard;
