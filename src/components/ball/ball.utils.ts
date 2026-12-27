import type { Scene } from 'phaser';
import { CELL_SIZE } from '../game-board/game-board.constants';
import { BALL_COLORS, BALL_RADIUS, BALL_SHADOW_OFFSET, BALL_TEXTURE_KEY } from './ball.constants';

export function getBallTexture(scene: Scene, n: number): Phaser.Textures.Texture {
    const color = BALL_COLORS[n - 1];
    if (!color) {
        throw new RangeError('Ball number must be an integer from 1 to 9');
    }

    const { textures } = scene;
    const key = `${BALL_TEXTURE_KEY}-${n}`;
    if (textures.exists(key)) return textures.get(key);
    const texture = textures.createCanvas(key, CELL_SIZE, CELL_SIZE);
    if (!texture) throw new Error('Could not create the ball texture');

    const context = texture.getContext();
    const center = CELL_SIZE / 2;

    // Draw the main ball body
    context.beginPath();
    context.arc(center, center, BALL_RADIUS, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();

    // Shift the gradient toward the light so the bottom-right edge darkens most.
    const shadowCenter = center - BALL_SHADOW_OFFSET;
    const shadowRadius = BALL_RADIUS + BALL_SHADOW_OFFSET * Math.SQRT2;
    const shadow = context.createRadialGradient(
        shadowCenter,
        shadowCenter,
        BALL_RADIUS,
        shadowCenter,
        shadowCenter,
        shadowRadius,
    );
    shadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shadow.addColorStop(1, 'rgba(0, 0, 0, 1)');
    context.fillStyle = shadow;
    context.fill();

    // Draw the highlight on the ball
    const highlightCenter = center - BALL_RADIUS * 0.3;
    const highlight = context.createRadialGradient(
        highlightCenter,
        highlightCenter,
        0,
        highlightCenter,
        highlightCenter,
        BALL_RADIUS * 0.9,
    );
    highlight.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
    highlight.addColorStop(0.2, 'rgba(255, 255, 255, 0.25)');
    highlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
    context.fillStyle = highlight;
    context.fill();

    const label = String(n);
    context.font = 'bold 22px sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.lineWidth = 2;
    context.lineJoin = 'round';
    context.strokeStyle = 'rgba(0, 0, 0, 1)';
    context.strokeText(label, center, center);
    context.fillStyle = '#fff';
    context.fillText(label, center, center);

    return texture.refresh();
}
