import { GameObjects, type Scene } from 'phaser';
import type { BoardCell } from '../game-board/GameBoard';
import { CELL_SIZE } from '../game-board/GameBoard.constants';
import { MS_PER_CELL } from './Ball.constants';
import { getBallTexture } from './Ball.utils';

function cellCenter(index: number) {
    return (index + 0.5) * CELL_SIZE;
}

export class Ball extends GameObjects.Image {
    private _current: BoardCell;
    private _destination: BoardCell;
    private _moving = false;

    constructor(scene: Scene, start: BoardCell, n: number) {
        super(scene, cellCenter(start.column), cellCenter(start.row), getBallTexture(scene, n));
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
