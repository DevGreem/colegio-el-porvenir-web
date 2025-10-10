'use client';

import { useMemo, useState } from 'react';
import { GRADE_OPTIONS } from '@/constants/grades';
import { GradeLevel } from '@/types/grade';
import { Student, StudentStatus } from '@/types/student';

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

const generateDominicanId = (index: number) => {
  const sequential = index.toString().padStart(3, '0');
  const middle = (2000000 + index * 12345).toString().slice(0, 7);
  const checkDigit = ((index * 7) % 10).toString();
  return `${sequential}-${middle}-${checkDigit}`;
};

const initialStudents: Student[] = [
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
    enrollment_status: 'En proceso',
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
    enrollment_status: 'Retirado',
    phone: '+57 315 876 5432',
    created_at: '2024-07-30T16:05:00.000Z',
    updated_at: '2024-11-12T18:45:00.000Z',
  },
];

const statusOptions: StudentStatus[] = ['Activo', 'En proceso', 'Retirado'];

const sectionOptions = ['A', 'B', 'C'];
const genderOptions = ['Femenino', 'Masculino', 'Otro'];

const formatDateToString = (date?: string | null) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const calculateAge = (birthdate?: string | null) => {
  if (!birthdate) return '—';
  const birth = new Date(birthdate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const hasHadBirthdayThisYear =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());

  if (!hasHadBirthdayThisYear) {
    age -= 1;
  }

  return `${age} años`;
};

export default function Enrollgements() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [statusFilter, setStatusFilter] = useState<StudentStatus | 'Todos'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      const matchesStatus = statusFilter === 'Todos' || student.enrollment_status === statusFilter;
      const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
      const matchesSearch = fullName.includes(searchQuery.trim().toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [students, statusFilter, searchQuery]);

  const statusTotals = useMemo(() => {
    return statusOptions.reduce(
      (accumulator, status) => ({
        ...accumulator,
        [status]: students.filter((student) => student.enrollment_status === status).length,
      }),
      { Todos: students.length } as Record<'Todos' | StudentStatus, number>
    );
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

    setTimeout(() => {
      setIsSubmitting(false);
    }, 400);
  };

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
          {(['Todos', ...statusOptions] as const).map((status) => (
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
                {status === 'Todos' ? students.length : statusTotals[status]}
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
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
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
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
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
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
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
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                  >
                    <option value="">Selecciona una opción</option>
                    {genderOptions.map((gender) => (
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
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                    required
                  >
                    <option value="">Selecciona una sección</option>
                    {sectionOptions.map((section) => (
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
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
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
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                    required
                  >
                    {statusOptions.map((status) => (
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
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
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
                      setStatusFilter(event.target.value as StudentStatus | 'Todos')
                    }
                    className="px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                  >
                    <option value="Todos">Todos los estados</option>
                    {statusOptions.map((status) => (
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
                    className="px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Estudiante
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Edad
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Grado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Curso
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Fecha matrícula
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Teléfono
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredStudents.map((student) => (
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
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                              student.enrollment_status === 'Activo'
                                ? 'bg-green-100 text-green-700'
                                : student.enrollment_status === 'En proceso'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            {student.enrollment_status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {formatDateToString(student.enrollment_date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {student.phone || '—'}
                        </td>
                      </tr>
                    ))}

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
          </div>
        </div>
      </div>
    </section>
  );
};

