import { GameObjects, type Scene } from 'phaser';
import {
    BOARD_SIZE,
    CELL_BEVEL_WIDTH,
    CELL_COLORS,
    CELL_SHADOW_EDGE_WIDTH,
    CELL_SIZE,
    GRID_SIZE,
} from './GameBoard.constants';

export type BoardCell = {
    column: number;
    row: number;
};

export class GameBoard extends GameObjects.Graphics {
    constructor(scene: Scene) {
        super(scene);

        const innerShadowSize = CELL_SIZE - CELL_SHADOW_EDGE_WIDTH;
        const highlightSize = CELL_SIZE - CELL_BEVEL_WIDTH;
        const faceSize = CELL_SIZE - 2 * CELL_BEVEL_WIDTH;

        for (let row = 0; row < GRID_SIZE; row++) {
            for (let column = 0; column < GRID_SIZE; column++) {
                const x = column * CELL_SIZE;
                const y = row * CELL_SIZE;

                this.fillStyle(CELL_COLORS.shadow.color).fillRect(x, y, CELL_SIZE, CELL_SIZE);
                this.fillStyle(CELL_COLORS.softShadow.color).fillRect(
                    x,
                    y,
                    innerShadowSize,
                    innerShadowSize,
                );
                this.fillStyle(CELL_COLORS.highlight.color).fillRect(
                    x,
                    y,
                    highlightSize,
                    highlightSize,
                );
                this.fillStyle(CELL_COLORS.face.color).fillRect(
                    x + CELL_BEVEL_WIDTH,
                    y + CELL_BEVEL_WIDTH,
                    faceSize,
                    faceSize,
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
}
