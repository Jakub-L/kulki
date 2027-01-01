import type { BoardCell, PathNode } from './game-board.types';
import type { Scene } from 'phaser';

import { GameObjects } from 'phaser';
import { MinHeap } from '../../utils/min-heap';
import { animateBallAppearance } from '../ball/ball.animations';
import { MAX_BALL_NUMBER } from '../ball/ball.constants';
import { Ball } from '../ball/ball';
import {
    BALLS_PER_TURN,
    BOARD_SIZE,
    CELL_BEVEL_WIDTH,
    CELL_COLORS,
    CELL_BORDER_WIDTH,
    CELL_SIZE,
    GRID_SIZE,
    NEIGHBOURS,
    LINE_CHECK_DIRECTIONS,
    MINIMUM_LINE_LENGTH,
} from './game-board.constants';

export class GameBoard extends GameObjects.Graphics {
    private readonly _balls: (Ball | null)[][] = Array.from({ length: GRID_SIZE }, () =>
        Array<Ball | null>(GRID_SIZE).fill(null),
    );
    private _selectedBall?: Ball;
    private _movingBall?: Ball;
    private _resolvingTurn = false;
    private _gameOver = false;
    private _score = 0;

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

    start() {
        this.emit('score-changed', this._score);
        return this._finishTurn();
    }

    getCellAt(x: number, y: number): BoardCell | undefined {
        if (x < 0 || y < 0 || x >= BOARD_SIZE || y >= BOARD_SIZE) {
            return;
        }

        return { column: Math.floor(x / CELL_SIZE), row: Math.floor(y / CELL_SIZE) };
    }

    async click(cell: BoardCell) {
        if (this._gameOver || this._resolvingTurn) return;

        const ball = this._balls[cell.row]?.[cell.column];
        if (ball) {
            if (ball === this._selectedBall) return;

            this._selectedBall?.select(false);
            this._selectedBall = ball;
            ball.select(true);
        } else if (this._selectedBall && !this._movingBall?.isMoving) {
            const movingBall = this._selectedBall;
            this._movingBall = movingBall;
            if (!(await movingBall.moveTo(cell))) return;

            if (this._selectedBall === movingBall) {
                movingBall.select(false);
                this._selectedBall = undefined;
            }
            await this._finishTurn(true);
        }
    }

    findPath(start: BoardCell, end: BoardCell): BoardCell[] | undefined {
        if (
            !this._isCellInBounds(start.column, start.row) ||
            !this._isCellInBounds(end.column, end.row) ||
            this._isCellOccupied(end.column, end.row)
        ) {
            return;
        }

        const queue = new MinHeap<PathNode>(
            [{ cell: start, distance: 0 }],
            ({ distance }) => distance,
        );
        const visited = new Set([`${start.row},${start.column}`]);

        while (!queue.isEmpty) {
            const current = queue.pop()!;
            const { cell, distance } = current;

            if (cell.column === end.column && cell.row === end.row) {
                const path: BoardCell[] = [];
                let node = current;
                while (node.previous) {
                    path.push(node.cell);
                    node = node.previous;
                }
                return path.reverse();
            }

            for (const offset of NEIGHBOURS) {
                const column = cell.column + offset.column;
                const row = cell.row + offset.row;
                if (!this._isCellInBounds(column, row) || this._isCellOccupied(column, row)) {
                    continue;
                }

                const key = `${row},${column}`;
                if (visited.has(key)) continue;

                visited.add(key);
                queue.add({
                    cell: { column, row },
                    distance: distance + 1,
                    previous: current,
                });
            }
        }
    }

    spawnBall(column: number, row: number, n: number): Ball | undefined {
        if (!this._isCellInBounds(column, row) || this._isCellOccupied(column, row)) {
            return;
        }

        const ball = new Ball(this, { column, row }, n);
        this._balls[row][column] = ball;
        return this.scene.add.existing(ball);
    }

    updateBallCell(ball: Ball, destination: BoardCell): boolean {
        const { column, row } = ball.position;
        const destinationRow = this._balls[destination.row];
        if (this._balls[row]?.[column] !== ball || destinationRow?.[destination.column] !== null) {
            return false;
        }

        this._balls[row][column] = null;
        destinationRow[destination.column] = ball;
        return true;
    }

    private async _finishTurn(clearBeforeSpawn = false) {
        this._resolvingTurn = true;
        try {
            if (clearBeforeSpawn) await this._clearLines();
            await this._spawnBalls();
            await this._clearLines();
        } finally {
            this._resolvingTurn = false;
        }
    }

    private async _spawnBalls() {
        const emptyCells: BoardCell[] = [];
        for (let row = 0; row < GRID_SIZE; row++) {
            for (let column = 0; column < GRID_SIZE; column++) {
                if (!this._isCellOccupied(column, row)) {
                    emptyCells.push({ column, row });
                }
            }
        }

        const count = Math.min(BALLS_PER_TURN, emptyCells.length);
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * emptyCells.length);
            const [{ column, row }] = emptyCells.splice(index, 1);
            const ballNumber = 1 + Math.floor(Math.random() * MAX_BALL_NUMBER);
            const ball = this.spawnBall(column, row, ballNumber);
            if (ball) await animateBallAppearance(ball);
        }

        if (emptyCells.length === 0) {
            this._gameOver = true;
            this._selectedBall?.select(false);
            this._selectedBall = undefined;
        }
    }

    private async _clearLines(): Promise<void> {
        const clearedBalls = new Set<Ball>();
        for (const ball of this._balls.flat()) {
            if (!ball) continue;

            for (const { dColumn, dRow } of LINE_CHECK_DIRECTIONS) {
                const line = this._findLineFrom(ball, dColumn, dRow);
                if (line.length >= MINIMUM_LINE_LENGTH) {
                    line.forEach((match) => clearedBalls.add(match));
                }
            }
        }

        if (clearedBalls.size === 0) return;

        const animations: Promise<void>[] = [];
        for (const ball of clearedBalls) {
            const { column, row } = ball.position;
            if (this._selectedBall === ball) this._selectedBall = undefined;
            this._balls[row][column] = null;
            animations.push(ball.clear());
        }
        await Promise.all(animations);
        this._score += clearedBalls.size;
        this.emit('score-changed', this._score);
    }

    private _findLineFrom(ball: Ball, dColumn: number, dRow: number): Ball[] {
        const { column, row } = ball.position;
        const previousBall = this._balls[row - dRow]?.[column - dColumn];
        if (previousBall?.number === ball.number) return [];

        const line = [ball];
        let nextColumn = column + dColumn;
        let nextRow = row + dRow;
        while (true) {
            const nextBall = this._balls[nextRow]?.[nextColumn];
            if (nextBall?.number !== ball.number) break;

            line.push(nextBall);
            nextColumn += dColumn;
            nextRow += dRow;
        }
        return line;
    }

    private _isCellInBounds(column: number, row: number): boolean {
        return (
            Number.isInteger(column) &&
            Number.isInteger(row) &&
            column >= 0 &&
            row >= 0 &&
            column < GRID_SIZE &&
            row < GRID_SIZE
        );
    }

    private _isCellOccupied(column: number, row: number): boolean {
        return this._balls[row][column] !== null;
    }
}
