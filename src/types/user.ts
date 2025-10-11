import { ApiStudent } from "./student";

export type UserType = 'SuperAdmin' | 'Admin' | 'Student';

interface BaseUser {
    id: number;
    name?: string | null;
    email: string;
    email_verified_at?: string | null;
    created_at?: string;
    updated_at?: string;
    user_type: UserType;
}

interface StudentUser extends BaseUser {
    user_type: Exclude<UserType, 'SuperAdmin' | 'Admin'>;
    student: ApiStudent;
}

interface NotStudentUser extends BaseUser {
    user_type: Exclude<UserType, 'Student'>;
    student: null;
}

export type User = StudentUser | NotStudentUser;