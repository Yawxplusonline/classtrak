import { describe, expect, it } from 'vitest';
import { approveByCourseRep, approveByHod, approveByLecturer } from '@/lib/approvals';
import { authenticateUser, LOGIN_ROLES } from '@/lib/auth';
import { calculateFinalCa, defaultCaComponents } from '@/lib/ca-calculator';
import { canStartChat } from '@/lib/chat-permissions';
import { EC_BLOCKED_MESSAGE } from '@/lib/types';

describe('ClassTraK Core Rules', () => {
  it('enforces strictly 5 login roles', () => {
    expect(LOGIN_ROLES).toHaveLength(5);
  });

  it('blocks EC from chatting Lecturer, allows Course Rep', () => {
    const ec = authenticateUser('Student', 'UCC/2024/003', 'E123')!;
    const rep = authenticateUser('Student', 'UCC/2024/002', 'C123')!;
    const lec = authenticateUser('Lecturer', '0550000004', 'L123')!;

    const ecRes = canStartChat(ec, lec);
    expect(ecRes.allowed).toBe(false);
    expect(ecRes.reason).toBe(EC_BLOCKED_MESSAGE);

    const repRes = canStartChat(rep, lec);
    expect(repRes.allowed).toBe(true);
  });

  it('enforces Course Rep & EC approval flows', () => {
    expect(() => approveByLecturer('EC')).toThrow();
    expect(approveByCourseRep('EC')).toBe('Course Rep Approved');

    const lecStatus = approveByLecturer('Course Rep');
    expect(lecStatus).toBe('Lecturer Approved');
    expect(approveByHod('Course Rep', lecStatus)).toBe('HOD Approved');
  });

  it('calculates Final CA out of 40', () => {
    expect(calculateFinalCa(defaultCaComponents())).toBe(32.8);
  });
});
