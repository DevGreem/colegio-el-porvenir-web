import { GradeLevel } from './grade';

export type StudentStatus = 'Activo' | 'En proceso' | 'Retirado';

export interface Student {
  id: string;
  user_id?: string;
  first_name: string;
  last_name: string;
  birthdate?: string | null;
  gender?: string | null;
  grade_level?: GradeLevel | null;
  section?: string | null;
  enrollment_date?: string | null;
  enrollment_status: StudentStatus;
  phone?: string | null;
  created_at?: string;
  updated_at?: string;
}
