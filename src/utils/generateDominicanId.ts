export const generateDominicanId = (index: number): string => {
    const sequential = index.toString().padStart(3, '0');
    const middle = (2000000 + index * 12345).toString().slice(0, 7);
    const checkDigit = ((index * 7) % 10).toString();
    return `${sequential}-${middle}-${checkDigit}`;
};
