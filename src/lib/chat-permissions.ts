import { AppUser, EC_BLOCKED_MESSAGE, StudentProfileRole } from './types';

const REP_ROLES: StudentProfileRole[] = ['Course Rep', 'Assistant Course Rep'];
const EXEC_ROLES: StudentProfileRole[] = [
  'EC',
  'Gnatoc Rep',
  'Treasurer',
  'Organizer',
  'PRO',
  'Wocom',
  'Sports / Games Rep',
];

export interface ChatPermissionResult {
  allowed: boolean;
  reason?: string;
}

export function canStartChat(sender: AppUser, recipient: AppUser): ChatPermissionResult {
  if (sender.id === recipient.id) {
    return { allowed: false, reason: 'Cannot chat with yourself.' };
  }

  if (sender.loginRole === 'Lecturer') {
    if (recipient.loginRole === 'Dean of Faculty') {
      return { allowed: false, reason: 'Lecturers cannot message Dean directly.' };
    }
    if (sender.department && recipient.department && sender.department !== recipient.department) {
      return { allowed: false, reason: 'Lecturers can only message staff/students in their department.' };
    }
    return { allowed: true };
  }

  if (sender.loginRole === 'HOD') {
    if (
      recipient.loginRole === 'Dean of Faculty' ||
      recipient.loginRole === 'Department Admin / Secretary' ||
      recipient.loginRole === 'Lecturer' ||
      (recipient.loginRole === 'Student' &&
        recipient.profileRole &&
        REP_ROLES.includes(recipient.profileRole))
    ) {
      return { allowed: true };
    }
    return { allowed: false, reason: 'HOD can only message Dean, Admin, Lecturers, or Course Reps.' };
  }

  if (sender.loginRole === 'Dean of Faculty') {
    if (recipient.loginRole === 'HOD' || recipient.loginRole === 'Department Admin / Secretary') {
      return { allowed: true };
    }
    return { allowed: false, reason: 'Dean can only message HODs and Department Admin.' };
  }

  if (sender.loginRole === 'Department Admin / Secretary') {
    if (
      recipient.loginRole === 'HOD' ||
      recipient.loginRole === 'Lecturer' ||
      (recipient.loginRole === 'Student' &&
        recipient.profileRole &&
        REP_ROLES.includes(recipient.profileRole))
    ) {
      return { allowed: true };
    }
    return { allowed: false, reason: 'Admin can only message HOD, Lecturers, or Course Reps.' };
  }

  // Student
  const sRole = sender.profileRole ?? 'Ordinary Student';
  if (recipient.loginRole === 'Student') {
    if (sender.department === recipient.department) return { allowed: true };
    return { allowed: false, reason: 'Students can only message students in the same department.' };
  }

  if (REP_ROLES.includes(sRole)) {
    if (
      recipient.loginRole === 'Lecturer' ||
      recipient.loginRole === 'HOD' ||
      recipient.loginRole === 'Department Admin / Secretary'
    ) {
      return { allowed: true };
    }
    return { allowed: false, reason: 'Course Reps cannot message Dean directly.' };
  }

  if (EXEC_ROLES.includes(sRole)) {
    if (
      recipient.loginRole === 'Lecturer' ||
      recipient.loginRole === 'HOD' ||
      recipient.loginRole === 'Dean of Faculty'
    ) {
      return { allowed: false, reason: EC_BLOCKED_MESSAGE };
    }
    return { allowed: false, reason: 'Please send via your Course Rep.' };
  }

  return {
    allowed: false,
    reason: 'Ordinary students cannot start a chat with a Lecturer unless the Lecturer messages first.',
  };
}
