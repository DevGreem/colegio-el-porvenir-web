'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { STATUS_FILTER_OPTIONS, STATUS_OPTIONS } from '@/constants/enrollment';
import { GRADE_OPTIONS } from '@/constants/grades';
import { EnrollmentStatusFilter } from '@/types/enrollment';
import type { Course } from '@/types/course';
import type { GradeLevel } from '@/types/grade';
import type { Student, StudentStatus } from '@/types/student';
import { User } from '@/types/user';
import { calculateAge } from '@/utils/calculateAge';
import { formatDateToString } from '@/utils/formatDateToString';
import PHPApi from '@/utils/PHPApi';
import TableLoading from '@/components/TableLoading';
import { useAuth } from '@/context/AuthContext';
import EnrollmentForm from '@/components/EnrollmentForm';

type StatusCategory = StudentStatus;

const normalizeEnrollmentStatus = (status?: string | null): StudentStatus => {
  const normalized = typeof status === 'string' ? status.trim() : null;

  switch (normalized) {
    case 'Activo':
      return 'Activo';
    case 'Egresado':
    case 'En espera':
    case 'En proceso':
      return 'Egresado';
    case 'Suspendido':
    case 'Retirado':
      return 'Suspendido';
    default:
      return 'Activo';
  }
};

const mapStatusToCategory = (status?: string | null): StatusCategory => normalizeEnrollmentStatus(status);

const STATUS_CARD_COPY: Record<EnrollmentStatusFilter, { label: string; button: string }> = {
  Todos: {
    label: 'Total de estudiantes',
    button: 'Ver todos',
  },
  Activo: {
    label: 'Estudiantes activos',
    button: 'Ver solo activos',
  },
  Egresado: {
    label: 'Estudiantes egresados',
    button: 'Ver solo egresados',
  },
  Suspendido: {
    label: 'Estudiantes suspendidos',
    button: 'Ver solo suspendidos',
  },
};

const extractUsers = (response: unknown): User[] => {
  if (!response) {
    return [];
  }

  if (Array.isArray(response)) {
    return response as User[];
  }

  const payload = response as { data?: unknown };
  if (Array.isArray(payload.data)) {
    return payload.data as User[];
  }

  return [];
};

const extractCourses = (response: unknown): Course[] => {
  if (!response) {
    return [];
  }

  if (Array.isArray(response)) {
    return response as Course[];
  }

  if (typeof response === 'object' && response !== null) {
    const payload = response as { data?: unknown; courses?: unknown };

    if (Array.isArray(payload.data)) {
      return payload.data as Course[];
    }

    if (Array.isArray(payload.courses)) {
      return payload.courses as Course[];
    }
  }

  return [];
};

const normalizeApiStudent = (entry: User): Student | null => {
  if (!entry || entry.user_type !== 'Student') {
    return null;
  }

  const apiStudent = entry.student;
  if (!apiStudent) {
    return null;
  }

  const nameParts = (entry.name ?? '').trim().split(/\s+/).filter(Boolean);
  const [fallbackFirstName, ...fallbackRest] = nameParts;
  const fallbackLastName = fallbackRest.join(' ');

  const normalizedFirstName = (apiStudent.first_name ?? fallbackFirstName ?? '').trim() || 'Estudiante';
  const normalizedLastName = (apiStudent.last_name ?? fallbackLastName ?? '').trim() || '—';

  const recordId = typeof apiStudent.id === 'number' ? apiStudent.id : apiStudent.student_id;
  const identifier = apiStudent.document ?? recordId ?? entry.id;
  const userIdentifier = apiStudent.user_id ?? entry.id;

  const apiCourse = apiStudent.course ?? null;
  const rawGradeLevel = apiCourse?.grade_level ?? apiStudent.grade_level ?? null;
  const normalizedGradeLevel =
    typeof rawGradeLevel === 'number' && GRADE_OPTIONS.includes(rawGradeLevel as GradeLevel)
      ? (rawGradeLevel as GradeLevel)
      : null;
  const rawSection = apiCourse?.section ?? apiStudent.section ?? null;
  const normalizedSection =
    typeof rawSection === 'string' ? rawSection.trim() || null : null;
  const normalizedCourseId = apiCourse?.id ?? apiStudent.course_id ?? null;

  const course: Course | null =
    apiCourse ??
    (normalizedCourseId !== null &&
    normalizedGradeLevel !== null &&
    normalizedSection
      ? {
          id: normalizedCourseId,
          grade_level: normalizedGradeLevel,
          section: normalizedSection,
          created_at: null,
          updated_at: null,
        }
      : null);

  return {
    id: String(identifier),
    user_id: userIdentifier !== null ? String(userIdentifier) : undefined,
    record_id: recordId,
    document: apiStudent.document ?? null,
    first_name: normalizedFirstName,
    last_name: normalizedLastName,
    birthdate: apiStudent.birthdate ?? null,
    gender: apiStudent.gender ?? null,
    course_id: normalizedCourseId,
    course,
    grade_level: normalizedGradeLevel,
    section: normalizedSection,
    enrollment_date: apiStudent.enrollment_date ?? null,
  enrollment_status: normalizeEnrollmentStatus(apiStudent.enrollment_status),
    phone: apiStudent.phone ?? null,
    created_at: apiStudent.created_at ?? entry.created_at,
    updated_at: apiStudent.updated_at ?? entry.updated_at,
  };
};

