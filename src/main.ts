import { AUTO, Game, Input, type Scene } from 'phaser';
import { Ball } from './components/ball/Ball';
import { GameBoard } from './components/game-board/GameBoard';
import { BOARD_SIZE } from './components/game-board/GameBoard.constants';

function create(this: Scene) {
    const board = this.add.existing(new GameBoard(this));
    const start = { column: 0, row: 0 };
    const ball = this.add.existing(
        new Ball(this, start, 2, (previous, current) => {
            board.setCellOccupied(previous, false);
            board.setCellOccupied(current, true);
        }),
    );
    board.setCellOccupied(start, true);

    this.input.on('pointerdown', (pointer: Input.Pointer) => {
        if (!pointer.primaryDown || ball.isMoving) {
            return;
        }

        const cell = board.getCellAt(pointer.x, pointer.y);
        if (cell) {
            ball.moveTo(cell);
        }
    });
}

new Game({
    type: AUTO,
    parent: 'game',
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    scene: { create },
});
