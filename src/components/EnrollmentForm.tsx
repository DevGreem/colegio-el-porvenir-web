'use client';

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GENDER_OPTIONS } from '@/constants/enrollment';
import { GRADE_OPTIONS } from '@/constants/grades';
import type { Course } from '@/types/course';
import type { GradeLevel } from '@/types/grade';
import type { Student } from '@/types/student';
import PHPApi from '@/utils/PHPApi';

interface EnrollmentFormProps {
  onStudentCreated: (student: Student) => void;
}

interface FormState {
  document: string;
  first_name: string;
  last_name: string;
  birthdate: string;
  gender: string;
  grade_level: string;
  section: string;
  phone: string;
}

const extractCourses = (response: unknown): Course[] => {
  if (!response) {
    return [];
  }

  if (Array.isArray(response)) {
    return response.filter((entry): entry is Course => Boolean(entry && typeof entry === 'object')) as Course[];
  }

  if (typeof response === 'object' && response !== null) {
    const payload = response as { data?: unknown; courses?: unknown };

    if (Array.isArray(payload.data)) {
      return extractCourses(payload.data);
    }

    if (Array.isArray(payload.courses)) {
      return extractCourses(payload.courses);
    }
  }

  return [];
};

const extractUserEntries = (response: unknown): Array<Record<string, unknown>> => {
  if (!response) {
    return [];
  }

  if (Array.isArray(response)) {
    return response.filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'));
  }

  if (typeof response === 'object' && response !== null) {
    const payload = response as { data?: unknown; users?: unknown };

    if (Array.isArray(payload.data)) {
      return extractUserEntries(payload.data);
    }

    if (Array.isArray(payload.users)) {
      return extractUserEntries(payload.users);
    }
  }

  return [];
};

const getCourseIdFromStudent = (studentPayload: unknown): number | null => {
  if (!studentPayload || typeof studentPayload !== 'object') {
    return null;
  }

  const studentRecord = studentPayload as Record<string, unknown>;

  if (typeof studentRecord.course_id === 'number') {
    return studentRecord.course_id;
  }

  if (typeof studentRecord.course_id === 'string') {
    const parsed = Number.parseInt(studentRecord.course_id, 10);
    return Number.isNaN(parsed) ? null : parsed;
  }

  if (studentRecord.course && typeof studentRecord.course === 'object') {
    const courseRecord = studentRecord.course as Record<string, unknown>;

    if (typeof courseRecord.id === 'number') {
      return courseRecord.id;
    }

    if (typeof courseRecord.id === 'string') {
      const parsed = Number.parseInt(courseRecord.id, 10);
      return Number.isNaN(parsed) ? null : parsed;
    }
  }

  return null;
};

const computeCourseOccupancy = (payload: unknown): Record<number, number> => {
  const counts: Record<number, number> = {};
  const entries = extractUserEntries(payload);

  entries.forEach((entry) => {
    const studentPayload = entry.student;
    const courseId = getCourseIdFromStudent(studentPayload);

    if (courseId !== null) {
      counts[courseId] = (counts[courseId] ?? 0) + 1;
    }
  });

  return counts;
};

const initialFormState: FormState = {
  document: '',
  first_name: '',
  last_name: '',
  birthdate: '',
  gender: '',
  grade_level: '',
  section: '',
  phone: '',
};

const normalizeString = (value: string) => value.trim();

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'estudiante';

const generateTemporaryPassword = () =>
  `Temp-${Math.random().toString(36).slice(-6)}${Math.floor(Date.now() % 1000)}`;

