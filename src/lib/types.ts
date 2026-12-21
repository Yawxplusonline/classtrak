export type LoginRole =
  | 'Student'
  | 'Lecturer'
  | 'Dean of Faculty'
  | 'HOD'
  | 'Department Admin / Secretary';

export type StudentProfileRole =
  | 'Ordinary Student'
  | 'Course Rep'
  | 'Assistant Course Rep'
  | 'EC'
  | 'Gnatoc Rep'
  | 'Treasurer'
  | 'Organizer'
  | 'PRO'
  | 'Wocom'
  | 'Sports / Games Rep';

export type ApprovalStatus =
  | 'Pending'
  | 'Lecturer Approved'
  | 'HOD Approved'
  | 'Course Rep Approved'
  | 'Rejected';

export interface AppUser {
  id: string;
  name: string;
  loginRole: LoginRole;
  profileRole?: StudentProfileRole;
  indexNumber?: string;
  phone?: string;
  pin: string; // Demo only; hashed in production
  deviceId: string;
  programme?: string;
  level?: string;
  classSection?: string;
  faculty?: string;
  department?: string;
  gender: 'M' | 'F';
  approvalStatus: ApprovalStatus;
}

export interface CaComponent {
  id: string;
  name: string;
  obtained: number;
  possible: number;
}

export const EC_BLOCKED_MESSAGE =
  'Only Course Rep and Assistant Course Rep can message lecturers. Please send via your Course Rep.';
