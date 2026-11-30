import { Card } from '@jobtrail/ui';
import { memo } from 'react';
import type { BoardItem } from '../../store/boardReducer';
import './Board.css';

function BoardCard({ item }: { item: BoardItem }) {
    return (
        <Card id={item.id} header={item.company} className="board--card">
            <span className="board--card__role">{item.role}</span>
        </Card>
    );
}

export default memo(BoardCard);
