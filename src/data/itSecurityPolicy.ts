import { Document } from '../types';

export const itSecurityDocument: Document = {
  id: 'it-security',
  title: 'IT Security & Data Handling Policy',
  shortTitle: 'IT Security Policy',
  description: 'Information security, password requirements, device usage, and incident reporting procedures.',
  version: '2026.2',
  sections: [
    {
      id: '1.1',
      title: 'Security Scope & Objectives',
      content: 'This policy governs all corporate laptops, mobile devices, network connections, and cloud services operated by TechCorp personnel and third-party contractors.'
    },
    {
      id: '2.1',
      title: 'Password & MFA Requirements',
      content: 'All user accounts must utilize a minimum password length of 14 characters, combining uppercase, lowercase, numbers, and special symbols. Passwords must be rotated every 90 days. Multi-Factor Authentication (MFA) is strictly mandatory across all corporate systems and SSO logins.'
    },
    {
      id: '2.2',
      title: 'Acceptable Device Use & Encryption',
      content: 'All company-issued laptops and portable storage media must have full-disk BitLocker or FileVault encryption enabled. Personal unencrypted USB drives are prohibited on corporate endpoints.'
    },
    {
      id: '3.1',
      title: 'Data Classification',
      content: 'Information is categorized into four sensitivity levels: Public, Internal, Confidential, and Restricted. Restricted data (such as customer PII or API secrets) must be encrypted at rest and in transit.'
    },
    {
      id: '3.2',
      title: 'Remote Access & VPN Guidelines',
      content: 'Remote access to internal development staging environments or database clusters requires an active encrypted corporate VPN tunnel with device compliance checking.'
    },
    {
      id: '4.1',
      title: 'Incident Reporting SLA',
      content: 'Any suspected data breach, lost laptop, unauthorized access attempt, or phishing click must be reported immediately to security@techcorp.com within an SLA of 2 hours.'
    },
    {
      id: '7.4',
      title: 'Security Incident Escalation',
      content: 'To report a security incident or lost device, immediately notify security@techcorp.com or ping the Security Operations desk on Slack (#sec-ops) within 2 hours of discovery.'
    }
  ]
};