export default function Enrollgements() {
  const { user, loading: authLoading } = useAuth();

  const [students, setStudents] = useState<Student[]>([]);
  const [statusFilter, setStatusFilter] = useState<EnrollmentStatusFilter>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [updatingStudentId, setUpdatingStudentId] = useState<string | null>(null);
  const [deletingStudentId, setDeletingStudentId] = useState<string | null>(null);
  const [inlineFeedback, setInlineFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const canManageEnrollments = useMemo(
    () => user?.role === 'SuperAdmin' || user?.role === 'Admin',
    [user?.role]
  );

  const showRegisterCard = authLoading || canManageEnrollments;

  useEffect(() => {
    if (!inlineFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setInlineFeedback(null);
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [inlineFeedback]);

  const tableColumns = useMemo(
    () => [
      'ID',
      'Estudiante',
      'Edad',
  'Grado',
  'Curso',
  'Número de aula',
  'Estado',
      'Fecha matrícula',
      'Teléfono',
      ...(canManageEnrollments ? ['Acciones'] : []),
    ],
    [canManageEnrollments]
  );

  const filteredStudents = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return students
      .filter((student) => {
        const matchesStatus =
          statusFilter === 'Todos' || mapStatusToCategory(student.enrollment_status) === statusFilter;

        if (!matchesStatus) {
          return false;
        }

        if (!normalizedSearch) {
          return true;
        }

        const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
        const document = String(student.id ?? '').toLowerCase();
        return fullName.includes(normalizedSearch) || document.includes(normalizedSearch);
      })
      .sort((studentA, studentB) => {
        const dateA = studentA.enrollment_date ?? '';
        const dateB = studentB.enrollment_date ?? '';
        return dateB.localeCompare(dateA);
      });
  }, [students, statusFilter, searchQuery]);

  const statusTotals = useMemo(() => {
    return students.reduce<Record<'Todos' | StatusCategory, number>>(
      (totals, student) => {
        const category = mapStatusToCategory(student.enrollment_status);
        totals.Todos += 1;
        totals[category] += 1;
        return totals;
      },
      {
        Todos: 0,
        Activo: 0,
  Egresado: 0,
  Suspendido: 0,
      }
    );
  }, [students]);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await PHPApi.get('users', { user_type: 'Student' });
      const users = extractUsers(response);

      const normalizedStudents = users
        .map((entry) => normalizeApiStudent(entry))
        .filter((student): student is Student => Boolean(student));

      setStudents(normalizedStudents);
    } catch (error) {
      console.error('Error cargando estudiantes:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStudents();
  }, [fetchStudents]);

  const fetchCourses = useCallback(async () => {
    setLoadingCourses(true);

    try {
      const response = await PHPApi.get('courses');
      const courseList = extractCourses(response);
      setCourses(courseList);
    } catch (error) {
      console.error('Error cargando cursos:', error);
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    void fetchCourses();
  }, [fetchCourses]);

  const handleStudentCreated = (createdStudent: Student) => {
    setStudents((previous) => {
      const withoutDuplicate = previous.filter(
        (student) =>
          student.id !== createdStudent.id &&
          (student.record_id === undefined || student.record_id !== createdStudent.record_id)
      );
      return [createdStudent, ...withoutDuplicate];
    });
  };

  type EditableField = 'course_id' | 'enrollment_status';

  const handleInlineUpdate = async (studentId: string, field: EditableField, rawValue: string) => {
    if (!canManageEnrollments || !studentId) {
      return;
    }

    const currentStudent = students.find((entry) => entry.id === studentId);
    if (!currentStudent) {
      return;
    }

    if (currentStudent.record_id === undefined || currentStudent.record_id === null) {
      setInlineFeedback({
        type: 'error',
        message: 'No se pudo identificar al estudiante para actualizar. Intenta recargar la página.',
      });
      return;
    }

    const targetId = currentStudent.record_id;

    const matchesStudent = (student: Student) =>
      student.id === currentStudent.id ||
      (student.record_id !== undefined && student.record_id === currentStudent.record_id);

    const updates: Partial<Student> = {};
    const payload: Record<string, unknown> = {};

    if (field === 'course_id') {
      const normalizedInput = rawValue.trim();
      let normalizedId: number | null = null;

      if (normalizedInput) {
        const parsed = Number.parseInt(normalizedInput, 10);
        if (Number.isNaN(parsed) || parsed <= 0) {
          setInlineFeedback({ type: 'error', message: 'Selecciona un aula válida.' });
          return;
        }
        normalizedId = parsed;
      }

      const currentCourseId = currentStudent.course_id ?? null;
      if (currentCourseId === normalizedId) {
        return;
      }

      const selectedCourse = normalizedId !== null
        ? courses.find((course) => course.id === normalizedId) ?? null
        : null;

      updates.course_id = normalizedId;
      updates.course = selectedCourse;
      updates.grade_level = selectedCourse?.grade_level ?? null;
      updates.section = selectedCourse?.section ?? null;

      payload.course_id = normalizedId;
    }

    if (field === 'enrollment_status') {
      if (!rawValue) {
        setInlineFeedback({ type: 'error', message: 'Selecciona un estado válido.' });
        return;
      }

      const normalizedStatus = rawValue as StudentStatus;
      if (!STATUS_OPTIONS.includes(normalizedStatus)) {
        setInlineFeedback({ type: 'error', message: 'Selecciona un estado válido.' });
        return;
      }

      if (currentStudent.enrollment_status === normalizedStatus) {
        return;
      }

      updates.enrollment_status = normalizedStatus;
      payload.enrollment_status = normalizedStatus;
    }

    if (Object.keys(payload).length === 0) {
      return;
    }

    setUpdatingStudentId(studentId);
    setInlineFeedback(null);

    try {
      await PHPApi.patch(`student/${targetId}`, {}, payload);

      setStudents((previous) =>
        previous.map((student) => {
          if (!matchesStudent(student)) {
            return student;
          }

          const merged: Student = { ...student, ...updates };

          if (field === 'course_id') {
            const mergedCourseId = merged.course_id ?? null;
            const effectiveCourse =
              merged.course ??
              (mergedCourseId !== null ? courses.find((course) => course.id === mergedCourseId) ?? null : null);
            merged.course = effectiveCourse;
            merged.grade_level = effectiveCourse?.grade_level ?? null;
            merged.section = effectiveCourse?.section ?? null;
          }

          return merged;
        })
      );

      setInlineFeedback({ type: 'success', message: 'Datos del estudiante actualizados correctamente.' });
    } catch (error) {
      console.error('Error actualizando estudiante:', error);
      setInlineFeedback({ type: 'error', message: 'No se pudo actualizar la información. Intenta nuevamente.' });
    } finally {
      setUpdatingStudentId(null);
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!canManageEnrollments) {
      return;
    }

    const currentStudent = students.find((entry) => entry.id === studentId);
    if (!currentStudent) {
      return;
    }

    if (currentStudent.record_id === undefined || currentStudent.record_id === null) {
      setInlineFeedback({
        type: 'error',
        message: 'No se encontró el identificador interno del estudiante para eliminarlo.',
      });
      return;
    }

    const targetId = currentStudent.record_id;

    setDeletingStudentId(studentId);
    setInlineFeedback(null);

    try {
      await PHPApi.delete(`student/${targetId}`);

      setStudents((previous) =>
        previous.filter(
          (student) =>
            student.id !== currentStudent.id &&
            (student.record_id === undefined || student.record_id !== currentStudent.record_id)
        )
      );

      setInlineFeedback({ type: 'success', message: 'Estudiante eliminado correctamente.' });
    } catch (error) {
      console.error('Error eliminando estudiante:', error);
      setInlineFeedback({ type: 'error', message: 'No fue posible eliminar al estudiante. Intenta nuevamente.' });
    } finally {
      setDeletingStudentId(null);
    }
  };

  return (
    <section id="matriculas" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">Gestión de Matrículas</h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto mb-6" />
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Consulta los estudiantes inscritos y registra nuevas solicitudes de ingreso al Colegio El Porvenir.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {STATUS_FILTER_OPTIONS.map((statusOption) => {
            const cardCopy = STATUS_CARD_COPY[statusOption];

            return (
              <div
                key={statusOption}
                className={`rounded-xl p-6 shadow-lg transition-all duration-300 ${
                  statusFilter === statusOption
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:-translate-y-1 hover:shadow-xl'
                }`}
              >
                <p className="text-sm uppercase tracking-wide opacity-80">{cardCopy.label}</p>
                <p className="text-3xl font-bold mt-2">
                  {statusOption === 'Todos'
                    ? statusTotals.Todos
                    : statusTotals[statusOption as StatusCategory]}
                </p>
                <button
                  type="button"
                  onClick={() => setStatusFilter(statusOption)}
                  className={`mt-4 text-sm font-semibold underline transition-colors ${
                    statusFilter === statusOption ? 'text-white' : 'text-blue-600'
                  }`}
                >
                  {cardCopy.button}
                </button>
              </div>
            );
          })}
        </div>

        <div
          className={`grid grid-cols-1 gap-12 ${showRegisterCard ? 'lg:grid-cols-3' : 'lg:grid-cols-1'}`}
        >
          {showRegisterCard && (
            <div className="bg-white rounded-2xl shadow-lg p-8 lg:sticky lg:top-24 h-max">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Registrar nueva matrícula</h3>
              <p className="text-gray-600 mb-6">
                Completa los datos del estudiante para generar una nueva solicitud de ingreso.
              </p>

              {authLoading ? (
                <div className="flex flex-col items-center justify-center gap-4 py-16 text-gray-500">
                  <span className="text-lg font-medium">Verificando permisos…</span>
                  <span className="text-sm">Por favor espera un momento.</span>
                </div>
              ) : canManageEnrollments ? (
                <EnrollmentForm onStudentCreated={handleStudentCreated} />
              ) : null}
            </div>
          )}

          <div className={showRegisterCard ? 'lg:col-span-2' : ''}>
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Estudiantes registrados</h3>
                  <p className="text-gray-500">
                    {filteredStudents.length} estudiante(s) coinciden con los filtros aplicados.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value as EnrollmentStatusFilter)}
                    className="px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                  >
                    {STATUS_FILTER_OPTIONS.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Buscar por nombre o documento"
                    className="px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                  />
                </div>
              </div>
              {inlineFeedback && (
                <div
                  className={`mt-4 rounded-lg border px-4 py-3 text-sm font-medium ${
                    inlineFeedback.type === 'success'
                      ? 'border-green-200 bg-green-50 text-green-700'
                      : 'border-red-200 bg-red-50 text-red-600'
                  }`}
                >
                  {inlineFeedback.message}
                </div>
              )}
            </div>

            {isLoading ? (
              <TableLoading
                columns={tableColumns.length}
                rows={6}
                caption="Cargando estudiantes"
                className="shadow-lg"
              />
            ) : (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        {tableColumns.map((column) => (
                          <th
                            key={column}
                            className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredStudents.map((student) => {
                        const statusCategory = mapStatusToCategory(student.enrollment_status);
                        const statusLabel = student.enrollment_status
                          ? normalizeEnrollmentStatus(student.enrollment_status)
                          : null;
                        const resolvedCourse =
                          student.course ??
                          (student.course_id !== null && student.course_id !== undefined
                            ? courses.find((course) => course.id === student.course_id) ?? null
                            : null);
                        const gradeLabel = resolvedCourse?.grade_level ?? student.grade_level ?? null;
                        const sectionLabel = resolvedCourse?.section ?? student.section ?? null;
                        const courseIdValue = resolvedCourse?.id ?? student.course_id ?? null;
                        const courseSelectValue = courseIdValue !== null ? String(courseIdValue) : '';

                        const statusClass =
                          statusCategory === 'Activo'
                            ? 'bg-green-100 text-green-700'
                            : statusCategory === 'Egresado'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-200 text-gray-700';

                        return (
                          <tr key={student.id} className="hover:bg-blue-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {student.id}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              <div className="font-semibold text-gray-900">
                                {student.first_name} {student.last_name}
                              </div>
                              <div className="text-xs text-gray-500">{student.gender || '—'}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {calculateAge(student.birthdate)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {gradeLabel ? `Grado ${gradeLabel}` : '—'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {sectionLabel ? sectionLabel : '—'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {canManageEnrollments ? (
                                <select
                                  value={courseSelectValue}
                                  onChange={(event) =>
                                    void handleInlineUpdate(student.id, 'course_id', event.target.value)
                                  }
                                  disabled={
                                    updatingStudentId === student.id ||
                                    loadingCourses
                                  }
                                  className="w-full min-w-[150px] rounded-lg border border-gray-200 px-3 py-2 text-sm text-black focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-60"
                                >
                                  <option value="">Sin asignar</option>
                                  {loadingCourses && courses.length === 0 && (
                                    <option value="" disabled>
                                      Cargando aulas…
                                    </option>
                                  )}
                                  {courseIdValue !== null &&
                                    !courses.some((course) => course.id === courseIdValue) && (
                                      <option value={courseSelectValue}>
                                        {`Aula ${courseIdValue}`}
                                      </option>
                                    )}
                                  {courses.map((course) => (
                                    <option key={course.id} value={String(course.id)}>
                                      {`Aula ${course.id} · Grado ${course.grade_level}${
                                        course.section ? ` (${course.section})` : ''
                                      }`}
                                    </option>
                                  ))}
                                </select>
                              ) : courseIdValue !== null ? (
                                courseIdValue
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {canManageEnrollments ? (
                                <select
                                  value={student.enrollment_status ?? ''}
                                  onChange={(event) =>
                                    void handleInlineUpdate(student.id, 'enrollment_status', event.target.value)
                                  }
                                  disabled={updatingStudentId === student.id}
                                  className={`w-full min-w-[140px] rounded-full border px-3 py-2 text-xs font-semibold focus:outline-none ${
                                    statusCategory === 'Activo'
                                      ? 'bg-green-100 text-green-700 border-green-200'
                                      : statusCategory === 'Egresado'
                                      ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                                      : 'bg-gray-200 text-gray-700 border-gray-300'
                                  }`}
                                >
                                  {STATUS_OPTIONS.map((statusOption) => (
                                    <option key={statusOption} value={statusOption}>
                                      {statusOption}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span
                                  className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusClass}`}
                                >
                                  {statusLabel ?? '—'}
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {formatDateToString(student.enrollment_date)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {student.phone || '—'}
                            </td>
                            {canManageEnrollments && (
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteStudent(student.id)}
                                  disabled={deletingStudentId === student.id || updatingStudentId === student.id}
                                  className="inline-flex items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {deletingStudentId === student.id ? 'Eliminando…' : 'Eliminar'}
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}

                      {filteredStudents.length === 0 && (
                        <tr>
                          <td colSpan={tableColumns.length} className="px-6 py-10 text-center text-gray-500">
                            No se encontraron estudiantes con los filtros seleccionados.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

