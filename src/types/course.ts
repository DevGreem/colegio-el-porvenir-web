import type { GradeLevel } from './grade';

export interface Course {
  id: number;
  grade_level: GradeLevel;
  section: string;
  created_at?: string | null;
  updated_at?: string | null;
}
