'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { STATUS_FILTER_OPTIONS } from '@/constants/enrollment';
import { EnrollmentStatusFilter } from '@/types/enrollment';
import { Student } from '@/types/student';
import { User } from '@/types/user';
import { calculateAge } from '@/utils/calculateAge';
import { formatDateToString } from '@/utils/formatDateToString';
import PHPApi from '@/utils/PHPApi';
import TableLoading from '@/components/TableLoading';
import { useAuth } from '@/context/AuthContext';
import EnrollmentForm from '@/components/EnrollmentForm';

type StatusCategory = 'Activo' | 'En proceso' | 'Retirado';

const mapStatusToCategory = (status?: string | null): StatusCategory => {
  switch (status) {
    case 'Activo':
      return 'Activo';
    case 'Egresado':
    case 'En proceso':
      return 'En proceso';
    case 'Suspendido':
    case 'Retirado':
    default:
      return 'Retirado';
  }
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

  return {
    id: String(apiStudent.document ?? apiStudent.id ?? entry.id),
    user_id: apiStudent.user_id ? String(apiStudent.user_id) : String(entry.id),
    first_name: normalizedFirstName,
    last_name: normalizedLastName,
    birthdate: apiStudent.birthdate ?? null,
    gender: apiStudent.gender ?? null,
    grade_level: apiStudent.grade_level ?? null,
    section: apiStudent.section ?? null,
    enrollment_date: apiStudent.enrollment_date ?? null,
    enrollment_status: apiStudent.enrollment_status ?? 'Activo',
    phone: apiStudent.phone ?? null,
    created_at: apiStudent.created_at ?? entry.created_at,
    updated_at: apiStudent.updated_at ?? entry.updated_at,
  };
};

export default function Enrollgements() {
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [students, setStudents] = useState<Student[]>([]);
  const [statusFilter, setStatusFilter] = useState<EnrollmentStatusFilter>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const tableColumns = [
    'ID',
    'Estudiante',
    'Edad',
    'Grado',
    'Curso',
    'Estado',
    'Fecha matrícula',
    'Teléfono',
  ];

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
        'En proceso': 0,
        Retirado: 0,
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

  const handleStudentCreated = (createdStudent: Student) => {
    setStudents((previous) => {
      const withoutDuplicate = previous.filter((student) => student.id !== createdStudent.id);
      return [createdStudent, ...withoutDuplicate];
    });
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
          {STATUS_FILTER_OPTIONS.map((statusOption) => (
            <div
              key={statusOption}
              className={`rounded-xl p-6 shadow-lg transition-all duration-300 ${
                statusFilter === statusOption
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:-translate-y-1 hover:shadow-xl'
              }`}
            >
              <p className="text-sm uppercase tracking-wide opacity-80">
                {statusOption === 'Todos' ? 'Total estudiantes' : statusOption}
              </p>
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
                Ver {statusOption === 'Todos' ? 'todos' : `solo ${statusOption.toLowerCase()}`}
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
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
            ) : isAuthenticated ? (
              <EnrollmentForm onStudentCreated={handleStudentCreated} />
            ) : (
              <div className="space-y-5 text-center">
                <div className="space-y-2">
                  <p className="text-lg font-semibold text-gray-800">Acceso restringido</p>
                  <p className="text-gray-600">
                    Solo el personal autorizado puede registrar nuevas matrículas. Inicia sesión para continuar.
                  </p>
                </div>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Ir a iniciar sesión
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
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
                        const statusLabel = student.enrollment_status ?? '—';

                        const statusClass =
                          statusCategory === 'Activo'
                            ? 'bg-green-100 text-green-700'
                            : statusCategory === 'En proceso'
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
                              {student.grade_level ? `Grado ${student.grade_level}` : '—'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {student.section || '—'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusClass}`}>
                                {statusLabel}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {formatDateToString(student.enrollment_date)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                              {student.phone || '—'}
                            </td>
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

