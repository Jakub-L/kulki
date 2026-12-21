import { AUTO, Game, Scale, type Scene } from 'phaser';

new Game({
    type: AUTO,
    parent: 'game',
    width: 1024,
    height: 768,
    scale: {
        mode: Scale.FIT,
        autoCenter: Scale.CENTER_BOTH,
    },
    scene: {
        create(this: Scene) {
            this.add
                .text(this.scale.width / 2, this.scale.height / 2, 'Kulki', {
                    fontSize: '48px',
                })
                .setOrigin(0.5);
        },
    },
});
