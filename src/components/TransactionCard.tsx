import { FaPen, FaTrashAlt } from "react-icons/fa";
import { Transaction } from "../types/transaction";
import { deleteTransaction } from "../service/transactionServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const imageModules = import.meta.glob("../assets/*.png", {
  eager: true,
  import: "default",
});

const getImage = (name: string): string => {
  const key = `../assets/${name.toLowerCase().replace(/\s+/g, "-")}.png`;
  return (imageModules[key] as string) ?? "";
};

const TransactionCard = (props: Transaction) => {
  const typeImage = getImage(props.category);
  const modeImage = getImage(props.mode);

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
      toast.error(`Failed to delete transaction! \n ${error.message}`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });

  const handleDelete = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?",
    );
    if (confirmed) {
      deleteTransactionMutation.mutate(props.ID);
    }
  };

  return (
    <div
      onClick={(event) => event.stopPropagation()}
      className="flex h-fit w-[90%] flex-col gap-2 rounded-2xl bg-accentColor p-4 text-center"
    >
      <div className="flex items-center justify-around">
        <img
          src={typeImage}
          alt=""
          className="pointer-events-none w-[20%] lg:w-[8%]"
        />

        <div className="no-scrollbar flex w-[25%] flex-col overflow-scroll">
          <h2 className="font-Jost text-lg font-bold text-white lg:text-3xl">
            {props.category}
          </h2>
          <div className="flex items-center justify-center gap-x-1">
            <img
              src={modeImage}
              alt=""
              className="pointer-events-none h-[16px] w-[16px]"
            />
            <h2 className="lg:text-md font-Jost text-sm font-bold text-white">
              {props.mode}
            </h2>
          </div>
        </div>

        <div className="flex w-[25%] flex-col items-center justify-around gap-y-2">
          <button className="rounded-full bg-quaternaryColor px-2 font-Jost text-xs font-medium text-white lg:px-8 lg:text-sm">
            {props.time}
          </button>
          <h2
            className={`font-Jost ${
              props.type === "Expense"
                ? "text-expenseRed"
                : props.type === "Income"
                  ? "text-incomeGreen"
                  : "text-investmentGold"
            } text-lg font-bold lg:text-4xl`}
          >
            {`${props.type === "Income" ? "+ " : "- "} ₹${props.amount}`}
          </h2>
        </div>

        <div className="flex flex-col content-around items-baseline gap-y-4">
          <button
            onClick={() =>
              navigate(`/edit-transaction?ID=${props.ID}`, {
                state: { transactionProps: props },
              })
            }
            disabled={deleteTransactionMutation.isPending}
            className="btn-circle btn-sm flex items-center justify-center bg-quaternaryColor text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaPen className="text-lg font-semibold" />
          </button>
          <button
            onClick={handleDelete}
            disabled={deleteTransactionMutation.isPending}
            className="btn-circle btn-sm flex items-center justify-center bg-quaternaryColor text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaTrashAlt className="text-lg font-semibold" />
          </button>
        </div>
      </div>

      <div
        className={`${props.description ? "flex h-[25%] w-full items-center justify-around rounded-lg bg-tertiaryColor" : "hidden"}`}
      >
        <h2 className="no-scrollbar overflow-x-scroll whitespace-nowrap px-2 font-Jost text-xl font-bold text-white">
          {props.description}
        </h2>
      </div>
    </div>
  );
};

export default TransactionCard;
