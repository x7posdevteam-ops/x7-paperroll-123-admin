// src/constants/invoiceItemStatus.enum.ts

export const InvoiceItemStatus = {
  PENDING_REVIEW: 'Pending review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  DELIVERED: 'Delivered',
  RETURNED: 'Returned',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
} as const;

export type InvoiceItemStatusType = typeof InvoiceItemStatus[keyof typeof InvoiceItemStatus];

