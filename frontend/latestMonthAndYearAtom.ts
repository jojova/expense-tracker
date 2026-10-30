import { atom } from "jotai";

// Function to get the current month and year in YYYY-MM format
const getCurrentMonthAndYear = (): string => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0"); // Add leading zero if month is single digit
  return `${year}-${month}`;
};

const initialLatestMonthAndYear = getCurrentMonthAndYear();

export const latestMonthAndYearAtom = atom<string>(initialLatestMonthAndYear);
