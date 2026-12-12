// Undo snapshot helpers (§7.2, SH6)

const MAX_UNDO_STACK = 20;

export function pushUndoEntry(stack, entry) {
  const next = [entry, ...stack];
  return next.slice(0, MAX_UNDO_STACK);
}

export function takeUndoSnapshot(state) {
  return {
    books: state.books,
    copies: state.copies,
    members: state.members,
    loans: state.loans,
    reservations: state.reservations,
    remindedLoanIds: state.remindedLoanIds,
  };
}
