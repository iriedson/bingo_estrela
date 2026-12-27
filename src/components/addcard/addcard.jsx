import React from 'react';
import {
    addCard,
    addGameCard,
    openCard,
    updateCard,
} from '../../lib/mycards.js';
import { readPhoto } from '../../lib/ocr/index.js';
import { go } from '../../lib/router.js';
import { app } from '../../lib/store.js';
import { PhotoInput, ScanSheet } from '../scanner.jsx';
import { Sheet } from '../ui.jsx';
import { CropSheet, INITIAL_CROP } from './crop.jsx';
import { draftOf, emptyDraft, numbersIn } from './draft.js';
import { ReviewSheet } from './review.jsx';

const NOTES = {
    typed: 'Deixe em branco as casas vazias.',
    read: 'Confira os números com a foto, principalmente os destacados.',
    notFound:
        'Não encontrei os números. Ajuste o quadro bem em volta da cartela, ' +
        'tente uma foto mais reta e iluminada, ou digite.',
    failed:
        'Não consegui ler a foto (verifique a internet). ' +
        'Digite os números olhando a foto.',
};

const nextName = () => `Cartela ${app.get().marker.cards.length + 1}`;

const cardFrom = ({ name, rows, cols, cells }, fallback) => ({
    name: name.trim() || fallback,
    rows,
    cols,
    cells,
});

function Menu({ onScan, onPhoto, onType, onClose }) {
    return (
        <Sheet title="Adicionar cartela" onClose={onClose}>
            <div className="addopts">
                <button className="addopt" onClick={onScan}>
                    <div className="icn">▦</div>
                    <div>
                        <b>Ler QR Code</b>
                        <span>Para cartelas criadas aqui.</span>
                    </div>
                </button>
                <label className="addopt">
                    <div className="icn">◫</div>
                    <div>
                        <b>Foto da cartela</b>
                        <span>Para cartelas de outros bingos.</span>
                    </div>
                    <PhotoInput label="Foto da cartela" onChange={onPhoto} />
                </label>
                <button className="addopt" onClick={onType}>
                    <div className="icn">123</div>
                    <div>
                        <b>Digitar os números</b>
                        <span>Para qualquer cartela, de qualquer tamanho.</span>
                    </div>
                </button>
            </div>
        </Sheet>
    );
}

const Reading = ({ photo, message, onClose }) => (
    <Sheet
        title="Lendo a cartela"
        onClose={onClose}
        footer={<button onClick={onClose}>Cancelar</button>}
    >
        <img className="scan-img" src={photo} alt="Foto da cartela" />
        <div className="spin" aria-hidden="true" />
        <p className="small center" role="status">
            {message}
        </p>
    </Sheet>
);

export function AddCardSheet({ onClose }) {
    const [step, setStep] = React.useState('menu');
    const [file, setFile] = React.useState(null);
    const [photo, setPhoto] = React.useState('');
    const [crop, setCrop] = React.useState(INITIAL_CROP);
    const [message, setMessage] = React.useState('');
    const [review, setReview] = React.useState(null);

    React.useEffect(() => () => URL.revokeObjectURL(photo), [photo]);

    const openReview = (note, draft = emptyDraft()) => {
        setReview({ note: NOTES[note], draft });
        setStep('review');
    };

    const onPhoto = (e) => {
        const [chosen] = e.target.files;

        if (chosen) {
            setFile(chosen);
            setPhoto(URL.createObjectURL(chosen));
            setCrop(INITIAL_CROP);
            setStep('crop');
        }
    };

    const read = async () => {
        setStep('reading');

        try {
            const draft = await readPhoto(file, crop, setMessage);

            openReview(draft ? 'read' : 'notFound', draft || undefined);
        } catch {
            openReview('failed');
        }
    };

    const onScan = ({ game, no, title }) => {
        if (addGameCard(game, no, title)) {
            go('marcar');
        }
    };

    const save = (draft) => {
        const id = addCard(cardFrom(draft, nextName()));

        onClose();

        if (id) {
            openCard(id);
            go('marcar');
        }
    };

    const backToMenu = () => setStep('menu');

    switch (step) {
        case 'scan':
            return (
                <ScanSheet
                    onClose={onClose}
                    onBack={backToMenu}
                    onCard={onScan}
                />
            );
        case 'crop':
            return (
                <CropSheet
                    photo={photo}
                    crop={crop}
                    onCrop={setCrop}
                    onRead={read}
                    onBack={backToMenu}
                    onClose={onClose}
                />
            );
        case 'reading':
            return (
                <Reading photo={photo} message={message} onClose={onClose} />
            );
        case 'review':
            return (
                <ReviewSheet
                    initialDraft={review.draft}
                    note={review.note}
                    photo={photo}
                    namePlaceholder={nextName()}
                    onSave={save}
                    onClose={onClose}
                />
            );
        default:
            return (
                <Menu
                    onScan={() => setStep('scan')}
                    onPhoto={onPhoto}
                    onType={() => openReview('typed')}
                    onClose={onClose}
                />
            );
    }
}

export function EditCardSheet({ card, onClose }) {
    const save = (draft) => {
        const numbers = numbersIn(draft);

        updateCard(card.id, (c) => {
            Object.assign(c, cardFrom(draft, c.name));
            c.marks = c.marks.filter((v) => numbers.includes(v));
        });
        onClose();
    };

    return (
        <ReviewSheet
            isEdit
            initialDraft={draftOf(card)}
            namePlaceholder={card.name}
            onSave={save}
            onClose={onClose}
        />
    );
}
