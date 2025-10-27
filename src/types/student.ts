import type { Course } from './course';
import type { StudentCourseView } from './studentCourseView';
import type { Tutor } from './tutor';

export type StudentStatus = 'Activo' | 'Egresado' | 'Suspendido';

export interface Student {
    id: string;
    user_id?: string;
    record_id?: number;
    document?: number | string | null;
    first_name: string;
    last_name: string;
    birthdate?: string | null;
    gender?: string | null;
    course_id?: Course['id'] | null;
    course?: Course | null;
    grade_level?: Course['grade_level'] | null;
    section?: Course['section'] | null;
    enrollment_date?: string | null;
    enrollment_status: StudentStatus;
    phone?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface ApiStudent extends StudentCourseView {
    id: number;
    user_id: number | null;
    course?: Course | null;
    tutors?: Tutor[];
}


