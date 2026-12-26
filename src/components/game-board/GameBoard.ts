import { GameObjects, type Scene } from 'phaser';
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
    private readonly _occupiedCells = Array.from({ length: GRID_SIZE }, () =>
        Array<boolean>(GRID_SIZE).fill(false),
    );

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

    isCellOccupied({ column, row }: BoardCell): boolean {
        return this._occupiedCells[row]?.[column] === true;
    }

    setCellOccupied({ column, row }: BoardCell, occupied: boolean): void {
        const cells = this._occupiedCells[row];
        if (cells?.[column] !== undefined) {
            cells[column] = occupied;
        }
    }
}
