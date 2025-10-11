import { EnrollmentGender, EnrollmentSection, EnrollmentStatusFilter } from '@/types/enrollment';
import { Student, StudentStatus } from '@/types/student';

export const STATUS_OPTIONS = ['Activo', 'Egresado', 'Suspendido'] as const satisfies readonly StudentStatus[];

export const SECTION_OPTIONS: EnrollmentSection[] = ['A', 'B', 'C'];

export const GENDER_OPTIONS: EnrollmentGender[] = ['Femenino', 'Masculino', 'Otro'];

export const STATUS_FILTER_OPTIONS = ['Todos', 'Activo', 'En proceso', 'Retirado'] as const satisfies readonly EnrollmentStatusFilter[];

export const INITIAL_STUDENTS = [
    {
        id: '001-2345678-9',
        first_name: 'María Fernanda',
        last_name: 'Gómez',
        birthdate: '2015-04-12',
        gender: 'Femenino',
        grade_level: 4,
        section: 'A',
        enrollment_date: '2024-09-01',
        enrollment_status: 'Activo',
        phone: '+57 310 456 7890',
        created_at: '2024-08-01T08:30:00.000Z',
        updated_at: '2024-12-10T10:15:00.000Z',
    },
    {
        id: '002-3456789-1',
        first_name: 'Juan Sebastián',
        last_name: 'Pérez',
        birthdate: '2012-09-21',
        gender: 'Masculino',
        grade_level: 7,
        section: 'B',
        enrollment_date: '2025-01-15',
    enrollment_status: 'Egresado',
        phone: '+57 311 234 5678',
        created_at: '2024-12-20T09:45:00.000Z',
        updated_at: '2025-01-05T11:20:00.000Z',
    },
    {
        id: '003-4567890-2',
        first_name: 'Valentina',
        last_name: 'Rojas',
        birthdate: '2019-02-03',
        gender: 'Femenino',
        grade_level: 1,
        section: 'A',
        enrollment_date: '2025-02-10',
        enrollment_status: 'Activo',
        phone: '+57 300 987 6543',
        created_at: '2025-01-18T14:10:00.000Z',
        updated_at: '2025-02-02T09:00:00.000Z',
    },
    {
        id: '004-5678901-3',
        first_name: 'Diego Andrés',
        last_name: 'Martínez',
        birthdate: '2009-11-08',
        gender: 'Masculino',
        grade_level: 10,
        section: 'C',
        enrollment_date: '2024-08-25',
    enrollment_status: 'Suspendido',
        phone: '+57 315 876 5432',
        created_at: '2024-07-30T16:05:00.000Z',
        updated_at: '2024-11-12T18:45:00.000Z',
    },
] satisfies Student[];
