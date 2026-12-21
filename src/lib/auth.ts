import { AppUser, LoginRole } from './types';

export const LOGIN_ROLES: LoginRole[] = [
  'Student',
  'Lecturer',
  'Dean of Faculty',
  'HOD',
  'Department Admin / Secretary',
];

export const DEMO_USERS: AppUser[] = [
  {
    id: 'stu_1',
    name: 'Kwame Mensah',
    loginRole: 'Student',
    profileRole: 'Ordinary Student',
    indexNumber: 'UCC/2024/001',
    phone: '0551000001',
    pin: 'S123',
    deviceId: 'DEV_001',
    programme: 'ITE',
    level: '100',
    classSection: 'E',
    faculty: 'Faculty of Science & Tech',
    department: 'Computer Science & IT',
    gender: 'M',
    approvalStatus: 'HOD Approved',
  },
  {
    id: 'stu_2',
    name: 'Ama Serwaa',
    loginRole: 'Student',
    profileRole: 'Course Rep',
    indexNumber: 'UCC/2024/002',
    phone: '0551000002',
    pin: 'C123',
    deviceId: 'DEV_002',
    programme: 'ITE',
    level: '100',
    classSection: 'E',
    faculty: 'Faculty of Science & Tech',
    department: 'Computer Science & IT',
    gender: 'F',
    approvalStatus: 'HOD Approved',
  },
  {
    id: 'stu_3',
    name: 'Kofi Boateng',
    loginRole: 'Student',
    profileRole: 'EC',
    indexNumber: 'UCC/2024/003',
    phone: '0551000003',
    pin: 'E123',
    deviceId: 'DEV_003',
    programme: 'ITE',
    level: '100',
    classSection: 'E',
    faculty: 'Faculty of Science & Tech',
    department: 'Computer Science & IT',
    gender: 'M',
    approvalStatus: 'Course Rep Approved',
  },
  {
    id: 'lec_1',
    name: 'Mr. Addo Yaw (PhD)',
    loginRole: 'Lecturer',
    phone: '0550000004',
    pin: 'L123',
    deviceId: 'DEV_004',
    programme: 'Database Management',
    faculty: 'Faculty of Applied Sciences and Mathematics Education (FASME)',
    department: 'Computer Science & IT',
    gender: 'M',
    approvalStatus: 'HOD Approved',
  },
  {
    id: 'hod_1',
    name: 'Prof. Abena Danso',
    loginRole: 'HOD',
    phone: '0550000002',
    pin: 'H123',
    deviceId: 'DEV_005',
    faculty: 'Faculty of Science & Tech',
    department: 'Computer Science & IT',
    gender: 'F',
    approvalStatus: 'HOD Approved',
  },
  {
    id: 'dean_1',
    name: 'Prof. Kojo Appiah',
    loginRole: 'Dean of Faculty',
    phone: '0550000001',
    pin: 'D123',
    deviceId: 'DEV_006',
    faculty: 'Faculty of Science & Tech',
    gender: 'M',
    approvalStatus: 'HOD Approved',
  },
  {
    id: 'admin_1',
    name: 'Akosua Frimpong',
    loginRole: 'Department Admin / Secretary',
    phone: '0550000003',
    pin: 'A123',
    deviceId: 'DEV_007',
    faculty: 'Faculty of Science & Tech',
    department: 'Computer Science & IT',
    gender: 'F',
    approvalStatus: 'HOD Approved',
  },
];

export function isValidPin(pin: string): boolean {
  return /^[A-Za-z0-9]{4}$/.test(pin);
}

export function authenticateUser(
  role: LoginRole,
  identifier: string,
  pin: string,
  deviceId = 'WEB_DEVICE_01'
): AppUser | null {
  if (!isValidPin(pin)) return null;
  const cleanId = identifier.trim().toUpperCase();
  const found = DEMO_USERS.find((u) => {
    if (u.loginRole !== role) return false;
    const match =
      role === 'Student'
        ? u.indexNumber?.toUpperCase() === cleanId
        : u.phone === identifier.trim();
    return match && u.pin.toUpperCase() === pin.toUpperCase();
  });
  return found ? { ...found, deviceId } : null;
}

export function registerUser(
  role: LoginRole,
  name: string,
  identifier: string,
  pin: string
): AppUser | null {
  if (!name.trim() || !identifier.trim() || !isValidPin(pin)) return null;
  const newUser: AppUser = {
    id: `usr_${Date.now()}`,
    name: name.trim(),
    loginRole: role,
    profileRole: role === 'Student' ? 'Ordinary Student' : undefined,
    indexNumber: role === 'Student' ? identifier.trim().toUpperCase() : undefined,
    phone: role === 'Student' ? undefined : identifier.trim(),
    pin: pin.toUpperCase(),
    deviceId: 'WEB_DEVICE_01',
    programme: 'ITE',
    level: '100',
    classSection: 'E',
    faculty: 'Faculty of Science & Tech',
    department: 'Computer Science & IT',
    gender: 'M',
    approvalStatus: 'Pending',
  };
  DEMO_USERS.push(newUser);
  return newUser;
}
