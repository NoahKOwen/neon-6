import { assignRolePermissions } from '../middleware/rbac';

// Utility function to assign default role and permissions for new users
export function getDefaultUserRoleAndPermissions() {
  const defaultRole = 'user';
  const defaultPermissions = assignRolePermissions(defaultRole);
  
  return {
    role: defaultRole,
    permissions: defaultPermissions
  };
}

// Function to check if user should be admin based on email
export function determineUserRole(email: string): 'admin' | 'user' {
  return email.includes('admin') ? 'admin' : 'user';
}