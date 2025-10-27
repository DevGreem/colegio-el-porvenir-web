'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import TableLoading from '@/components/TableLoading';
import { useAuth } from '@/context/AuthContext';
import PHPApi from '@/utils/PHPApi';
import type { Course } from '@/types/course';
import type { Schedule, ScheduleDayKey, ScheduleEntry } from '@/types/schedule';

const DAY_CONFIG: Array<{ key: ScheduleDayKey; label: string }> = [
	{ key: 'monday', label: 'Lunes' },
	{ key: 'tuesday', label: 'Martes' },
	{ key: 'wednesday', label: 'Miércoles' },
	{ key: 'thursday', label: 'Jueves' },
	{ key: 'friday', label: 'Viernes' },
];

const ALLOWED_ROLES = new Set(['SuperAdmin', 'Admin', 'Student']);

const normalizeCourse = (raw: unknown): Course | null => {
	if (!raw || typeof raw !== 'object') {
		return null;
	}

	const candidate = raw as Record<string, unknown>;
	const id = Number(candidate.id);
	const gradeLevel = Number(candidate.grade_level);
	const section = typeof candidate.section === 'string' ? candidate.section : '';

	if (!Number.isFinite(id) || !Number.isFinite(gradeLevel)) {
		return null;
	}

	return {
		id,
		grade_level: gradeLevel as Course['grade_level'],
		section,
		created_at: typeof candidate.created_at === 'string' ? candidate.created_at : null,
		updated_at: typeof candidate.updated_at === 'string' ? candidate.updated_at : null,
	};
};

const normalizeScheduleEntries = (entries: unknown): ScheduleEntry[] => {
	if (!Array.isArray(entries)) {
		return [];
	}

	return entries
		.map((item) => {
			if (!item || typeof item !== 'object') {
				return null;
			}

			const record = item as Record<string, unknown>;
			const rawHour = record.hour;
			const rawSubject = record.subject;

			const hour = typeof rawHour === 'string' ? rawHour : rawHour !== undefined ? String(rawHour) : '';
			const subject = typeof rawSubject === 'string' ? rawSubject : rawSubject !== undefined ? String(rawSubject) : '';

			if (!hour || !subject) {
				return null;
			}

			const normalizedEntry: ScheduleEntry = { hour, subject };
			return normalizedEntry;
		})
		.filter((entry): entry is ScheduleEntry => Boolean(entry));
};

const normalizeScheduleList = (response: unknown): Schedule[] => {
	const payloadArray = Array.isArray(response)
		? response
		: typeof response === 'object' && response !== null
		? Array.isArray((response as { data?: unknown }).data)
			? ((response as { data: unknown }).data as unknown[])
			: Array.isArray((response as { schedules?: unknown }).schedules)
			? ((response as { schedules: unknown }).schedules as unknown[])
			: []
		: [];

	return payloadArray
		.map((item) => {
			if (!item || typeof item !== 'object') {
				return null;
			}

			const record = item as Record<string, unknown>;
			const id = Number(record.id);
			const courseId = Number(record.course_id);

			if (!Number.isFinite(id)) {
				return null;
			}

			const normalizedCourse = normalizeCourse(record.course);
			const resolvedCourseId = Number.isFinite(courseId)
				? courseId
				: normalizedCourse?.id ?? null;

			if (resolvedCourseId === null) {
				return null;
			}

			const schedule: Schedule = {
				id,
				course_id: resolvedCourseId,
				course: normalizedCourse,
				monday: normalizeScheduleEntries(record.monday),
				tuesday: normalizeScheduleEntries(record.tuesday),
				wednesday: normalizeScheduleEntries(record.wednesday),
				thursday: normalizeScheduleEntries(record.thursday),
				friday: normalizeScheduleEntries(record.friday),
				created_at: typeof record.created_at === 'string' ? record.created_at : null,
				updated_at: typeof record.updated_at === 'string' ? record.updated_at : null,
			};

			return schedule;
		})
		.filter((entry): entry is Schedule => Boolean(entry));
};

interface StudentCourseInfo {
	course_id: number | null;
	course: Course | null;
}

