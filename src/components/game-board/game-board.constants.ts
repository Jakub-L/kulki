import { Display } from 'phaser';
import { BALL_RADIUS } from '../ball/ball.constants';

export const GRID_SIZE = 9;
export const BALLS_PER_TURN = 3;
export const MINIMUM_LINE_LENGTH = 5;
export const CELL_BORDER_WIDTH = 1;
export const CELL_SIZE = 3 * BALL_RADIUS + 2 * CELL_BORDER_WIDTH;
export const BOARD_SIZE = GRID_SIZE * CELL_SIZE;
export const CELL_BEVEL_WIDTH = 2 + CELL_BORDER_WIDTH;

export const CELL_COLORS = {
    face: new Display.Color(192, 192, 192),
    highlight: new Display.Color(255, 255, 255),
    shadow: new Display.Color(128, 128, 128),
    border: new Display.Color(0, 0, 0),
} as const;

export const NEIGHBOURS = [
    { column: 1, row: 0 },
    { column: -1, row: 0 },
    { column: 0, row: 1 },
    { column: 0, row: -1 },
] as const;

export const LINE_CHECK_DIRECTIONS = [
    { dColumn: 1, dRow: 0 },
    { dColumn: 0, dRow: 1 },
    { dColumn: 1, dRow: 1 },
    { dColumn: -1, dRow: 1 },
]