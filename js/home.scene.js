/// <reference path="./types/index.d.ts" />

class HomeScene extends Phaser.Scene {
    constructor(){
        super('home');
    }

    preload() {
        if (!this.textures.exists('WhiteCatRun')) {
            this.load.spritesheet('WhiteCatRun', 'assets/img/cat/WhiteCatRun.png', {
                frameWidth: 32,
                frameHeight: 32
            });
        }
        if (!this.textures.exists('Aim_icons')) {
            this.load.spritesheet('Aim_icons', 'assets/img/cat/Aim.png', {
                frameWidth: 32,
                frameHeight: 32
            });
        }
        if (!this.textures.exists('mouse_run_sheet')) {
            this.load.spritesheet('mouse_run_sheet', 'assets/img/mouse/MouseRun.png', {
                frameWidth: 32,
                frameHeight: 32
            });
        }

        if (!this.textures.exists('dog_attack')) {
            this.load.spritesheet('dog_attack', 'assets/img/dog/Root_Attack.png', {
                frameWidth: 64,
                frameHeight: 64
            });
        }
    }

    create(){
        const { width, height } = this.scale;
        this.bg = this.add.tileSprite(0, 0, 960, 540, 'grass', 56).setOrigin(0, 0);

        const bannerWidth = 540;
        const bannerHeight = 165;
        const bannerX = width / 2;
        const bannerY = 110;

        const banner = this.add.graphics();
        banner.fillStyle(0x1b3b18, 0.94);
        banner.fillRect(bannerX - bannerWidth / 2, bannerY - bannerHeight / 2, bannerWidth, bannerHeight);
        banner.lineStyle(4, 0x0f220d, 1);
        banner.strokeRect(bannerX - bannerWidth / 2, bannerY - bannerHeight / 2, bannerWidth, bannerHeight);


//Jatekneve
        const titleText = this.add.text(bannerX, bannerY - 22, 'Purrfect Survival', {
            fontFamily: 'monospace',
            fontSize: '40px',
            fontStyle: 'bold',
            align: 'center',
            color: '#fff6d6',
            stroke: '#10240e',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(bannerX, bannerY + 46, 'DODGE  ·  COLLECT  ·  LEVEL UP', {
            fontFamily: 'monospace',
            fontSize: '14px',
            color: '#c8e6c9'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: titleText,
            y: titleText.y - 4,
            duration: 1400,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });



        // Cicus alatt legyen kör, hogy kiemelje
        const catY = 290;
        const catRing = this.add.graphics();
        catRing.lineStyle(2, 0xffffff, 0.75);
        catRing.strokeEllipse(width / 2, catY + 34, 86, 22);

        // Cicus a kör közepén
        if (this.textures.exists('cat_run')) {
            this.add.sprite(width / 2, 285, 'cat_run', 0)
                .setScale(3)
                .setFlipX(true);
        }

        // Kutyuska
        if (this.textures.exists('dog_attack')) {
            this.add.sprite(width * 0.7, 320, 'dog_attack', 5)
                .setScale(2)
                .setFlipX(false);
        }

        // Porszívó
        if (this.textures.exists('vacuum')) {
            this.add.image(width * 0.4, 260, 'vacuum').setScale(2);
        }


        const leftMouse = this.add.sprite(width * 0.2, 390, 'mouse_run_sheet', 0).setScale(2);
        const rightMouse = this.add.sprite(width * 0.8, 250, 'mouse_run_sheet', 0).setScale(2);
        rightMouse.setFlipX(true);
        leftMouse.play('home_mouse_run');
        rightMouse.play('home_mouse_run');

        // Kajcsi
        if (this.textures.exists('food')) {
            this.add.sprite(width * 0.2, 275, 'food', 15).setScale(2.2);
            this.add.sprite(width * 0.65, 230, 'food', 26).setScale(2.2);
        }

        // Start gomb
        const btnW = 320;
        const btnH = 58;
        const btnX = width / 2;
        const btnY = 422;

        this.add.rectangle(btnX, btnY + 6, btnW, btnH, 0x10240e);

        this.textBg = this.add.rectangle(
            btnX,
            btnY,
            btnW,
            btnH,
            0xf2be49,
            1
        ).setStrokeStyle(3, 0x1b2e14).setInteractive({ useHandCursor: true });

        this.homeText = this.add.text(btnX, btnY, 'START GAME', {
            fontFamily: 'monospace',
            fontSize: '28px',
            fontStyle: 'bold',
            color: '#1b2e14'
        }).setOrigin(0.5);
        this.homeText.setDepth(1);

        this.textBg.on('pointerover', () => this.textBg.setFillStyle(0xffcf5c));
        this.textBg.on('pointerout', () => this.textBg.setFillStyle(0xf2be49));
        this.textBg.on('pointerdown', () => this.scene.start('game'));

        this.add.text(width / 2, height - 50, 'WASD / DRAG TO MOVE', {
            fontFamily: 'monospace',
            fontSize: '14px',
            color: '#f5f5f5',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
    }
}