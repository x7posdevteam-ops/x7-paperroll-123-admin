// src/constants/orderStatus.enum.ts

export const InvoiceStatus = {
  PENDING_REVIEW: 'Pending Review',
  PAID: 'Paid',
  CANCELLED: 'Cancelled',
  OVERDUE: 'Overdue',
} as const;

export type InvoiceStatusType = typeof InvoiceStatus[keyof typeof InvoiceStatus];
