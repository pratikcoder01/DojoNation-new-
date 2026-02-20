import type { Role } from '../types/database'

/**
 * Role guard utility functions
 * Centralized role-based access control
 */

export const isStudent = (role: Role | null): boolean => {
  return role === 'student';
}

export const isAthlete = (role: Role | null): boolean => {
  return role === 'athlete';
}

export const isSensei = (role: Role | null): boolean => {
  return role === 'sensei';
}

/**
 * Belt approval permissions
 */
export const canApproveBelts = (role: Role | null): boolean => {
  return isSensei(role);
}

/**
 * Dojo management permissions
 */
export const canCreateDojo = (role: Role | null): boolean => {
  return isSensei(role);
}

export const canManageDojo = (role: Role | null): boolean => {
  return isSensei(role);
}

/**
 * Student management permissions
 */
export const canManageStudents = (role: Role | null): boolean => {
  return isSensei(role);
}

/**
 * Training session permissions
 */
export const canLogTraining = (role: Role | null): boolean => {
  return role !== null; // All authenticated users can log training
}

/**
 * Video upload permissions
 */
export const canUploadVideos = (role: Role | null): boolean => {
  return role !== null; // All authenticated users can upload
}

/**
 * Analytics access permissions
 */
export const canViewAnalytics = (role: Role | null): boolean => {
  return isSensei(role) || isAthlete(role);
}

/**
 * Message permissions
 */
export const canSendMessage = (role: Role | null): boolean => {
  return role !== null; // All authenticated users can message
}

/**
 * Respect system permissions
 */
export const canGiveRespect = (role: Role | null): boolean => {
  return role !== null; // All authenticated users can give respect
}
