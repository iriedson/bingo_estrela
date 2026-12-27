import React from 'react';
import { isNum } from '../../lib/cards.js';
import { BINGO } from '../../lib/options.js';
import { Field, Segmented, Sheet } from '../ui.jsx';
import {
    changeFormat,
    formatOf,
    isFive,
    isUnsure,
    numbersIn,
    repeatedNumbers,
    resize,
    setCell,
} from './draft.js';

const MIN_NUMBERS = 3;
const MAX_SIDE = 10;

function SideInput({ label, value, onChange }) {
    const change = (text) =>
        onChange(Math.max(1, Math.min(MAX_SIDE, parseInt(text, 10) || 1)));

    return (
        <Field label={label}>
            <input
                type="number"
                min={1}
                max={MAX_SIDE}
                value={value}
                onChange={(e) => change(e.target.value)}
            />
        </Field>
    );
}

function CellInput({ value, place, state, onChange }) {
    if (value === 'F') {
        return (
            <button
                className="frb"
                title="Casa livre — toque para virar número"
                aria-label={`Casa livre, ${place.toLowerCase()}`}
                onClick={() => onChange(null)}
            >
                ★
            </button>
        );
    }

    return (
        <input
            inputMode="numeric"
            maxLength={2}
            value={value ?? ''}
            className={state}
            aria-label={place}
            onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 2);

                onChange(digits ? +digits : null);
            }}
        />
    );
}

function CenterButton({ draft, onChange }) {
    if (!(draft.rows % 2 && draft.cols % 2)) {
        return null;
    }

    const r = (draft.rows - 1) / 2;
    const c = (draft.cols - 1) / 2;
    const isFree = draft.cells[r][c] === 'F';

    return (
        <button
            onClick={() => onChange(setCell(draft, r, c, isFree ? null : 'F'))}
        >
            {isFree ? 'Centro com número' : 'Centro livre ★'}
        </button>
    );
}

function CellsEditor({ draft, repeated, onChange }) {
    const stateOf = (value, r, c) => {
        if (isNum(value) && repeated.has(value)) {
            return 'd';
        }

        return isUnsure(draft, r, c) ? 'u' : '';
    };

    return (
        <>
            <div className="rvg" style={{ '--cols': draft.cols }}>
                {isFive(draft) &&
                    BINGO.map((letter) => (
                        <div className="h" key={letter}>
                            {letter}
                        </div>
                    ))}
                {draft.cells.flatMap((row, r) =>
                    row.map((value, c) => (
                        <CellInput
                            key={`${r}-${c}`}
                            value={value}
                            place={`Linha ${r + 1} coluna ${c + 1}`}
                            state={stateOf(value, r, c)}
                            onChange={(next) =>
                                onChange(setCell(draft, r, c, next))
                            }
                        />
                    )),
                )}
            </div>
            <div className="legend">
                <span>
                    <i className="unsure" />
                    Confira
                </span>
                <span>
                    <i className="repeated" />
                    Repetido
                </span>
                <CenterButton draft={draft} onChange={onChange} />
            </div>
        </>
    );
}

export function ReviewSheet({
    initialDraft,
    isEdit,
    photo,
    note,
    namePlaceholder,
    onSave,
    onClose,
}) {
    const [draft, setDraft] = React.useState(initialDraft);
    const [error, setError] = React.useState('');
    const repeated = repeatedNumbers(draft);
    const format = formatOf(draft);

    const save = () => {
        if (numbersIn(draft).length < MIN_NUMBERS) {
            setError('Preencha os números da cartela.');
        } else if (repeated.size) {
            setError('Há números repetidos (em vermelho). Confira com a foto.');
        } else {
            onSave(draft);
        }
    };

    return (
        <Sheet
            title={isEdit ? 'Editar cartela' : 'Confira a cartela'}
            onClose={onClose}
            footer={
                <>
                    <button className="danger" onClick={onClose}>
                        {isEdit ? 'Cancelar' : 'Descartar'}
                    </button>
                    <button className="pri" onClick={save}>
                        {isEdit ? 'Salvar' : 'Salvar cartela'}
                    </button>
                </>
            }
        >
            {photo && (
                <img className="scan-img" src={photo} alt="Foto da cartela" />
            )}
            {note && <p className="small">{note}</p>}
            <Field label="Nome da cartela">
                <input
                    maxLength={40}
                    value={draft.name}
                    placeholder={namePlaceholder}
                    onChange={(e) =>
                        setDraft({ ...draft, name: e.target.value })
                    }
                />
            </Field>
            <Field as="div" label="Formato">
                <Segmented
                    value={format}
                    options={[
                        ['5x5', '5×5'],
                        ['3x9', '3×9'],
                        ['outro', 'Outro'],
                    ]}
                    onChange={(next) => setDraft(changeFormat(draft, next))}
                />
            </Field>
            {format === 'outro' && (
                <div className="grid2">
                    <SideInput
                        label="Linhas"
                        value={draft.rows}
                        onChange={(rows) =>
                            setDraft(resize(draft, rows, draft.cols))
                        }
                    />
                    <SideInput
                        label="Colunas"
                        value={draft.cols}
                        onChange={(cols) =>
                            setDraft(resize(draft, draft.rows, cols))
                        }
                    />
                </div>
            )}
            <CellsEditor
                draft={draft}
                repeated={repeated}
                onChange={setDraft}
            />
            <p className="err">{error}</p>
        </Sheet>
    );
}
