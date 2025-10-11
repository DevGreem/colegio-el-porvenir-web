import { GradeLevel } from './grade';
import { Tutor } from './tutor';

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
    grade_level?: GradeLevel | null;
    section?: string | null;
    enrollment_date?: string | null;
    enrollment_status: StudentStatus;
    phone?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface ApiStudent {
    id: number;
    user_id: number;
    document?: number | string | null;
    first_name?: string | null;
    last_name?: string | null;
    birthdate?: string | null;
    gender?: string | null;
    grade_level?: GradeLevel | null;
    section?: string | null;
    enrollment_date?: string | null;
    enrollment_status?: StudentStatus | null;
    phone?: string | null;
    created_at?: string;
    updated_at?: string;
    tutors?: Tutor[];
}


