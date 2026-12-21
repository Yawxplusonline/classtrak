import { ApprovalStatus, StudentProfileRole } from './types';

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

export function approveByLecturer(role: StudentProfileRole): ApprovalStatus {
  if (!REP_ROLES.includes(role)) {
    throw new Error(
      `Lecturer can only confirm Course Rep or Assistant Course Rep. ${role} must be approved by Course Rep.`
    );
  }
  return 'Lecturer Approved';
}

export function approveByHod(role: StudentProfileRole, current: ApprovalStatus): ApprovalStatus {
  if (!REP_ROLES.includes(role) || current !== 'Lecturer Approved') {
    throw new Error('HOD can only final-approve Course Rep after Lecturer.');
  }
  return 'HOD Approved';
}

export function approveByCourseRep(role: StudentProfileRole): ApprovalStatus {
  if (!EXEC_ROLES.includes(role)) {
    throw new Error('Course Rep only approves Class Executives.');
  }
  return 'Course Rep Approved';
}
