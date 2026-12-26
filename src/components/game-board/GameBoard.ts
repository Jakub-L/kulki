import { GameObjects, type Scene } from 'phaser';
import { Ball } from '../ball/Ball';
import {
    BOARD_SIZE,
    CELL_BEVEL_WIDTH,
    CELL_COLORS,
    CELL_BORDER_WIDTH,
    CELL_SIZE,
    GRID_SIZE,
} from './GameBoard.constants';

export type BoardCell = {
    column: number;
    row: number;
};

export class GameBoard extends GameObjects.Graphics {
    private readonly _balls: Ball[] = [];

    constructor(scene: Scene) {
        super(scene);

        for (let row = 0; row < GRID_SIZE; row++) {
            for (let column = 0; column < GRID_SIZE; column++) {
                const x = column * CELL_SIZE;
                const y = row * CELL_SIZE;

                this.fillStyle(CELL_COLORS.shadow.color).fillRect(x, y, CELL_SIZE, CELL_SIZE);
                this.fillStyle(CELL_COLORS.highlight.color).fillTriangle(
                    x,
                    y,
                    x + CELL_SIZE,
                    y,
                    x,
                    y + CELL_SIZE,
                );
                this.fillStyle(CELL_COLORS.face.color).fillRect(
                    x + CELL_BEVEL_WIDTH,
                    y + CELL_BEVEL_WIDTH,
                    CELL_SIZE - 2 * CELL_BEVEL_WIDTH,
                    CELL_SIZE - 2 * CELL_BEVEL_WIDTH,
                );
                this.lineStyle(CELL_BORDER_WIDTH, CELL_COLORS.border.color).strokeRect(
                    x,
                    y,
                    CELL_SIZE,
                    CELL_SIZE,
                );
            }
        }
    }

    getCellAt(x: number, y: number): BoardCell | undefined {
        if (x < 0 || y < 0 || x >= BOARD_SIZE || y >= BOARD_SIZE) {
            return;
        }

        return { column: Math.floor(x / CELL_SIZE), row: Math.floor(y / CELL_SIZE) };
    }

    isCellOccupied(cell: BoardCell): boolean {
        return this._balls.some((ball) => ball.isAtCell(cell));
    }

    spawnBall(column: number, row: number, n: number): Ball | undefined {
        const cell = { column, row };
        if (!this._isInBoardBounds(column, row) || this.isCellOccupied(cell)) {
            return;
        }

        const ball = new Ball(this.scene, cell, n);
        this._balls.push(ball);
        return this.scene.add.existing(ball);
    }

    private _isInBoardBounds(column: number, row: number): boolean {
        return (
            Number.isInteger(column) &&
            Number.isInteger(row) &&
            column >= 0 &&
            row >= 0 &&
            column < GRID_SIZE &&
            row < GRID_SIZE
        );
    }
}
