import type { BoardCell } from '../game-board/game-board.types';
import type { GameBoard } from '../game-board/game-board';
import type { Tweens } from 'phaser';
import { GameObjects } from 'phaser';
import { animateBallBounce, animateBallClear, animateBallHop } from './ball.animations';
import { getBallTexture } from './ball.utils';
import { CELL_SIZE } from '../game-board/game-board.constants';

function cellCenter(index: number) {
    return (index + 0.5) * CELL_SIZE;
}

export class Ball extends GameObjects.Image {
    readonly number: number;
    private readonly _board: GameBoard;
    private _current: BoardCell;
    private _moving = false;
    private _selected = false;
    private _selectionBounce?: Tweens.Tween;

    constructor(board: GameBoard, start: BoardCell, n: number) {
        const { scene } = board;
        super(scene, cellCenter(start.column), cellCenter(start.row), getBallTexture(scene, n));
        this._current = start;
        this._board = board;
        this.number = n;
    }

    select(selected: boolean) {
        this._selected = selected;
        this._updateSelectionBounce();
    }

    async clear(): Promise<void> {
        this.select(false);
        await animateBallClear(this);
        this.destroy();
    }

    async moveTo(destination: BoardCell): Promise<boolean> {
        if (this._moving) return false;

        const path = this._board.findPath(this._current, destination);
        if (!path?.length) return false;

        this._setMoving(true);
        try {
            for (const next of path) {
                await animateBallHop(this, cellCenter(next.column), cellCenter(next.row));
                if (!this._board.updateBallCell(this, next)) {
                    this.setPosition(
                        cellCenter(this._current.column),
                        cellCenter(this._current.row),
                    );
                    return false;
                }

                this._current = next;
            }
            return true;
        } finally {
            this._setMoving(false);
        }
    }

    get isMoving() {
        return this._moving;
    }

    get position(): Readonly<BoardCell> {
        return this._current;
    }

    private _setMoving(moving: boolean) {
        this._moving = moving;
        this._updateSelectionBounce();
    }

    private _updateSelectionBounce() {
        if (this._selected && !this._moving) {
            this._selectionBounce ??= animateBallBounce(this);
        } else if (this._selectionBounce) {
            this._selectionBounce.stop();
            this._selectionBounce = undefined;
            this.setY(cellCenter(this._current.row));
        }
    }
}
