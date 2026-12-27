import { cx } from '../lib/cx.js';
import { Icon } from './icons.jsx';
import { Sheet } from './ui.jsx';

export const MAX_IN_ROW = 5;

// Barra de ícones do mesmo tamanho. Com muitos, a tela estreita usa duas linhas.
export function Tools({ count, children }) {
    const columns = count > MAX_IN_ROW ? Math.ceil(count / 2) : count;

    return (
        <div className="toolbar">
            <div className="tools" style={{ '--n': count, '--half': columns }}>
                {children}
            </div>
        </div>
    );
}

// icon é o nome de um ícone ou um desenho pronto
export const Tool = ({ icon, label, badge, on, className, ...props }) => (
    <button
        className={cx('tool', on && 'yel', className)}
        title={label}
        {...props}
    >
        {typeof icon === 'string' ? <Icon name={icon} /> : icon}
        <span>{label}</span>
        {badge > 0 && <i>{badge}</i>}
    </button>
);

export const ConfirmSheet = ({
    title,
    action,
    onConfirm,
    onClose,
    children,
}) => (
    <Sheet
        title={title}
        onClose={onClose}
        footer={
            <>
                <button onClick={onClose}>Cancelar</button>
                <button
                    className="pri"
                    onClick={() => {
                        onConfirm();
                        onClose();
                    }}
                >
                    {action}
                </button>
            </>
        }
    >
        {children}
    </Sheet>
);
