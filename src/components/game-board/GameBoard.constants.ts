import { Display } from 'phaser';

export const GRID_SIZE = 9;
export const CELL_SIZE = 64;
export const BOARD_SIZE = GRID_SIZE * CELL_SIZE;

export const CELL_BEVEL_WIDTH = 2;
export const CELL_SHADOW_EDGE_WIDTH = 1;

export const CELL_COLORS = {
    shadow: new Display.Color(128, 128, 128),
    softShadow: new Display.Color(168, 168, 168),
    highlight: new Display.Color(248, 248, 248),
    face: new Display.Color(213, 213, 213),
} as const;
