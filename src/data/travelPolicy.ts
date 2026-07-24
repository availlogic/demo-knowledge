import { Document } from '../types';

export const travelDocument: Document = {
  id: 'travel-expense',
  title: 'Travel & Expense Guidelines',
  shortTitle: 'Travel & Expense',
  description: 'Expense limits, business travel booking rules, meal allowances, and reimbursement timelines.',
  version: '2026.1',
  sections: [
    {
      id: '1.1',
      title: 'General Expense Policy',
      content: 'TechCorp reimburses reasonable, necessary, and actual business expenses incurred by employees during corporate travel or authorized client entertainment.'
    },
    {
      id: '2.1',
      title: 'Air & Rail Travel Booking',
      content: 'All flights under 6 hours must be booked in Economy class. Business class is permitted only for international flights exceeding 6 continuous hours with prior VP approval.'
    },
    {
      id: '2.2',
      title: 'Hotel Rate Caps',
      content: 'Domestic hotel stays are capped at GBP 150 per night. International hotel bookings are capped at GBP 220 per night. Exceptions require line manager sign-off prior to booking.'
    },
    {
      id: '3.1',
      title: 'Meal & Subsistence Allowances',
      content: 'Daily meal allowances during business travel are capped at GBP 25 for lunch and GBP 75 for dinner per person. Itemized receipts are required for all claims exceeding GBP 10.'
    },
    {
      id: '4.1',
      title: 'Expense Submission Deadlines',
      content: 'All expense claims must be submitted via the expense portal within 30 days of receipt date. Expenses submitted past 60 days will not be reimbursed.'
    },
    {
      id: '5.3',
      title: 'Meal Expense Details',
      content: 'The maximum allowable reimbursement limit for a business lunch is GBP 25 per person, while dinner reimbursement is capped at GBP 75 per person including gratuity.'
    }
  ]
};