const extractStudentCourseInfo = (payload: unknown): StudentCourseInfo | null => {
	if (!payload) {
		return null;
	}

	if (Array.isArray(payload)) {
		for (const entry of payload) {
			const normalized = extractStudentCourseInfo(entry);
			if (normalized) {
				return normalized;
			}
		}
		return null;
	}

	if (typeof payload === 'object') {
		const record = payload as Record<string, unknown>;

		if ('student' in record) {
			return extractStudentCourseInfo(record.student);
		}

		if ('data' in record && Array.isArray(record.data)) {
			return extractStudentCourseInfo(record.data);
		}

		const courseCandidate = normalizeCourse(record.course);
		let courseId: number | null = null;

		if (typeof record.course_id === 'number') {
			courseId = record.course_id;
		} else if (typeof record.course_id === 'string') {
			const parsed = Number.parseInt(record.course_id, 10);
			courseId = Number.isNaN(parsed) ? null : parsed;
		} else if (courseCandidate) {
			courseId = courseCandidate.id;
		}

		if (courseId !== null || courseCandidate) {
			return {
				course_id: courseId,
				course: courseCandidate,
			};
		}
	}

	return null;
};

const formatCourseLabel = (course: Course | null, fallbackId: number | null) => {
	const courseId = course?.id ?? fallbackId;
	if (course?.grade_level && course?.section) {
		return `Grado ${course.grade_level} - Sección ${course.section}${
			courseId !== null ? ` (Aula ${courseId})` : ''
		}`;
	}

	if (course?.grade_level) {
		return `Grado ${course.grade_level}${courseId !== null ? ` (Aula ${courseId})` : ''}`;
	}

	return courseId !== null ? `Aula ${courseId}` : 'Curso sin asignar';
};

const HOURS_SORT = (a: string, b: string) => a.localeCompare(b);

