import type { Scene } from 'phaser';
import { CELL_SIZE } from '../game-board/GameBoard.constants';
import {
    BALL_TEXTURE_KEY,
    BALL_FILL_COLOR,
    BALL_RADIUS,
    BALL_STROKE_COLOR,
    BALL_STROKE_WIDTH,
    BALL_SHADOW_OFFSET,
} from './Ball.constants';

export function getBallTexture(scene: Scene): Phaser.Textures.Texture {
    const { textures } = scene;
    if (textures.exists(BALL_TEXTURE_KEY)) return textures.get(BALL_TEXTURE_KEY);
    const texture = textures.createCanvas(BALL_TEXTURE_KEY, CELL_SIZE, CELL_SIZE);
    if (!texture) throw new Error('Could not create the ball texture');

    const context = texture.getContext();
    const center = CELL_SIZE / 2;

    // Draw the drop shadow of the ball
    const shadowCenter = center + BALL_SHADOW_OFFSET;
    const shadowRadius = BALL_RADIUS + BALL_SHADOW_OFFSET;
    const shadow = context.createRadialGradient(
        shadowCenter,
        shadowCenter,
        BALL_RADIUS / 2,
        shadowCenter,
        shadowCenter,
        shadowRadius,
    );
    shadow.addColorStop(0, 'rgba(0, 0, 0, 0.50)');
    shadow.addColorStop(0.5, 'rgba(0, 0, 0, 0.25)');
    shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = shadow;
    context.fillRect(0, 0, CELL_SIZE, CELL_SIZE);

    // Draw the main ball body
    context.beginPath();
    context.arc(center, center, BALL_RADIUS, 0, Math.PI * 2);
    context.fillStyle = BALL_FILL_COLOR.rgba;
    context.fill();

    // Draw the highlight on the ball
    const highlightCenter = center - BALL_RADIUS * 0.35;
    const highlight = context.createRadialGradient(
        highlightCenter,
        highlightCenter,
        0,
        highlightCenter,
        highlightCenter,
        BALL_RADIUS * 0.9,
    );
    highlight.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
    highlight.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
    highlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
    context.fillStyle = highlight;
    context.fill();

    return texture.refresh();
}
