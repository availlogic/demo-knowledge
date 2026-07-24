import { QuickQuestion } from '../types';

export const quickQuestionsRegistry: Record<string, QuickQuestion[]> = {
  'all': [
    { id: 'qq-all-1', documentId: 'all', text: 'What is annual leave entitlement and business lunch expense limit?' },
    { id: 'qq-all-2', documentId: 'all', text: 'What is the home office budget and password length requirement?' },
    { id: 'qq-all-3', documentId: 'all', text: 'How do I report a security incident?' },
    { id: 'qq-all-4', documentId: 'all', text: 'What is the professional development budget?' }
  ],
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
  ],
  'remote-work': [
    { id: 'qq-rw-1', documentId: 'remote-work', text: 'What is the home office setup allowance?' },
    { id: 'qq-rw-2', documentId: 'remote-work', text: 'What are the core availability hours for remote workers?' },
    { id: 'qq-rw-3', documentId: 'remote-work', text: 'Are public Wi-Fi networks allowed?' }
  ]
};
