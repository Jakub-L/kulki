import { GameObjects } from 'phaser';
import type { GameBoard } from '../game-board/game-board';
import { CELL_SIZE } from '../game-board/game-board.constants';
import type { BoardCell } from '../game-board/game-board.types';
import { animateBallHop } from './ball.animations';
import { getBallTexture } from './ball.utils';

function cellCenter(index: number) {
    return (index + 0.5) * CELL_SIZE;
}

export class Ball extends GameObjects.Image {
    private readonly _board: GameBoard;
    private _current: BoardCell;
    private _moving = false;

    constructor(board: GameBoard, start: BoardCell, n: number) {
        const { scene } = board;
        super(scene, cellCenter(start.column), cellCenter(start.row), getBallTexture(scene, n));
        this._current = start;
        this._board = board;
    }

    moveTo(destination: BoardCell) {
        if (this._moving) return;

        const path = this._board.findPath(this._current, destination);
        if (!path?.length) return;

        this._moving = true;
        const hop = () => {
            const next = path.shift();
            if (!next) {
                this._moving = false;
                return;
            }

            animateBallHop(this, cellCenter(next.column), cellCenter(next.row), () => {
                if (!this._board.updateBallCell(this, next)) {
                    this.setPosition(
                        cellCenter(this._current.column),
                        cellCenter(this._current.row),
                    );
                    this._moving = false;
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
}
