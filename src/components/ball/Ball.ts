import { GameObjects, type Scene } from 'phaser';
import type { BoardCell } from '../game-board/GameBoard';
import { CELL_SIZE } from '../game-board/GameBoard.constants';
import { animateBallHop } from './Ball.hop';
import { getBallTexture } from './Ball.utils';

function cellCenter(index: number) {
    return (index + 0.5) * CELL_SIZE;
}

export class Ball extends GameObjects.Image {
    private _current: BoardCell;
    private _destination: BoardCell;
    private _moving = false;

    constructor(
        scene: Scene,
        start: BoardCell,
        n: number,
        private readonly onCellChanged?: (previous: BoardCell, current: BoardCell) => void,
    ) {
        super(scene, cellCenter(start.column), cellCenter(start.row), getBallTexture(scene, n));
        this._current = start;
        this._destination = start;
    }

    moveTo(destination: BoardCell) {
        this._destination = destination;
        this._moveTowardDestination();
    }

    private _moveTowardDestination() {
        const { _current, _destination } = this;
        if (
            this._moving ||
            (_current.column === _destination.column && _current.row === _destination.row)
        ) {
            return;
        }

        // Finish each step before turning, even if a new destination is clicked mid-move.
        const axis = _current.column === _destination.column ? 'row' : 'column';
        const next = {
            ..._current,
            [axis]: _current[axis] + Math.sign(_destination[axis] - _current[axis]),
        };
        this._moving = true;
        animateBallHop(this, cellCenter(next.column), cellCenter(next.row), () => {
            this._current = next;
            this._moving = false;
            this.onCellChanged?.(_current, next);
            this._moveTowardDestination();
        });
    }

    get isMoving() {
        return this._moving;
    }
}
