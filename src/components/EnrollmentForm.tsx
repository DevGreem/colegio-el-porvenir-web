'use client';

import { FormEvent, useMemo, useState } from 'react';
import { GENDER_OPTIONS, SECTION_OPTIONS } from '@/constants/enrollment';
import { GRADE_OPTIONS } from '@/constants/grades';
import { GradeLevel } from '@/types/grade';
import { Student } from '@/types/student';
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

  const enrollmentDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormState((prev) => ({
      ...prev,
      [name]: name === 'document' ? value.replace(/\D/g, '') : value,
    }));
  };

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

    if (!trimmedFirstName || !trimmedLastName || !formState.grade_level || !formState.section) {
      setError('Completa los campos obligatorios: nombres, apellidos, grado y curso.');
      setIsSubmitting(false);
      return;
    }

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
      section: formState.section || null,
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
        grade_level: studentFromApi.grade_level ?? (gradeValue as GradeLevel),
        section: studentFromApi.section ?? (formState.section || null),
        enrollment_date: studentFromApi.enrollment_date ?? enrollmentDate,
        enrollment_status: studentFromApi.enrollment_status ?? 'Activo',
        phone: studentFromApi.phone ?? (formState.phone || null),
        created_at: studentFromApi.created_at ?? new Date().toISOString(),
        updated_at: studentFromApi.updated_at ?? new Date().toISOString(),
      };

      onStudentCreated(createdStudent);

      setFormState(initialFormState);
      setSuccess('Estudiante registrado correctamente.');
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="section">
            Curso / Sección
          </label>
          <select
            id="section"
            name="section"
            value={formState.section}
            onChange={handleChange}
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
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Guardando...' : 'Registrar estudiante'}
      </button>
    </form>
  );
}
