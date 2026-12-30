import type { GameObjects } from 'phaser';
import { BALL_RADIUS } from './ball.constants';

const HOP_DURATION_MS = 100;
const HOP_HEIGHT = 3;
const HOP_TRAVEL_FRACTION = 0.9;
const BOUNCE_HALF_DURATION_MS = 400;
const BOUNCE_HEIGHT = 2;
const APPEAR_DURATION_MS = 240;
const CLEAR_DURATION_MS = 200;

export function animateBallBounce(ball: GameObjects.Image) {
    return ball.scene.tweens.add({
        targets: ball,
        y: ball.y - BOUNCE_HEIGHT,
        duration: BOUNCE_HALF_DURATION_MS,
        ease: 'Quad.Out',
        yoyo: true,
        repeat: -1,
    });
}

export function animateBallAppearance(ball: GameObjects.Image): Promise<void> {
    ball.setScale(0);

    return new Promise((resolve) => {
        ball.scene.tweens.add({
            targets: ball,
            scale: 1,
            duration: APPEAR_DURATION_MS,
            ease: 'Bounce.Out',
            onComplete: () => resolve(),
        });
    });
}

export function animateBallClear(ball: GameObjects.Image): Promise<void> {
    return new Promise((resolve) => {
        ball.scene.tweens.add({
            targets: ball,
            scale: 0,
            duration: CLEAR_DURATION_MS,
            ease: 'Quad.In',
            onComplete: () => resolve(),
        });
    });
}

export function animateBallHop(ball: GameObjects.Image, endX: number, endY: number): Promise<void> {
    const { x: startX, y: startY } = ball;

    return new Promise((resolve) => {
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
                resolve();
            },
        });
    });
}
