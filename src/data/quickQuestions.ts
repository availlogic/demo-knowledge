import { QuickQuestion } from '../types';

export const quickQuestionsRegistry: Record<string, QuickQuestion[]> = {
  'handbook': [
    { id: 'qq-hb-1', documentId: 'handbook', text: 'How many days of annual leave do I get?' },
    { id: 'qq-hb-2', documentId: 'handbook', text: 'What is the professional development budget?' },
    { id: 'qq-hb-3', documentId: 'handbook', text: 'What are the core working hours?' },
    { id: 'qq-hb-4', documentId: 'handbook', text: 'What is the home office equipment allowance?' }
  ],
  'it-security': [
    { id: 'qq-sec-1', documentId: 'it-security', text: 'What is the password length requirement?' },
    { id: 'qq-sec-2', documentId: 'it-security', text: 'How quickly must security incidents be reported?' },
    { id: 'qq-sec-3', documentId: 'it-security', text: 'How do I report a security incident?' },
    { id: 'qq-sec-4', documentId: 'it-security', text: 'Are personal USB drives permitted?' }
  ],
  'travel-expense': [
    { id: 'qq-trv-1', documentId: 'travel-expense', text: 'What is the expense limit for business lunches?' },
    { id: 'qq-trv-2', documentId: 'travel-expense', text: 'What is the domestic hotel rate cap?' },
    { id: 'qq-trv-3', documentId: 'travel-expense', text: 'When is Business Class flight booking permitted?' },
    { id: 'qq-trv-4', documentId: 'travel-expense', text: 'What is the deadline for submitting expense claims?' }
  ]
};
