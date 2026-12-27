// Junta as classes que valem, como em cx('tile', active && 'on')
export const cx = (...classes) => classes.filter(Boolean).join(' ');
