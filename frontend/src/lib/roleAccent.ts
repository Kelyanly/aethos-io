const DEFAULT_ROLE_ACCENT = {
  backgroundColor: 'var(--role-default-bg)',
  borderColor: 'var(--role-default-border)',
  color: 'var(--role-default-text)',
}

const ROLE_ACCENTS: Record<string, typeof DEFAULT_ROLE_ACCENT> = {
  'Product Manager': {
    backgroundColor: 'var(--role-product-bg)',
    borderColor: 'var(--role-product-border)',
    color: 'var(--role-product-text)',
  },
  'AI Engineer': {
    backgroundColor: 'var(--role-engineering-bg)',
    borderColor: 'var(--role-engineering-border)',
    color: 'var(--role-engineering-text)',
  },
  Developer: {
    backgroundColor: 'var(--role-engineering-bg)',
    borderColor: 'var(--role-engineering-border)',
    color: 'var(--role-engineering-text)',
  },
  Designer: {
    backgroundColor: 'var(--role-design-bg)',
    borderColor: 'var(--role-design-border)',
    color: 'var(--role-design-text)',
  },
  'Service Designer': {
    backgroundColor: 'var(--role-design-bg)',
    borderColor: 'var(--role-design-border)',
    color: 'var(--role-design-text)',
  },
  'Data Scientist': {
    backgroundColor: 'var(--role-data-bg)',
    borderColor: 'var(--role-data-border)',
    color: 'var(--role-data-text)',
  },
  'Marketing Lead': {
    backgroundColor: 'var(--role-marketing-bg)',
    borderColor: 'var(--role-marketing-border)',
    color: 'var(--role-marketing-text)',
  },
  'Legal Advisor': {
    backgroundColor: 'var(--role-ops-bg)',
    borderColor: 'var(--role-ops-border)',
    color: 'var(--role-ops-text)',
  },
  'Sales Representative': {
    backgroundColor: 'var(--role-marketing-bg)',
    borderColor: 'var(--role-marketing-border)',
    color: 'var(--role-marketing-text)',
  },
  'Business Analyst': {
    backgroundColor: 'var(--role-data-bg)',
    borderColor: 'var(--role-data-border)',
    color: 'var(--role-data-text)',
  },
  'DevOps Engineer': {
    backgroundColor: 'var(--role-ops-bg)',
    borderColor: 'var(--role-ops-border)',
    color: 'var(--role-ops-text)',
  },
  'Research Scientist': {
    backgroundColor: 'var(--role-data-bg)',
    borderColor: 'var(--role-data-border)',
    color: 'var(--role-data-text)',
  },
  'AI Researcher': {
    backgroundColor: 'var(--role-data-bg)',
    borderColor: 'var(--role-data-border)',
    color: 'var(--role-data-text)',
  },
  'Community Manager': {
    backgroundColor: 'var(--role-marketing-bg)',
    borderColor: 'var(--role-marketing-border)',
    color: 'var(--role-marketing-text)',
  },
  'QA Engineer': {
    backgroundColor: 'var(--role-ops-bg)',
    borderColor: 'var(--role-ops-border)',
    color: 'var(--role-ops-text)',
  },
  'Security Engineer': {
    backgroundColor: 'var(--role-ops-bg)',
    borderColor: 'var(--role-ops-border)',
    color: 'var(--role-ops-text)',
  },
}

export function getRoleAccent(role: string) {
  return ROLE_ACCENTS[role] ?? DEFAULT_ROLE_ACCENT
}
