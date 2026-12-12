// Single source of truth for circulation policies (§9.2)
// Used by rules.js AND helpArticles.js so Help always matches system behaviour.

export const POLICY = {
  finePerDay: 10,
  fineCapPerLoan: 500,
  blockUnpaidFineThreshold: 200,
  reservationHoldHours: 48,
  softDeleteRetentionDays: 30,
  memberTypes: {
    student: {
      label: 'Student',
      maxLoans: 3,
      loanDays: 14,
      maxRenewals: 2,
    },
    faculty: {
      label: 'Faculty',
      maxLoans: 5,
      loanDays: 30,
      maxRenewals: 3,
    },
    staff: {
      label: 'Staff',
      maxLoans: 5,
      loanDays: 21,
      maxRenewals: 2,
    },
  },
};
