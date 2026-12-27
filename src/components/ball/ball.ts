import type { BoardCell } from '../game-board/game-board.types';
import type { GameBoard } from '../game-board/game-board';
import type { Tweens } from 'phaser';
import { GameObjects } from 'phaser';
import { animateBallBounce, animateBallHop } from './ball.animations';
import { getBallTexture } from './ball.utils';
import { CELL_SIZE } from '../game-board/game-board.constants';

function cellCenter(index: number) {
    return (index + 0.5) * CELL_SIZE;
}

export class Ball extends GameObjects.Image {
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
    }

    select(selected: boolean) {
        this._selected = selected;
        this._updateSelectionBounce();
    }

    moveTo(destination: BoardCell) {
        if (this._moving) return;

        const path = this._board.findPath(this._current, destination);
        if (!path?.length) return;

        this._setMoving(true);
        const hop = () => {
            const next = path.shift();
            if (!next) {
                this._setMoving(false);
                return;
            }

            animateBallHop(this, cellCenter(next.column), cellCenter(next.row), () => {
                if (!this._board.updateBallCell(this, next)) {
                    this.setPosition(
                        cellCenter(this._current.column),
                        cellCenter(this._current.row),
                    );
                    this._setMoving(false);
                    return;
                }

                this._current = next;
                hop();
            });
        };
        hop();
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
