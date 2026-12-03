import { NextResponse } from 'next/server';
import { getSession } from './auth';

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  CONTENT_MANAGER: 'CONTENT_MANAGER',
  STUDENT: 'STUDENT',
};

export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard.view',
  ANALYTICS_VIEW: 'analytics.view',
  CATEGORIES_MANAGE: 'categories.manage',
  SHEETS_MANAGE: 'sheets.manage',
  HIERARCHY_MANAGE: 'hierarchy.manage',
  QUESTIONS_MANAGE: 'questions.manage',
  IMPORTS_MANAGE: 'imports.manage',
  COMPANIES_MANAGE: 'companies.manage',
  PATTERNS_MANAGE: 'patterns.manage',
  PACKAGES_MANAGE: 'packages.manage',
  PLAYLISTS_MANAGE: 'playlists.manage',
  RESOURCES_MANAGE: 'resources.manage',
  STUDENTS_VIEW: 'students.view',
  STUDENTS_MANAGE: 'students.manage',
  WEBSITE_MANAGE: 'website.manage',
  MEDIA_MANAGE: 'media.manage',
  REVISIONS_VIEW: 'revisions.view',
  AUDIT_LOGS_VIEW: 'audit_logs.view',
  SETTINGS_MANAGE: 'settings.manage',
  ADMINS_MANAGE: 'admins.manage',
};

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  ADMIN: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.SHEETS_MANAGE,
    PERMISSIONS.HIERARCHY_MANAGE,
    PERMISSIONS.QUESTIONS_MANAGE,
    PERMISSIONS.IMPORTS_MANAGE,
    PERMISSIONS.COMPANIES_MANAGE,
    PERMISSIONS.PATTERNS_MANAGE,
    PERMISSIONS.PACKAGES_MANAGE,
    PERMISSIONS.PLAYLISTS_MANAGE,
    PERMISSIONS.RESOURCES_MANAGE,
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.STUDENTS_MANAGE,
    PERMISSIONS.WEBSITE_MANAGE,
    PERMISSIONS.MEDIA_MANAGE,
    PERMISSIONS.REVISIONS_VIEW,
    PERMISSIONS.AUDIT_LOGS_VIEW,
  ],
  CONTENT_MANAGER: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.SHEETS_MANAGE,
    PERMISSIONS.HIERARCHY_MANAGE,
    PERMISSIONS.QUESTIONS_MANAGE,
    PERMISSIONS.IMPORTS_MANAGE,
    PERMISSIONS.COMPANIES_MANAGE,
    PERMISSIONS.PATTERNS_MANAGE,
    PERMISSIONS.PACKAGES_MANAGE,
    PERMISSIONS.PLAYLISTS_MANAGE,
    PERMISSIONS.RESOURCES_MANAGE,
    PERMISSIONS.MEDIA_MANAGE,
    PERMISSIONS.REVISIONS_VIEW,
  ],
};

export function isAdminRole(role) {
  return role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'CONTENT_MANAGER';
}

export function isSuperAdminRole(role) {
  return role === 'SUPER_ADMIN';
}

export function getUserPermissions(user) {
  if (!user || !user.role) return [];
  const basePermissions = ROLE_PERMISSIONS[user.role] || [];
  const customPermissions = Array.isArray(user.permissions) ? user.permissions : [];
  return Array.from(new Set([...basePermissions, ...customPermissions]));
}

export function hasPermission(user, permission) {
  if (!user) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;
  if (!permission) return isAdminRole(user.role);
  return getUserPermissions(user).includes(permission);
}

export async function requireAuth() {
  const user = await getSession();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 }),
    };
  }
  return { user, error: null };
}

export async function requireAdmin() {
  const { user, error } = await requireAuth();
  if (error) return { user: null, error };

  if (!isAdminRole(user.role)) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 }),
    };
  }
  return { user, error: null };
}

export async function requirePermission(permission) {
  const { user, error } = await requireAdmin();
  if (error) return { user: null, error };

  if (!hasPermission(user, permission)) {
    return {
      user: null,
      error: NextResponse.json(
        { error: `Forbidden. Missing required permission: ${permission}` },
        { status: 403 }
      ),
    };
  }
  return { user, error: null };
}

export async function requireSuperAdmin() {
  const { user, error } = await requireAuth();
  if (error) return { user: null, error };

  if (!isSuperAdminRole(user.role)) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Forbidden. Super Admin access required.' }, { status: 403 }),
    };
  }
  return { user, error: null };
}