const ScheduleTable = ({ schedule }: { schedule: Schedule }) => {
	const courseLabel = formatCourseLabel(schedule.course ?? null, schedule.course_id);

	const hours = useMemo(() => {
		const hourSet = new Set<string>();
		DAY_CONFIG.forEach(({ key }) => {
			const entries = (schedule[key] ?? []) as ScheduleEntry[];
			entries.forEach((entry) => {
				hourSet.add(entry.hour);
			});
		});
		return Array.from(hourSet).sort(HOURS_SORT);
	}, [schedule]);

	return (
		<div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
				<div>
					<h3 className="text-xl font-semibold text-gray-800">{courseLabel}</h3>
					<p className="text-sm text-gray-500">
						{schedule.course_id ? `Número de aula: ${schedule.course_id}` : 'Aula no asignada'}
					</p>
				</div>
				{schedule.course?.grade_level && (
					<span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
						<span className="h-2 w-2 rounded-full bg-blue-500" />
						{`Grado ${schedule.course.grade_level}`}
					</span>
				)}
			</div>

			<div className="overflow-x-auto">
				<table className="min-w-full divide-y divide-gray-200">
					<thead className="bg-gray-100">
						<tr>
							<th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
								Hora
							</th>
							{DAY_CONFIG.map(({ key, label }) => (
								<th
									key={key}
									className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600"
								>
									{label}
								</th>
							))}
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-200">
						{hours.map((hour) => (
							<tr key={hour} className="hover:bg-blue-50">
								<td className="px-4 py-3 text-sm font-medium text-gray-700">{hour}</td>
								{DAY_CONFIG.map(({ key }) => {
									const entries = (schedule[key] ?? []) as ScheduleEntry[];
									const slot = entries.find((entry) => entry.hour === hour);
									return (
										<td key={key} className="px-4 py-3 text-sm text-gray-700">
											{slot ? slot.subject : '—'}
										</td>
									);
								})}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
};

export default function HorariosPage() {
	const { user, loading: authLoading } = useAuth();

	const [schedules, setSchedules] = useState<Schedule[]>([]);
	const [loadingSchedules, setLoadingSchedules] = useState(false);
	const [scheduleError, setScheduleError] = useState<string | null>(null);
	const [regenerating, setRegenerating] = useState(false);
	const [regenerateError, setRegenerateError] = useState<string | null>(null);

	const [studentCourseId, setStudentCourseId] = useState<number | null>(null);
	const [studentCourse, setStudentCourse] = useState<Course | null>(null);
	const [loadingStudentCourse, setLoadingStudentCourse] = useState(false);
	const [studentCourseError, setStudentCourseError] = useState<string | null>(null);

	const [selectedCourseId, setSelectedCourseId] = useState<string>('all');

	const isAdminUser = user?.role === 'SuperAdmin' || user?.role === 'Admin';
	const isStudentUser = user?.role === 'Student';
	const isAuthorized = user?.role ? ALLOWED_ROLES.has(user.role) : false;

	const fetchSchedules = useCallback(
		async ({ showLoader = true }: { showLoader?: boolean } = {}) => {
			if (showLoader) {
				setLoadingSchedules(true);
			}
			setScheduleError(null);

			try {
				const response = await PHPApi.get('schedules');
				const normalized = normalizeScheduleList(response);
				setSchedules(normalized);
				return true;
			} catch (error) {
				console.error('Error cargando horarios:', error);
				setScheduleError('No fue posible cargar los horarios. Intenta nuevamente más tarde.');
				return false;
			} finally {
				if (showLoader) {
					setLoadingSchedules(false);
				}
			}
		}, []);

	const fetchStudentCourse = useCallback(async () => {
		if (!user || user.role !== 'Student') {
			return;
		}

		setLoadingStudentCourse(true);
		setStudentCourseError(null);

		try {
			const response = await PHPApi.get(`users/${user.id}`);
			const info = extractStudentCourseInfo(response);
			if (info) {
				setStudentCourseId(info.course_id ?? info.course?.id ?? null);
				setStudentCourse(info.course ?? null);
				setLoadingStudentCourse(false);
				return;
			}

			setStudentCourseId(null);
			setStudentCourse(null);
			setStudentCourseError('No se pudo determinar el curso asignado.');
		} catch (error) {
			console.warn('Error consultando curso del estudiante:', error);
			setStudentCourseId(null);
			setStudentCourse(null);
			setStudentCourseError('No se pudo determinar el curso asignado.');
		} finally {
			setLoadingStudentCourse(false);
		}
	}, [user]);

	// Allow privileged users to regenerate schedules and refresh the view in place.
	const handleRegenerateSchedules = useCallback(async () => {
		setRegenerateError(null);
		setRegenerating(true);

		try {
			await PHPApi.post('schedules/regenerate');
			const success = await fetchSchedules({ showLoader: false });
			if (!success) {
				setRegenerateError('Los horarios fueron regenerados, pero no se pudieron cargar los datos actualizados.');
			}
		} catch (error) {
			console.error('Error regenerando horarios:', error);
			setRegenerateError('No se pudo regenerar los horarios. Intenta nuevamente.');
		} finally {
			setRegenerating(false);
		}
	}, [fetchSchedules]);

	useEffect(() => {
		if (isAuthorized) {
			void fetchSchedules();
		}
	}, [isAuthorized, fetchSchedules]);

	useEffect(() => {
		if (isStudentUser) {
			void fetchStudentCourse();
		}
	}, [isStudentUser, fetchStudentCourse]);

	const visibleSchedules = useMemo(() => {
		if (schedules.length === 0) {
			return [] as Schedule[];
		}

		if (isStudentUser) {
			return schedules.filter((schedule) => {
				if (studentCourseId !== null) {
					return schedule.course_id === studentCourseId || schedule.course?.id === studentCourseId;
				}

				if (studentCourse?.grade_level) {
					return (
						schedule.course?.grade_level === studentCourse.grade_level &&
						(studentCourse.section ? schedule.course?.section === studentCourse.section : true)
					);
				}

				return false;
			});
		}

		if (selectedCourseId !== 'all') {
			return schedules.filter((schedule) => String(schedule.course_id) === selectedCourseId);
		}

		return schedules;
	}, [
		schedules,
		isStudentUser,
		studentCourseId,
		studentCourse,
		selectedCourseId,
	]);

	const courseOptions = useMemo(() => {
		if (schedules.length === 0) {
			return [] as Array<{ value: string; label: string }>;
		}

		const seen = new Set<string>();
		return schedules
			.map((schedule) => {
				const value = String(schedule.course_id);
				if (seen.has(value)) {
					return null;
				}
				seen.add(value);
				const label = formatCourseLabel(schedule.course ?? null, schedule.course_id);
				return { value, label };
			})
			.filter((option): option is { value: string; label: string } => Boolean(option));
	}, [schedules]);

	const awaitingData =
		authLoading ||
		loadingSchedules ||
		(isStudentUser && loadingStudentCourse);

	if (!isAuthorized && !authLoading) {
		return (
			<section className="py-20 bg-gray-50">
				<div className="container mx-auto px-4">
					<div className="rounded-2xl bg-white p-8 shadow-lg">
						<h2 className="text-2xl font-semibold text-gray-800">Acceso restringido</h2>
						<p className="mt-4 text-gray-600">
							No tienes permisos para consultar los horarios.
						</p>
					</div>
				</div>
			</section>
		);
	}

	if (awaitingData) {
		return (
			<section className="py-20 bg-gray-50">
				<div className="container mx-auto px-4">
					<div className="mb-8">
						<h2 className="text-3xl font-bold text-gray-800">Horarios</h2>
						<p className="text-gray-500">Recuperando la información disponible…</p>
					</div>
					<TableLoading columns={6} rows={6} caption="Cargando horarios" className="shadow-lg" />
				</div>
			</section>
		);
	}

	return (
		<section className="py-20 bg-gray-50">
			<div className="container mx-auto px-4 space-y-10">
				<div className="text-center">
					<h2 className="text-4xl font-bold text-gray-800">Horarios de clases</h2>
					<div className="mx-auto mt-4 h-1 w-24 bg-blue-600" />
					<p className="mt-6 text-lg text-gray-600">
						Consulta la programación semanal de clases según el curso asignado.
					</p>
				</div>

				{isAdminUser && (
					<div className="rounded-2xl bg-white p-6 shadow-lg">
						<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<div>
								<h3 className="text-xl font-semibold text-gray-800">Regenerar horarios</h3>
								<p className="text-sm text-gray-500">
									Vuelve a generar la programación cuando se actualicen los cursos.
								</p>
							</div>
							<button
								type="button"
								onClick={() => void handleRegenerateSchedules()}
								disabled={regenerating}
								className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
							>
								{regenerating ? 'procesando...' : 'Regenerar horarios'}
							</button>
						</div>
						{regenerateError && (
							<div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
								{regenerateError}
							</div>
						)}
					</div>
				)}

				{scheduleError && (
					<div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
						{scheduleError}
					</div>
				)}

				{isStudentUser && studentCourseError && (
					<div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-700">
						{studentCourseError}
					</div>
				)}

				{isAdminUser && courseOptions.length > 1 && (
					<div className="rounded-2xl bg-white p-6 shadow-lg">
						<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<div>
								<h3 className="text-xl font-semibold text-gray-800">Filtrar por curso</h3>
								<p className="text-sm text-gray-500">Selecciona un aula para ver su horario específico.</p>
							</div>
							<select
								value={selectedCourseId}
								onChange={(event) => setSelectedCourseId(event.target.value)}
								className="rounded-lg border border-gray-200 px-4 py-3 text-black focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
							>
								<option value="all">Todos los cursos</option>
								{courseOptions.map((option) => (
									<option key={option.value} value={option.value}>
										{option.label}
									</option>
								))}
							</select>
						</div>
					</div>
				)}

				{visibleSchedules.length === 0 ? (
					<div className="rounded-2xl bg-white p-10 text-center shadow-lg">
						<h3 className="text-2xl font-semibold text-gray-800">No hay horarios disponibles</h3>
						<p className="mt-4 text-gray-600">
							{isStudentUser
								? 'Todavía no se ha publicado el horario para tu curso.'
								: 'No se encontraron horarios registrados para los cursos disponibles.'}
						</p>
					</div>
				) : (
					<div className="grid grid-cols-1 gap-8">
						{visibleSchedules.map((schedule) => (
							<ScheduleTable key={schedule.id} schedule={schedule} />
						))}
					</div>
				)}
			</div>
		</section>
	);
}
