import type { Application } from '@jobtrail/schemas';

export type BoardItem = Application;

type BoardActionType = 'add' | 'edit' | 'remove' | 'move';

export type BoardAction = {
    type: BoardActionType;
    payload: BoardItem;
    // 'move' only: drop the item before this id; null/undefined = end of list
    beforeId?: number | null;
};

export type BoardState = {
    items: BoardItem[];
};

function boardReducer(state: BoardState, action: BoardAction) {
    const { type, payload, beforeId } = action;

    switch (type) {
        case 'add':
            return {
                items: [...state.items, payload],
            };
        case 'edit':
            return {
                items: state.items.map((item) =>
                    item.id === payload.id ? payload : item,
                ),
            };
        case 'remove':
            return {
                items: state.items.filter((item) => item.id !== payload.id),
            };
        case 'move': {
            if (beforeId === payload.id) return state;

            const items = state.items.filter((item) => item.id !== payload.id);
            const index =
                beforeId == null
                    ? -1
                    : items.findIndex((item) => item.id === beforeId);

            if (index === -1) {
                items.push(payload);
            } else {
                items.splice(index, 0, payload);
            }

            return { items };
        }
        default:
            return state;
    }
}

export default boardReducer;
