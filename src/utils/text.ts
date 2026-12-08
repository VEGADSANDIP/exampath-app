/* ગુજરાતી/અંગ્રેજી બંને માટે નામ પ્રમાણે ક્રમ (સંખ્યા સાથે: 2 < 10) */
export const byName = (a: string, b: string) => a.localeCompare(b, 'gu', { numeric: true });
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
