/// <reference path="./types/index.d.ts" />

class LoadingScene extends Phaser.Scene {
    init() {
        this.bg = this.add.rectangle(0, 0, 960, 540, 0x2e7d32);
        this.bg.setOrigin(0, 0);

        this.bgBar = this.add.rectangle(0, 0, 300, 30, 0xA9A9A9);
        Phaser.Display.Align.In.Center(this.bgBar, this.bg);

        this.progressBar = this.add.rectangle(0, 0, 0, 30, 0xf2be49);
        Phaser.Display.Align.In.LeftCenter(this.progressBar, this.bgBar);
    }

    preload() {
        this.load.image('xp', 'assets/img/xp_gem.png');
        this.load.image('vacuum', 'assets/img/vacuum_clean.png');

        this.load.spritesheet('grass', 'assets/img/GRASS+.png', {
            frameWidth: 16,
            frameHeight: 16
        });

        this.load.spritesheet('food', 'assets/img/PixelFood.png', {
            frameWidth: 16,
            frameHeight: 16
        });

        this.load.spritesheet('cat_idle', 'assets/img/cat/WhiteCatIdle.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('cat_run', 'assets/img/cat/WhiteCatRun.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('cat_damage', 'assets/img/cat/WhiteCatDamage.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('cat_die', 'assets/img/cat/WhiteCatDie.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('mouse_idle', 'assets/img/mouse/MouseIdle.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('mouse_run', 'assets/img/mouse/MouseRun.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('mouse_damage', 'assets/img/mouse/MouseDamage.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('mouse_die', 'assets/img/mouse/MouseDie.png', {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet('dog_walk', 'assets/img/dog/Root_Walk.png', {
            frameWidth: 64,
            frameHeight: 64
        });

        this.load.spritesheet('dog_attack', 'assets/img/dog/Root_Attack.png', {
            frameWidth: 64,
            frameHeight: 64
        });

        this.load.spritesheet('dog_die', 'assets/img/dog/Root_Death.png', {
            frameWidth: 64,
            frameHeight: 64
        });

        this.load.spritesheet('wolf', 'assets/img/boss/boss_wolf.png', {
            frameWidth: 64,
            frameHeight: 32
        });

        this.load.spritesheet('wolf_howl', 'assets/img/boss/boss_wolf.png', {
            frameWidth: 64,
            frameHeight: 48
        });

        this.load.audio('xp_pickup', 'assets/audio/xp_pickup.wav');
        this.load.audio('heal', 'assets/audio/heal.wav');
        this.load.audio('level_up', 'assets/audio/level_up.wav');
        this.load.audio('player_hit', 'assets/audio/player_hit.wav');
        this.load.audio('enemy_hit', 'assets/audio/enemy_hit.wav');
        this.load.audio('game_over', 'assets/audio/game_over.wav');
        this.load.audio('victory', 'assets/audio/victory.wav');
        this.load.audio('wolf_howl', 'assets/audio/wolf_howl.wav');
        this.load.audio('music_game', 'assets/audio/music_game.ogg');
        this.load.audio('music_boss', 'assets/audio/music_boss.ogg');
    }

    create() {
        const barWidth = this.bgBar ? this.bgBar.width : 300;
        const barHeight = this.bgBar ? this.bgBar.height : 30;

        this.tweens.killTweensOf(this.progressBar);
        this.progressBar.setSize(0, barHeight);
        Phaser.Display.Align.In.LeftCenter(this.progressBar, this.bgBar);

        this.tweens.add({
            targets: this.progressBar,
            width: barWidth,
            duration: 1800,
            ease: 'Linear',
            onUpdate: () => {
                this.progressBar.setSize(this.progressBar.width, barHeight);
                Phaser.Display.Align.In.LeftCenter(this.progressBar, this.bgBar);
            },
            onComplete: () => {
                this.scene.start('home');
            }
        });
    }
}