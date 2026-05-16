export const PERMISSIONS = {
  SALES: 'Sales Management',
  INVENTORY: 'Inventory Management',
  REPORTS: 'Reports and Analytics',
  ACCOUNTS: 'Accounts and Permissions',
  SYSTEM: 'System Settings'
};

export interface Role {
  id: string;
  name: string;
  permissions: string[];
}