export default function EnrollmentForm({ onStudentCreated }: EnrollmentFormProps) {
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [courseOccupancy, setCourseOccupancy] = useState<Record<number, number>>({});
  const [autoAssignedCourse, setAutoAssignedCourse] = useState<Course | null>(null);
  const [assigningCourse, setAssigningCourse] = useState(false);
  const [courseAssignmentError, setCourseAssignmentError] = useState<string | null>(null);
  const latestGradeRef = useRef<GradeLevel | null>(null);

  const enrollmentDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  const fetchCourses = useCallback(async (): Promise<Course[]> => {
    setLoadingCourses(true);

    try {
      const response = await PHPApi.get('courses');
      const courseList = extractCourses(response);
      setCourses(courseList);
      return courseList;
    } catch (fetchError) {
      console.error('Error cargando cursos:', fetchError);
      setCourseAssignmentError('No se pudo cargar la lista de aulas disponibles.');
      return [];
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  const fetchCourseOccupancy = useCallback(async (): Promise<Record<number, number>> => {
    try {
      const response = await PHPApi.get('users', { user_type: 'Student' });
      const counts = computeCourseOccupancy(response);
      setCourseOccupancy(counts);
      return counts;
    } catch (fetchError) {
      console.error('Error consultando estudiantes por aula:', fetchError);
      setCourseAssignmentError('No se pudo consultar la disponibilidad de aulas.');
      return {};
    }
  }, []);

  const assignCourseForGrade = useCallback(
    async (grade: GradeLevel) => {
      setCourseAssignmentError(null);
      setAssigningCourse(true);

      try {
        let availableCourses = courses;

        if (availableCourses.length === 0) {
          availableCourses = await fetchCourses();
        }

        if (latestGradeRef.current !== grade) {
          return;
        }

        const gradeCourses = availableCourses.filter((course) => course.grade_level === grade);

        if (gradeCourses.length === 0) {
          setAutoAssignedCourse(null);
          setFormState((prev) => ({
            ...prev,
            section: '',
          }));
          setCourseAssignmentError('No hay aulas disponibles para el grado seleccionado.');
          return;
        }

        let occupancyMap = courseOccupancy;

        if (Object.keys(occupancyMap).length === 0) {
          occupancyMap = await fetchCourseOccupancy();
        }

        if (latestGradeRef.current !== grade) {
          return;
        }

        const selectedCourse = gradeCourses.reduce((best, candidate) => {
          const bestCount = occupancyMap[best.id] ?? 0;
          const candidateCount = occupancyMap[candidate.id] ?? 0;

          if (candidateCount < bestCount) {
            return candidate;
          }

          if (candidateCount === bestCount) {
            return candidate.section.localeCompare(best.section) < 0 ? candidate : best;
          }

          return best;
        }, gradeCourses[0]);

        if (latestGradeRef.current !== grade) {
          return;
        }

        setAutoAssignedCourse(selectedCourse);
        setFormState((prev) => ({
          ...prev,
          section: selectedCourse.section,
        }));
      } catch (assignmentError) {
        console.error('Error asignando curso automáticamente:', assignmentError);

        if (latestGradeRef.current === grade) {
          setAutoAssignedCourse(null);
          setFormState((prev) => ({
            ...prev,
            section: '',
          }));
          setCourseAssignmentError('No fue posible asignar un aula automáticamente. Intenta nuevamente.');
        }
      } finally {
        setAssigningCourse(false);
      }
    },
    [courses, courseOccupancy, fetchCourses, fetchCourseOccupancy]
  );

  useEffect(() => {
    void fetchCourses();
  }, [fetchCourses]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;

    setError(null);
    setSuccess(null);

    if (name === 'grade_level') {
      setFormState((prev) => ({
        ...prev,
        grade_level: value,
      }));

      if (!value) {
        latestGradeRef.current = null;
        setAutoAssignedCourse(null);
        setCourseAssignmentError(null);
        setAssigningCourse(false);
        setFormState((prev) => ({
          ...prev,
          section: '',
        }));
        return;
      }

      const gradeNumber = Number(value);

      if (Number.isNaN(gradeNumber) || gradeNumber < 1 || gradeNumber > 12) {
        latestGradeRef.current = null;
        setAutoAssignedCourse(null);
        setCourseAssignmentError('Selecciona un grado válido para asignar un aula.');
        setAssigningCourse(false);
        setFormState((prev) => ({
          ...prev,
          section: '',
        }));
        return;
      }

      latestGradeRef.current = gradeNumber as GradeLevel;
      void assignCourseForGrade(gradeNumber as GradeLevel);
      return;
    }

    setFormState((prev) => ({
      ...prev,
      [name]: name === 'document' ? value.replace(/\D/g, '') : value,
    }));
  };

  const assignmentStatus = useMemo(() => {
    if (assigningCourse) {
      return {
        message: 'Buscando aulas disponibles...',
        className: 'border-blue-200 bg-blue-50 text-blue-700 font-medium',
      };
    }

    if (courseAssignmentError) {
      return {
        message: courseAssignmentError,
        className: 'border-red-200 bg-red-50 text-red-600 font-semibold',
      };
    }

    if (autoAssignedCourse) {
      return {
        message: `Se asignó la sección ${autoAssignedCourse.section} (Aula ${autoAssignedCourse.id}) para el grado ${autoAssignedCourse.grade_level}.`,
        className: 'border-green-200 bg-green-50 text-green-700 font-medium',
      };
    }

    if (formState.grade_level) {
      return {
        message: 'No se encontraron aulas disponibles para el grado seleccionado.',
        className: 'border-yellow-200 bg-yellow-50 text-yellow-700 font-semibold',
      };
    }

    return {
      message: 'Selecciona un grado para asignar un curso disponible.',
      className: 'border-gray-200 bg-gray-50 text-gray-600',
    };
  }, [assigningCourse, courseAssignmentError, autoAssignedCourse, formState.grade_level]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    const trimmedFirstName = normalizeString(formState.first_name);
    const trimmedLastName = normalizeString(formState.last_name);

    const normalizedDocument = formState.document.replace(/\D/g, '');

    if (!normalizedDocument) {
      setError('Ingresa el documento (cédula) del estudiante usando solo números.');
      setIsSubmitting(false);
      return;
    }

    const documentNumber = Number(normalizedDocument);

    if (!Number.isSafeInteger(documentNumber) || documentNumber <= 0 || documentNumber > 2147483647) {
      setError('El documento debe ser un número entero positivo de hasta 10 dígitos.');
      setIsSubmitting(false);
      return;
    }

    if (!trimmedFirstName || !trimmedLastName || !formState.grade_level) {
      setError('Completa los campos obligatorios: nombres, apellidos y grado.');
      setIsSubmitting(false);
      return;
    }

    if (!autoAssignedCourse) {
      setError('No se pudo asignar un aula para el grado seleccionado. Intenta nuevamente.');
      setIsSubmitting(false);
      return;
    }

    const selectedCourse = autoAssignedCourse;

    const gradeValue = Number(formState.grade_level);
    if (Number.isNaN(gradeValue) || gradeValue < 1 || gradeValue > 12) {
      setError('Selecciona un grado válido.');
      setIsSubmitting(false);
      return;
    }

    const fullName = `${trimmedFirstName} ${trimmedLastName}`.trim();
    const emailIdentifier = `${slugify(trimmedFirstName)}.${slugify(trimmedLastName)}.${Date.now()}`;
    const generatedEmail = `${emailIdentifier}@elporvenir.edu`;
    const temporaryPassword = generateTemporaryPassword();

    const payload = {
      document: documentNumber,
      first_name: trimmedFirstName,
      last_name: trimmedLastName,
      birthdate: formState.birthdate || null,
      gender: formState.gender || null,
      grade_level: gradeValue as GradeLevel,
      section: selectedCourse.section,
      course_id: selectedCourse.id,
      enrollment_date: enrollmentDate,
      enrollment_status: 'Activo',
      phone: formState.phone || null,
      user: {
        name: fullName,
        email: generatedEmail,
        password: temporaryPassword,
        user_type: 'Student',
      },
    };

    try {
      const response = await PHPApi.post('student', {}, payload);

      const studentFromApi =
        response?.student ?? response ?? {
          id: undefined,
          document: documentNumber,
          first_name: trimmedFirstName,
          last_name: trimmedLastName,
        };

      const rawGradeFromApi =
        studentFromApi.course?.grade_level ??
        studentFromApi.grade_level ??
        selectedCourse.grade_level ??
        (gradeValue as GradeLevel);
      const normalizedGrade =
        typeof rawGradeFromApi === 'number' && GRADE_OPTIONS.includes(rawGradeFromApi as GradeLevel)
          ? (rawGradeFromApi as GradeLevel)
          : selectedCourse.grade_level;

      const rawSectionFromApi =
        studentFromApi.course?.section ??
        studentFromApi.section ??
        selectedCourse.section ??
        null;
      const normalizedSection =
        typeof rawSectionFromApi === 'string' && rawSectionFromApi.trim()
          ? rawSectionFromApi.trim()
          : selectedCourse.section;

      const normalizedCourseId =
        studentFromApi.course?.id ?? studentFromApi.course_id ?? selectedCourse.id ?? null;

      const computedCourseId = normalizedCourseId ?? selectedCourse.id;

      const course: Course | null =
        studentFromApi.course ?? {
          id: computedCourseId,
          grade_level: normalizedGrade,
          section: normalizedSection,
          created_at: studentFromApi.course?.created_at ?? selectedCourse.created_at ?? null,
          updated_at: studentFromApi.course?.updated_at ?? selectedCourse.updated_at ?? null,
        };

      const createdStudent: Student = {
        id: String(studentFromApi.document ?? documentNumber),
        user_id: studentFromApi.user_id ? String(studentFromApi.user_id) : undefined,
        record_id:
          studentFromApi.id !== undefined
            ? Number(studentFromApi.id)
            : response?.id !== undefined
            ? Number(response.id)
            : undefined,
        document: studentFromApi.document ?? documentNumber,
        first_name: studentFromApi.first_name ?? trimmedFirstName,
        last_name: studentFromApi.last_name ?? trimmedLastName,
        birthdate: studentFromApi.birthdate ?? (formState.birthdate || null),
        gender: studentFromApi.gender ?? (formState.gender || null),
        course_id: normalizedCourseId,
        course,
        grade_level: normalizedGrade,
        section: normalizedSection,
        enrollment_date: studentFromApi.enrollment_date ?? enrollmentDate,
        enrollment_status: studentFromApi.enrollment_status ?? 'Activo',
        phone: studentFromApi.phone ?? (formState.phone || null),
        created_at: studentFromApi.created_at ?? new Date().toISOString(),
        updated_at: studentFromApi.updated_at ?? new Date().toISOString(),
      };

      onStudentCreated(createdStudent);

      setCourseOccupancy((previous) => ({
        ...previous,
        [computedCourseId]: (previous[computedCourseId] ?? 0) + 1,
      }));

      latestGradeRef.current = null;
      setAutoAssignedCourse(null);
      setCourseAssignmentError(null);

      setFormState(initialFormState);
      setSuccess(
        `Estudiante registrado correctamente. Aula asignada: Grado ${normalizedGrade} · Sección ${normalizedSection} (Aula ${computedCourseId}).`
      );
    } catch (submissionError) {
      console.error('Error registrando estudiante:', submissionError);

      const axiosLikeError = submissionError as {
        response?: {
          data?: { message?: string; errors?: Record<string, string[] | string> };
        };
        message?: string;
      };

      const serverMessage =
        axiosLikeError?.response?.data?.message ??
        (axiosLikeError?.response?.data?.errors
          ? Object.values(axiosLikeError.response.data.errors)[0]?.toString()
          : undefined);

      setError(serverMessage || 'No fue posible registrar al estudiante. Intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="document">
          Documento (cédula)
        </label>
        <input
          id="document"
          name="document"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={10}
          value={formState.document}
          onChange={handleChange}
          className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
          placeholder="Ingresa solo números"
          required
        />
        <p className="mt-1 text-xs text-gray-500">
          Ingresa hasta 10 dígitos sin guiones. El valor se enviará como número entero.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="first_name">
            Nombres
          </label>
          <input
            id="first_name"
            name="first_name"
            type="text"
            value={formState.first_name}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
            placeholder="Ej. Ana María"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="last_name">
            Apellidos
          </label>
          <input
            id="last_name"
            name="last_name"
            type="text"
            value={formState.last_name}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
            placeholder="Ej. Torres López"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="birthdate">
            Fecha de nacimiento
          </label>
          <input
            id="birthdate"
            name="birthdate"
            type="date"
            value={formState.birthdate}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="gender">
            Género
          </label>
          <select
            id="gender"
            name="gender"
            value={formState.gender}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
          >
            <option value="">Selecciona una opción</option>
            {GENDER_OPTIONS.map((gender) => (
              <option key={gender} value={gender}>
                {gender}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="grade_level">
          Grado al que aplica
        </label>
        <select
          id="grade_level"
          name="grade_level"
          value={formState.grade_level}
          onChange={handleChange}
          className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
          required
        >
          <option value="">Selecciona un grado</option>
          {GRADE_OPTIONS.map((grade) => (
            <option key={grade} value={grade}>
              {`Grado ${grade}`}
            </option>
          ))}
        </select>
        {loadingCourses && (
          <p className="mt-1 text-xs text-blue-600">Cargando aulas disponibles…</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Curso asignado automáticamente
          </label>
          <div className={`rounded-lg border px-4 py-3 text-sm ${assignmentStatus.className}`}>
            {assignmentStatus.message}
          </div>
          <p className="mt-1 text-xs text-gray-500">
            El sistema asigna el aula con menor cantidad de estudiantes disponible para el grado seleccionado.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="phone">
            Teléfono de contacto
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formState.phone}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
            placeholder="Ej. +57 300 123 4567"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="enrollment_date">
          Fecha de matrícula
        </label>
        <input
          id="enrollment_date"
          type="date"
          value={enrollmentDate}
          readOnly
          disabled
          className="w-full px-4 py-3 rounded-lg border border-gray-200 text-gray-500 bg-gray-100"
        />
        <p className="mt-1 text-xs text-gray-500">La fecha se asigna automáticamente al guardar.</p>
      </div>

      <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-800">
        El estado de la matrícula se crea automáticamente como <span className="font-semibold">Activo</span>.
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      {success && (
        <p className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-4 py-2">
          {success}
        </p>
      )}

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-70 disabled:cursor-not-allowed"
        disabled={isSubmitting || assigningCourse}
      >
        {isSubmitting ? 'Guardando...' : assigningCourse ? 'Asignando aula...' : 'Registrar estudiante'}
      </button>
    </form>
  );
}
