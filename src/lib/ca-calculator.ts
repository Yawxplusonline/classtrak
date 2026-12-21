import { CaComponent } from './types';

export function defaultCaComponents(): CaComponent[] {
  return [
    { id: 'att', name: 'Attendance', obtained: 18, possible: 20 },
    { id: 'quiz', name: 'Quiz', obtained: 16, possible: 20 },
    { id: 'assign', name: 'Assignment', obtained: 17, possible: 20 },
    { id: 'midsem', name: 'Mid-Sem', obtained: 15, possible: 20 },
    { id: 'contrib', name: 'Contribution', obtained: 16, possible: 20 },
  ];
}

export function calculateFinalCa(components: CaComponent[]): number {
  const totalPossible = components.reduce((s, c) => s + c.possible, 0);
  if (totalPossible <= 0) return 0;
  const totalObtained = components.reduce((s, c) => s + c.obtained, 0);
  const raw = (totalObtained / totalPossible) * 40;
  return Number(Math.min(40, Math.max(0, raw)).toFixed(2));
}
