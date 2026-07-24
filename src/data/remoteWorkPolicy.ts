import { Document } from '../types';

export const remoteWorkDocument: Document = {
  id: 'remote-work',
  title: 'TechCorp Remote & Hybrid Work Guidelines 2026',
  shortTitle: 'Remote Work',
  description: 'Policies on remote work eligibility, home office budget, and security requirements.',
  category: 'Operations',
  version: '2026.1',
  sections: [
    {
      id: '6.1',
      documentId: 'remote-work',
      title: '6.1 Remote Work Eligibility',
      content: 'All full-time employees who have completed their initial 90-day probationary period are eligible to apply for hybrid or fully remote working arrangements, subject to manager approval.'
    },
    {
      id: '6.2',
      documentId: 'remote-work',
      title: '6.2 Home Office Equipment Allowance',
      content: 'TechCorp provides a one-time home office setup allowance of £500 (or local equivalent) for full-time remote and hybrid staff to purchase ergonomic chairs, monitors, or keyboards.'
    },
    {
      id: '6.3',
      documentId: 'remote-work',
      title: '6.3 Communication Expectations',
      content: 'Remote workers must maintain core availability hours between 10:00 AM and 4:00 PM in their primary working time zone and respond to Slack messages within 2 hours during working hours.'
    },
    {
      id: '6.4',
      documentId: 'remote-work',
      title: '6.4 Data Security for Remote Workers',
      content: 'Remote work must be conducted over encrypted VPN connections. Working from public Wi-Fi networks without an active corporate VPN is strictly prohibited.'
    }
  ]
};
