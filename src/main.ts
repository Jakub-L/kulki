import { AUTO, Game, Input, type Scene } from 'phaser';
import { GameBoard } from './components/game-board/game-board';
import { BOARD_SIZE } from './components/game-board/game-board.constants';

function create(this: Scene) {
    const board = this.add.existing(new GameBoard(this));

    void board.start();

    this.input.on('pointerdown', (pointer: Input.Pointer) => {
        if (!pointer.primaryDown) {
            return;
        }

        const cell = board.getCellAt(pointer.x, pointer.y);
        if (cell) {
            void board.click(cell);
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
