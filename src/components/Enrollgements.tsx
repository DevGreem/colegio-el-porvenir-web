'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  GENDER_OPTIONS,
  SECTION_OPTIONS,
  STATUS_FILTER_OPTIONS,
  STATUS_OPTIONS,
} from '@/constants/enrollment';
import { GRADE_OPTIONS } from '@/constants/grades';
import { EnrollmentStatusFilter } from '@/types/enrollment';
import { GradeLevel } from '@/types/grade';
import { Student, StudentStatus } from '@/types/student';
import { User } from '@/types/user';
import { calculateAge } from '@/utils/calculateAge';
import { formatDateToString } from '@/utils/formatDateToString';
import { generateDominicanId } from '@/utils/generateDominicanId';
import PHPApi from '@/utils/PHPApi';
import TableLoading from '@/components/TableLoading';
import { useAuth } from '@/context/AuthContext';

interface EnrollmentFormData
  extends Omit<
    Student,
    |
      'id'
      | 'user_id'
      | 'created_at'
      | 'updated_at'
      | 'birthdate'
      | 'gender'
      | 'grade_level'
      | 'section'
      | 'enrollment_date'
      | 'phone'
  > {
  birthdate: string;
  gender: string;
  grade_level: GradeLevel | null;
  section: string;
  enrollment_date: string;
  phone: string;
}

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

  const gradeLevelValue =
    typeof apiStudent.grade_level === 'number' && apiStudent.grade_level >= 1 && apiStudent.grade_level <= 12
      ? (apiStudent.grade_level as GradeLevel)
      : null;

  const normalizedFirstName = (apiStudent.first_name ?? fallbackFirstName ?? '').trim() || 'Estudiante';
  const normalizedLastName = (apiStudent.last_name ?? fallbackLastName ?? '').trim() || '—';

  return {
    id: String(apiStudent.document ?? apiStudent.id ?? entry.id),
    user_id: String(apiStudent.user_id ?? entry.id),
    first_name: normalizedFirstName,
    last_name: normalizedLastName,
    birthdate: apiStudent.birthdate ?? null,
    gender: apiStudent.gender ?? null,
    grade_level: gradeLevelValue,
    section: apiStudent.section ?? null,
    enrollment_date: apiStudent.enrollment_date ?? null,
    enrollment_status: apiStudent.enrollment_status ?? 'Activo',
    phone: apiStudent.phone ?? null,
    created_at: apiStudent.created_at ?? entry.created_at,
    updated_at: apiStudent.updated_at ?? entry.updated_at,
  };
};
type StatusCategory = 'Activo' | 'En proceso' | 'Retirado';

const mapStatusToCategory = (status?: string | null): StatusCategory | 'Todos' => {
  switch (status) {
    case 'Activo':
      return 'Activo';
    case 'Egresado':
    case 'En proceso':
      return 'En proceso';
    case 'Suspendido':
    case 'Retirado':
      return 'Retirado';
    default:
      return 'Todos';
  }
};

