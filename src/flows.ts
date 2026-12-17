export const flows = [
  {
    id: 'leads',
    name: 'Lead Management',
    condition: 'Lead score',
    choices: ['86 · Qualified', '42 · Nurture'],
    steps: [
      ['Facebook Lead', 'Opted-in enquiry'],
      ['AI Qualification', 'Score 86 / 100'],
      ['CRM Entry', 'Create sales lead'],
      ['Personalized WhatsApp', 'Draft viewing invite'],
      ['Sales Team Assignment', 'Riyadh team'],
      ['Automated Follow-up', 'Schedule in 24 hours'],
    ],
    alternative: [
      'Score 42 / 100',
      'Create nurture lead',
      'Draft welcome guide',
      '',
      'Check back in 30 days',
    ],
  },
  {
    id: 'commerce',
    name: 'E-commerce Automation',
    condition: 'Payment',
    choices: ['Verified', 'Declined'],
    steps: [
      ['New Order', 'Two linen shirts'],
      ['Payment Verification', 'Payment cleared'],
      ['Inventory Update', 'Reserve 2 units'],
      ['Shipping Request', 'Create shipment'],
      ['Customer Notification', 'Email tracking link'],
      ['Sales Report', 'Record sale'],
    ],
    alternative: ['Payment declined', '', '', 'Draft retry email', 'Record failed payment'],
  },
  {
    id: 'retention',
    name: 'Smart Customer Retention',
    condition: 'Channel opt-in',
    choices: ['Granted', 'Declined'],
    steps: [
      ['Customer Behaviour', '21 days inactive'],
      ['Preference Analysis', 'Cold beverages'],
      ['Customer Segmentation', 'Gold · Inactive'],
      ['Personalized Offer', '15% off latte'],
      ['Marketing Campaign', 'WhatsApp preview'],
      ['Performance Analytics', 'Track redemption'],
    ],
    alternative: ['Cold beverages', 'Exclude from outreach', '', '', 'Log exclusion'],
  },
  {
    id: 'documents',
    name: 'Document Automation',
    condition: 'Invoice total',
    choices: ['$4,200 · Review', '$420 · Automatic'],
    steps: [
      ['Incoming Document', 'Invoice · PDF'],
      ['Data Extraction', 'Read $4,200'],
      ['Validation', 'Over $1,000 limit'],
      ['Approval Workflow', 'Finance review'],
      ['Database Update', 'Post invoice'],
      ['Report Generation', 'Update payables'],
    ],
    alternative: ['Read $420', 'Below $1,000', 'Auto-approved', 'Post invoice', 'Update payables'],
  },
  {
    id: 'reports',
    name: 'Business Reporting',
    condition: 'Data sources',
    choices: ['All synced', 'Missing data'],
    steps: [
      ['Business Systems', 'POS · CRM · ERP'],
      ['Data Collection', 'API sync complete'],
      ['AI Analysis', 'Evening peak found'],
      ['Performance Summary', 'Sales by channel'],
      ['Management Report', 'Prepare report'],
      ['Scheduled Delivery', 'Email Monday at 9'],
    ],
    alternative: [
      'ERP sync failed',
      '',
      'Flag missing data',
      'Draft incomplete report',
      'Notify analyst',
    ],
  },
]
export function execution(index: number, branch: number, enabled: boolean[], decision: string) {
  const flow = flows[index],
    review = index === 3 && branch === 0
  // A declined payment still generates a retry notice, and a missing feed generates an exception report.
  const dependencies = [
    [0, 1, 2, 2, 2],
    [0, 1, 2, branch ? 1 : 3, branch ? 1 : 2],
    [0, 1, 2, 3, branch ? 2 : 4],
    [0, 1, 2, 3, 4],
    [0, 1, branch ? 1 : 2, 3, 4],
  ][index]
  return flow.steps.reduce<{ title: string; detail: string; skip: boolean; gate: boolean }[]>(
    (list, [title, normal], i) => {
      const gate = review && i === 3
      const detail = branch && i ? flow.alternative[i - 1] : normal
      const missing = i > 0 && list[dependencies[i - 1]].skip
      const reason = !enabled[i]
        ? 'Disabled'
        : !detail
          ? 'Rule excluded'
          : missing
            ? 'Input unavailable'
            : index === 3 && i > 3 && decision === 'Rejected'
              ? 'Not approved'
              : ''
      list.push({
        title,
        detail: reason || (gate && decision ? decision : detail),
        skip: !!reason,
        gate: gate && !reason && !decision,
      })
      return list
    },
    [],
  )
}
