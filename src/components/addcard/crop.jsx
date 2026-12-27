import React from 'react';
import { Sheet } from '../ui.jsx';

export const FULL_PHOTO = { x: 0, y: 0, w: 1, h: 1 };
export const INITIAL_CROP = { x: 0.03, y: 0.03, w: 0.94, h: 0.94 };

const MIN_SIDE = 0.08;

const CORNERS = [
    { name: 'superior esquerdo', left: true, top: true },
    { name: 'superior direito', left: false, top: true },
    { name: 'inferior esquerdo', left: true, top: false },
    { name: 'inferior direito', left: false, top: false },
];

const percent = (v) => `${v * 100}%`;
const limit = (v) => Math.max(0, Math.min(1, v));

function moveCorner(crop, corner, x, y) {
    const right = crop.x + crop.w;
    const bottom = crop.y + crop.h;
    const x0 = corner.left ? Math.min(x, right - MIN_SIDE) : crop.x;
    const x1 = corner.left ? right : Math.max(x, crop.x + MIN_SIDE);
    const y0 = corner.top ? Math.min(y, bottom - MIN_SIDE) : crop.y;
    const y1 = corner.top ? bottom : Math.max(y, crop.y + MIN_SIDE);

    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// As medidas do quadro são frações da foto, de 0 a 1
export function CropSheet({ photo, crop, onCrop, onRead, onBack, onClose }) {
    const image = React.useRef(null);

    const startDrag = (corner) => (e) => {
        e.preventDefault();

        const box = image.current.getBoundingClientRect();

        const onMove = ({ clientX, clientY }) => {
            const x = limit((clientX - box.left) / box.width);
            const y = limit((clientY - box.top) / box.height);

            onCrop(moveCorner(crop, corner, x, y));
        };

        const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
    };

    return (
        <Sheet
            title="Ajuste o quadro"
            onClose={onClose}
            onBack={onBack}
            footer={
                <>
                    <button onClick={() => onCrop(FULL_PHOTO)}>
                        Foto inteira
                    </button>
                    <button className="pri" onClick={onRead}>
                        Ler números
                    </button>
                </>
            }
        >
            <p className="small">Arraste os cantos até sobrar só a cartela.</p>
            <div className="cropbox">
                <div className="cropw">
                    <img ref={image} src={photo} alt="Foto da cartela" />
                    <div
                        className="fr2"
                        style={{
                            left: percent(crop.x),
                            top: percent(crop.y),
                            width: percent(crop.w),
                            height: percent(crop.h),
                        }}
                    />
                    {CORNERS.map((corner) => (
                        <div
                            key={corner.name}
                            className="hd"
                            style={{
                                left: percent(
                                    crop.x + (corner.left ? 0 : crop.w),
                                ),
                                top: percent(
                                    crop.y + (corner.top ? 0 : crop.h),
                                ),
                            }}
                            onPointerDown={startDrag(corner)}
                            role="slider"
                            aria-label={`Canto ${corner.name}`}
                        />
                    ))}
                </div>
            </div>
        </Sheet>
    );
}
