import React from 'react';
import { decodeFrame, decodePhoto, parseInvite } from '../lib/qr.js';
import { newCanvas } from '../lib/image.js';
import { Sheet } from './ui.jsx';

const SCAN_MS = 220;
const FRAME_WIDTH = 720;
const WRONG_CODE = 'Esse QR Code não é de uma cartela deste site.';

// Abre a câmera no vídeo e chama onText a cada QR Code lido. Devolve a função
// que desliga tudo.
function scanCamera(video, onText, onError) {
    const ctx = newCanvas(1, 1);
    let stream = null;
    let timer = null;
    let stopped = false;

    const stop = () => {
        stopped = true;
        clearTimeout(timer);
        stream?.getTracks().forEach((track) => track.stop());
    };

    const readFrame = () => {
        if (stopped) {
            return;
        }

        if (video.videoWidth) {
            const scale = Math.min(1, FRAME_WIDTH / video.videoWidth);

            ctx.canvas.width = Math.round(video.videoWidth * scale);
            ctx.canvas.height = Math.round(video.videoHeight * scale);
            ctx.drawImage(video, 0, 0, ctx.canvas.width, ctx.canvas.height);

            const text = decodeFrame(ctx);

            if (text) {
                onText(text);
            }
        }

        timer = setTimeout(readFrame, SCAN_MS);
    };

    const start = async () => {
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' },
                audio: false,
            });
        } catch {
            if (!stopped) {
                onError();
            }

            return;
        }

        if (stopped) {
            stop();

            return;
        }

        video.srcObject = stream;
        video.play().catch(() => {});
        readFrame();
    };

    start();

    return stop;
}

// Lê o QR Code pela câmera ou por uma foto. Com anyGame, aceita também o
// convite, que não tem número de cartela.
export function ScanSheet({ onCard, onClose, onBack, anyGame }) {
    const video = React.useRef(null);

    const [camera, setCamera] = React.useState(
        !!navigator.mediaDevices?.getUserMedia,
    );

    const [message, setMessage] = React.useState('');

    const onText = (text) => {
        const invite = parseInvite(text);

        if (invite && (invite.no || anyGame)) {
            onCard(invite);

            return true;
        }

        setMessage(WRONG_CODE);

        return false;
    };

    const latestOnText = React.useRef(onText);

    latestOnText.current = onText;

    React.useEffect(() => {
        if (!camera) {
            return undefined;
        }

        const stop = scanCamera(
            video.current,
            (text) => {
                if (latestOnText.current(text)) {
                    stop();
                }
            },
            () => {
                setCamera(false);
                setMessage('A câmera não abriu. Escolha uma foto do QR Code.');
            },
        );

        return stop;
    }, [camera]);

    const onPhoto = async (e) => {
        const [file] = e.target.files;

        if (!file) {
            return;
        }

        setMessage('Procurando o QR Code…');

        try {
            const text = await decodePhoto(file);

            if (text) {
                onText(text);
            } else {
                setMessage(
                    'Não encontrei um QR Code na foto. ' +
                        'Tente mais perto e com luz.',
                );
            }
        } catch {
            setMessage('Não consegui abrir a foto.');
        }
    };

    const hint = camera
        ? 'Aponte para o QR Code da cartela.'
        : 'Escolha uma foto do QR Code da cartela.';

    return (
        <Sheet title="Ler QR Code" onClose={onClose} onBack={onBack}>
            {camera && (
                <video
                    ref={video}
                    className="video"
                    playsInline
                    muted
                    aria-label="Câmera"
                />
            )}
            <p className="small" role="status">
                {message || hint}
            </p>
            <label className="btn">
                Escolher foto
                <PhotoInput label="Foto do QR Code" onChange={onPhoto} />
            </label>
        </Sheet>
    );
}

// Limpa a escolha anterior ao abrir, para aceitar a mesma foto de novo
export const PhotoInput = ({ label, onChange }) => (
    <input
        type="file"
        accept="image/*"
        aria-label={label}
        onClick={(e) => {
            e.currentTarget.value = '';
        }}
        onChange={onChange}
    />
);
