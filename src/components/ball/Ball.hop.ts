import type { GameObjects } from 'phaser';
import { BALL_RADIUS } from './Ball.constants';

const HOP_DURATION_MS = 100;
const HOP_HEIGHT = 3;
const HOP_TRAVEL_FRACTION = 0.9;

export function animateBallHop(
    ball: GameObjects.Image,
    endX: number,
    endY: number,
    onComplete: () => void,
): void {
    const { x: startX, y: startY } = ball;

    ball.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: HOP_DURATION_MS,
        ease: 'Linear',
        onUpdate: (tween) => {
            const progress = tween.getValue() ?? 0;
            const travel = Math.min(progress / HOP_TRAVEL_FRACTION, 1);
            const lift = 4 * HOP_HEIGHT * travel * (1 - travel);
            const landing = Math.max(
                0,
                (progress - HOP_TRAVEL_FRACTION) / (1 - HOP_TRAVEL_FRACTION),
            );
            const squash = Math.sin(Math.PI * landing);
            const scaleY = 1 - 0.25 * squash;

            // Lower the center as the ball squashes so its bottom stays planted.
            ball.setPosition(
                startX + (endX - startX) * travel,
                startY + (endY - startY) * travel - lift + BALL_RADIUS * (1 - scaleY),
            );
            ball.setScale(1 + 0.15 * squash, scaleY);
        },
        onComplete: () => {
            ball.setPosition(endX, endY);
            ball.setScale(1);
            onComplete();
        },
    });
}
