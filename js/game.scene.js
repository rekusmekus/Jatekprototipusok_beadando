/// <reference path="./types/index.d.ts" />

class GameScene extends Phaser.Scene{
    init(){
        this.playerSpeed = 200;
    }

    create(){
        this.bg = this.add.tileSprite(0,0,1920,1080,'grass',56).setOrigin(0,0);

        this.physics.world.setBounds(0,0,1920,1080);
        this.cameras.main.setBounds(0,0,1920,1080);

        this.createAnimations();

        this.player = this.add.sprite(960,540,'cat_idle',0);
        this.player.setScale(2);
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.player.play('cat_idle');

        this.cameras.main.startFollow(this.player);

        this.keys = this.input.keyboard.addKeys('W,A,S,D');
    }

    createAnimations(){
        this.anims.create({
            key:'cat_idle',
            frames: this.anims.generateFrameNames('cat_idle',{
                frames:[0,1,2,3,4,5]
            }),
            frameRate:8,
            repeat:-1
        });

        this.anims.create({
            key:'cat_run',
            frames: this.anims.generateFrameNames('cat_run',{
                frames:[0,1,2,3,4,5]
            }),
            frameRate:12,
            repeat:-1
        });
    }

    update(){
        this.player.body.setVelocity(0,0);

        if(this.keys.A.isDown){
            this.player.body.setVelocityX(-this.playerSpeed);
            this.player.setFlipX(true);
        }else if(this.keys.D.isDown){
            this.player.body.setVelocityX(this.playerSpeed);
            this.player.setFlipX(false);
        }

        if(this.keys.W.isDown){
            this.player.body.setVelocityY(-this.playerSpeed);
            this.player.setAngle(this.player.flipX ? 15 : -15);
        }else if(this.keys.S.isDown){
            this.player.body.setVelocityY(this.playerSpeed);
            this.player.setAngle(this.player.flipX ? -15 : 15);
        }else{
            this.player.setAngle(0);
        }

        this.player.body.velocity.normalize().scale(this.playerSpeed);

        if(this.player.body.velocity.x != 0 || this.player.body.velocity.y != 0){
            this.player.play('cat_run',true);
        }else{
            this.player.play('cat_idle',true);
        }
    }
}