export default function Enrollgements() {
  const [students, setStudents] = useState<Student[]>([]);
  const [statusFilter, setStatusFilter] = useState<EnrollmentStatusFilter>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated, loading: authLoading } = useAuth();

  const tableColumns = [
    'ID',
    'Estudiante',
    'Edad',
    'Grado',
    'Curso',
    'Estado',
    'Fecha matrícula',
    'Teléfono',
  ]

  const [formData, setFormData] = useState<EnrollmentFormData>({
    first_name: '',
    last_name: '',
    birthdate: '',
    gender: '',
    grade_level: null,
    section: '',
    enrollment_date: new Date().toISOString().split('T')[0],
    enrollment_status: 'Activo',
    phone: '',
  });

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesStatus =
        statusFilter === 'Todos' ||
        mapStatusToCategory(student.enrollment_status) === statusFilter;
      const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
      const matchesSearch = fullName.includes(searchQuery.trim().toLowerCase());
      return matchesStatus && matchesSearch;
    });

  }, [students, statusFilter, searchQuery]);

  const statusTotals = useMemo(() => {
    const totals: Record<'Todos' | StatusCategory, number> = {
      Todos: students.length,
      Activo: 0,
      'En proceso': 0,
      Retirado: 0,
    };

    students.forEach((student) => {
      const category = mapStatusToCategory(student.enrollment_status);
      if (category !== 'Todos') {
        totals[category] += 1;
      }
    });

    return totals;

  }, [students]);

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {

    const { name, value } = event.target;
    const key = name as keyof EnrollmentFormData;

    setFormData((prev) => {
      if (key === 'enrollment_status') {
        return {
          ...prev,
          enrollment_status: value as StudentStatus,
        };
      }

      if (key === 'grade_level') {
        return {
          ...prev,
          grade_level: value ? (Number(value) as GradeLevel) : null,
        };
      }

      return {
        ...prev,
        [key]: value,
      } as EnrollmentFormData;
    });

  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isAuthenticated) {
      alert('Debes iniciar sesión para registrar estudiantes.');
      return;
    }

    if (
      !formData.first_name ||
      !formData.last_name ||
      formData.grade_level === null ||
      !formData.section
    ) {
      alert('Por favor completa los campos obligatorios: nombre, apellidos, grado y curso.');
      return;
    }

    setIsSubmitting(true);

    const newStudent: Student = {
      id: generateDominicanId(students.length + 1),
      first_name: formData.first_name,
      last_name: formData.last_name,
      birthdate: formData.birthdate || null,
      gender: formData.gender || null,
      grade_level: formData.grade_level,
      section: formData.section || null,
      enrollment_date: formData.enrollment_date || null,
      enrollment_status: formData.enrollment_status,
      phone: formData.phone || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStudents((prev) => [newStudent, ...prev]);

    setFormData({
      first_name: '',
      last_name: '',
      birthdate: '',
      gender: '',
      grade_level: null,
      section: '',
      enrollment_date: new Date().toISOString().split('T')[0],
      enrollment_status: 'Activo',
      phone: '',
    });

    PHPApi.post('student', newStudent);

    setTimeout(() => {
      setIsSubmitting(false);
    }, 400);
  };

  useEffect(() => {
    setIsLoading(true);

    async function fetchStudents() {
      try {
        const response = await PHPApi.get('users', { params: { user_type: 'Student' } });

        if (Array.isArray(response)) {
          const normalizedStudents = (response as User[])
            .map((entry) => normalizeApiStudent(entry))
            .filter((student): student is Student => Boolean(student));

          setStudents(normalizedStudents);
        }
        else {
          console.warn('La respuesta de estudiantes no es un arreglo, se usará una lista vacía.', response);
          setStudents([]);
        }
      }
      catch (error) {
        console.error('Error fetching students:', error);
      }

      setIsLoading(false);
    }

    fetchStudents();
  }, []);

  return (
    <section id="matriculas" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Encabezado */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Gestión de Matrículas
          </h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto mb-6"></div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Consulta los estudiantes inscritos y registra nuevas solicitudes de ingreso al Colegio El Porvenir.
          </p>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {STATUS_FILTER_OPTIONS.map((status) => (
            <div
              key={status}
              className={`rounded-xl p-6 shadow-lg transition-all duration-300 ${
                statusFilter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:-translate-y-1 hover:shadow-xl'
              }`}
            >
              <p className="text-sm uppercase tracking-wide opacity-80">
                {status === 'Todos' ? 'Total estudiantes' : status}
              </p>
              <p className="text-3xl font-bold mt-2">
                {status === 'Todos'
                  ? statusTotals.Todos
                  : statusTotals[status as StatusCategory]}
              </p>
              <button
                onClick={() => setStatusFilter(status)}
                className={`mt-4 text-sm font-semibold underline transition-colors ${
                  statusFilter === status ? 'text-white' : 'text-blue-600'
                }`}
              >
                Ver {status === 'Todos' ? 'todos' : 'solo ' + status.toLowerCase()}
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Formulario */}
          <div className="bg-white rounded-2xl shadow-lg p-8 lg:sticky lg:top-24">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              Registrar nueva matrícula
            </h3>
            <p className="text-gray-600 mb-6">
              Completa los datos del estudiante para generar una nueva solicitud de ingreso.
            </p>

            {authLoading ? (
              <div className="flex flex-col items-center justify-center gap-4 py-16 text-gray-500">
                <span className="text-lg font-medium">Verificando permisos…</span>
                <span className="text-sm">Por favor espera un momento.</span>
              </div>
            ) : isAuthenticated ? (
              <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="first_name">
                    Nombres
                  </label>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    value={formData.first_name}
                    onChange={handleInputChange}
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
                    value={formData.last_name}
                    onChange={handleInputChange}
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
                    value={formData.birthdate}
                    onChange={handleInputChange}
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
                    value={formData.gender}
                    onChange={handleInputChange}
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
                  value={formData.grade_level ?? ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                  required
                >
                  <option value="">Selecciona un grado</option>
                  {GRADE_OPTIONS.map((grade) => (
                    <option key={grade} value={grade}>
                      {`Grado ${grade}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="section">
                    Curso / Sección
                  </label>
                  <select
                    id="section"
                    name="section"
                    value={formData.section}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                    required
                  >
                    <option value="">Selecciona una sección</option>
                    {SECTION_OPTIONS.map((section) => (
                      <option key={section} value={section}>
                        {section}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="enrollment_date">
                    Fecha de matrícula
                  </label>
                  <input
                    id="enrollment_date"
                    name="enrollment_date"
                    type="date"
                    value={formData.enrollment_date}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="enrollment_status">
                    Estado de matrícula
                  </label>
                  <select
                    id="enrollment_status"
                    name="enrollment_status"
                    value={formData.enrollment_status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                    required
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="phone">
                    Teléfono de contacto
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                    placeholder="Ej. +57 300 123 4567"
                  />
                </div>
              </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-70 disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Guardando...' : 'Registrar estudiante'}
                </button>
              </form>
            ) : (
              <div className="space-y-5 text-center">
                <div className="space-y-2">
                  <p className="text-lg font-semibold text-gray-800">
                    Acceso restringido
                  </p>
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

          {/* Tabla de estudiantes */}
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
                    onChange={(event) =>
                  setStatusFilter(event.target.value as EnrollmentStatusFilter)
                    }
                    className="px-4 py-3 rounded-lg border border-gray-200 text-black focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                  >
                    <option value="Todos">Todos los estados</option>
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Buscar por nombre"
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
                              <span
                                className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusClass}`}
                              >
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
                          <td colSpan={8} className="px-6 py-10 text-center text-gray-500">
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
};

