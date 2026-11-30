import type { BoardAction, BoardState } from './boardReducer';
import boardReducer from './boardReducer';

const LIMIT = 50;

type HistoryAction = BoardAction | { type: 'undo' };

type HistoryState = {
    past: BoardState[];
    present: BoardState;
};

function historyReducer(
    history: HistoryState,
    action: HistoryAction,
): HistoryState {
    const { past, present } = history;

    if (action.type === 'undo') {
        const previous = past.at(-1);

        if (!previous) {
            return history;
        }

        return {
            past: past.slice(0, -1),
            present: previous,
        };
    }

    const next = boardReducer(present, action);

    if (next === present) {
        return history;
    }

    return {
        past: [...past, present].slice(-LIMIT),
        present: next,
    };
}

export default historyReducer;
