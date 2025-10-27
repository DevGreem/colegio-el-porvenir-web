import type { GradeLevel } from './grade';
import type { StudentStatus } from './student';

export interface StudentCourseView {
  student_id: number;
  user_id: number | null;
  document: number | string | null;
  first_name: string | null;
  last_name: string | null;
  birthdate: string | null;
  gender: string | null;
  enrollment_date: string | null;
  enrollment_status: StudentStatus | null;
  phone: string | null;
  course_id: number | null;
  grade_level: GradeLevel | null;
  section: string | null;
  created_at: string | null;
  updated_at: string | null;
}
