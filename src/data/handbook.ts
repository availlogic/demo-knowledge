import { Document } from '../types';

export const handbookDocument: Document = {
  id: 'handbook',
  title: 'TechCorp Employee Handbook 2026',
  shortTitle: 'Employee Handbook',
  description: 'Core HR policies, working hours, leave entitlements, benefits, and workplace standards.',
  version: '2026.1',
  sections: [
    {
      id: '1.1',
      title: 'Welcome & Overview',
      content: 'Welcome to TechCorp. This handbook outlines the core operational policies, workplace guidelines, and employee entitlements applicable to all staff across all office locations and remote environments.'
    },
    {
      id: '1.2',
      title: 'Company Values',
      content: 'TechCorp operates on transparency, security, employee empowerment, and client commitment. We maintain a zero-tolerance policy towards discrimination, harassment, and unethical conduct.'
    },
    {
      id: '2.1',
      title: 'Standard Working Hours',
      content: 'Standard core working hours are 9:00 AM to 5:30 PM, Monday through Friday, comprising a 37.5 hour work week with a mandatory 1-hour lunch break.'
    },
    {
      id: '2.2',
      title: 'Flexible Hours & Time Tracking',
      content: 'Employees may utilize flexible working hours between 8:00 AM and 6:30 PM, subject to core hours coverage (10:00 AM to 4:00 PM) and line manager approval.'
    },
    {
      id: '3.1',
      title: 'Annual Leave',
      content: 'All full-time employees receive 25 days of paid annual leave per calendar year in addition to public bank holidays. Up to 5 unused annual leave days may be carried over into the following calendar year, provided they are taken before March 31.'
    },
    {
      id: '3.2',
      title: 'Sick Leave',
      content: 'Employees are entitled to up to 10 days of fully paid sick leave per calendar year. Self-certification is permitted for absences up to 5 consecutive working days. Absences exceeding 5 working days require a valid fit note from a registered medical practitioner.'
    },
    {
      id: '3.3',
      title: 'Parental Leave',
      content: 'TechCorp provides 26 weeks of fully paid maternity and adoption leave for eligible employees. Paternity leave provides 6 weeks of fully paid leave following the birth or placement of a child.'
    },
    {
      id: '4.1',
      title: 'Salary & Pay Schedule',
      content: 'Salaries are paid monthly on the last working day of each calendar month directly via BACS transfer into nominated bank accounts.'
    },
    {
      id: '4.2',
      title: 'Pension Scheme & Health Insurance',
      content: 'TechCorp operates a workplace pension scheme with a 6% employer contribution match. Private health insurance coverage is provided to all full-time employees following successful completion of their probationary period.'
    },
    {
      id: '4.3',
      title: 'Professional Development Budget',
      content: 'All permanent employees receive an annual Professional Development Budget of GBP 1,500 per calendar year to attend industry conferences, complete certifications, or purchase technical publications.'
    },
    {
      id: '5.1',
      title: 'Code of Conduct & Anti-Harassment',
      content: 'TechCorp is committed to providing a safe, respectful workplace free from harassment, bullying, and unlawful discrimination.'
    },
    {
      id: '6.2',
      title: 'Home Office Equipment Allowance',
      content: 'Remote and hybrid employees are entitled to a one-off Home Office Equipment Allowance of GBP 500 to purchase ergonomic furniture, monitors, or peripheral equipment upon starting.'
    }
  ]
};
