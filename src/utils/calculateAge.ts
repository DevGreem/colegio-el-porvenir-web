
export const calculateAge = (birthdate?: string | null): string => {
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
