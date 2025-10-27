import type { StudentCourseView } from './studentCourseView';
import type { UserType } from './user';

export interface UserStudentView extends StudentCourseView {
  user_id: number;
  user_name: string | null;
  email: string;
  user_type: UserType;
  email_verified_at: string | null;
  user_created_at: string;
  user_updated_at: string;
}
