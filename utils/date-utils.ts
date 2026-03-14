export const PENALTY_PER_DAY = 2; // PHP 2 per day

/**
 * Calculate due date (7 days after borrow date)
 */
export const calculateDueDate = (borrowDate: Date): Date => {
  const dueDate = new Date(borrowDate);
  dueDate.setDate(dueDate.getDate() + 7);
  return dueDate;
};

/**
 * Calculate penalty for overdue return
 * Returns 0 if returned on or before due date
 */
export const calculatePenalty = (dueDate: string, returnDate: Date = new Date()): number => {
  const due = new Date(dueDate);
  const today = new Date(returnDate);
  
  // Reset time part for accurate day calculation
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  // If returned on or before due date, no penalty
  if (today <= due) return 0;
  
  // Calculate days overdue
  const diffTime = today.getTime() - due.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays * PENALTY_PER_DAY;
};

/**
 * Format date to YYYY-MM-DD string
 */
export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};