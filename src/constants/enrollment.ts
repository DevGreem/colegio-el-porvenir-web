import { EnrollmentGender, EnrollmentSection, EnrollmentStatusFilter } from '@/types/enrollment';
import { StudentStatus } from '@/types/student';

export const STATUS_OPTIONS = ['Activo', 'Egresado', 'Suspendido'] as const satisfies readonly StudentStatus[];

export const SECTION_OPTIONS: EnrollmentSection[] = ['A', 'B', 'C'];

export const GENDER_OPTIONS: EnrollmentGender[] = ['Femenino', 'Masculino', 'Otro'];

export const STATUS_FILTER_OPTIONS = ['Todos', 'Activo', 'Egresado', 'Suspendido'] as const satisfies readonly EnrollmentStatusFilter[];
