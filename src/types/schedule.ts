import type { Course } from './course';

export interface ScheduleEntry {
  hour: string;
  subject: string;
}

export type ScheduleDayKey = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';

export type ScheduleDayMap = Record<ScheduleDayKey, ScheduleEntry[] | null | undefined>;

export interface Schedule extends ScheduleDayMap {
  id: number;
  course_id: number;
  course?: Course | null;
  created_at?: string | null;
  updated_at?: string | null;
}
