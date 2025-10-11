export const formatDateToString = (date?: string | null): string => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('es-DO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};