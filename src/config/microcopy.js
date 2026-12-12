// Microcopy helpers & standard strings (Appendix A)
export const COPY = {
  issueSuccess: (title, memberName, dueLabel) =>
    `Issued "${title}" to ${memberName} — due ${dueLabel}`,
  issueUndone: (title) => `Issue undone. "${title}" is back on the shelf.`,
  memberBlockedOverdue: (firstName, count, title, days, fine) =>
    `${firstName} has ${count} overdue book${count > 1 ? 's' : ''} (${title}, ${days} days, PKR ${fine}). New loans are paused until it's returned.`,
  memberAtLimit: (firstName, current, max) =>
    `${firstName} already has ${current} of ${max} books. Return one to borrow another.`,
  copyHeld: (memberName, untilDate) =>
    `This copy is held for ${memberName} until ${untilDate}. Choose another copy or reserve.`,
  noCopies: (count, nextDue) =>
    `All ${count} copies are on loan.${nextDue ? ` Next due back ${nextDue}.` : ''}`,
  returnNotOnLoan: (returnedDate) =>
    `Not on loan — already returned on ${returnedDate}.`,
  fineBreakdown: (days, fine, cap) =>
    `${days} day${days === 1 ? '' : 's'} × PKR 10 = PKR ${fine} (maximum PKR ${cap})`,
  renewBlockedReserved: (dueDate) =>
    `Can't renew — someone has reserved this book. Please return it by ${dueDate}.`,
  renewSuccess: (title, dueDate, left) =>
    `Renewed "${title}" — now due ${dueDate} (${left} renewal${left === 1 ? '' : 's'} left)`,
  reserveSuccess: (title, position) =>
    `Reserved "${title}". You're #${position} in the queue. We'll hold it for 48 hours when it's ready.`,
  isbnChecksumError:
    "This ISBN's check digit doesn't match. Re-scan, or check the last digit.",
  isbnDuplicate: (title, copies) =>
    `This ISBN is already in the catalogue as "${title}" (${copies} copies).`,
  requiredField: (field) => `Enter the book's ${field}.`,
  shelfFormatError: 'Use the format on the shelf sign, e.g. D-11.',
  uploadTypeError: (file, type) =>
    `'${file}' is a ${type} file. Choose a JPG, PNG or WebP image under 2 MB.`,
  signInFailure:
    "That email and password don't match. Check for typos or use a demo account.",
  unsavedChanges: 'You have unsaved changes.',
  interruptedDraft: (memberName) =>
    `You have an unfinished issue for ${memberName}.`,
  deleteConfirm: (title, copies) =>
    `Delete "${title}" (${copies} ${copies === 1 ? 'copy' : 'copies'})? It moves to Recently deleted for 30 days.`,
  storageError:
    "Changes can't be saved in this browser (storage is full). Export a backup from Settings › Data.",
  emptySearch: (q) => `No books match '${q}'.`,
  nothingOverdue: 'Nothing overdue — nice work!',
};
