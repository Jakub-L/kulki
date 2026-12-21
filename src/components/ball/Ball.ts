import { GameObjects, type Scene } from 'phaser';
import type { BoardCell } from '../game-board/GameBoard';
import { CELL_SIZE } from '../game-board/GameBoard.constants';
import {
    BALL_FILL_COLOR,
    BALL_RADIUS,
    BALL_STROKE_COLOR,
    BALL_STROKE_WIDTH,
    MS_PER_CELL,
} from './Ball.constants';

function cellCenter(index: number) {
    return (index + 0.5) * CELL_SIZE;
}

export class Ball extends GameObjects.Arc {
    private _current: BoardCell;
    private _destination: BoardCell;
    private _moving = false;

    constructor(scene: Scene, start: BoardCell) {
        super(scene, cellCenter(start.column), cellCenter(start.row), BALL_RADIUS);
        this.setFillStyle(BALL_FILL_COLOR.color);
        this.setStrokeStyle(BALL_STROKE_WIDTH, BALL_STROKE_COLOR.color);
        this._current = start;
        this._destination = start;
    }

    moveTo(destination: BoardCell) {
        this._destination = destination;
        this.moveTowardDestination();
    }

    private moveTowardDestination() {
        const { _current, _destination } = this;
        if (
            this._moving ||
            (_current.column === _destination.column && _current.row === _destination.row)
        ) {
            return;
        }

        // Finish each step before turning, even if a new destination is clicked mid-move.
        const axis = _current.column === _destination.column ? 'row' : 'column';
        const coordinate = axis === 'column' ? 'x' : 'y';
        const next = {
            ..._current,
            [axis]: _current[axis] + Math.sign(_destination[axis] - _current[axis]),
        };

        this._moving = true;
        this.scene.tweens.add({
            targets: this,
            [coordinate]: cellCenter(next[axis]),
            duration: MS_PER_CELL,
            ease: 'Linear',
            onComplete: () => {
                this._current = next;
                this._moving = false;
                this.moveTowardDestination();
            },
        });
    }

    get isMoving() {
        return this._moving;
    }
}
