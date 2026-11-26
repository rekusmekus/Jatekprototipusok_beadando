/// <reference path="./types/index.d.ts" />

class GameScene extends Phaser.Scene{
    init(){
        this.playerSpeed = 200;

        this.stats = { hp: 100 };
        this.isInvulnerable = false;

        this.mouseSpeed = 80;
        this.miceCount = 1;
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

        this.setupSpawner();

        this.physics.add.collider(this.mice,this.mice);
    }

    setupSpawner(){
        this.mice = this.physics.add.group();

        this.time.addEvent({
            delay: 1000,
            repeat: -1,
            callback: () => {
                for (let i = 0; i < this.miceCount; i++) {
                    this.spawnMouse();
                }
            }
        });

        this.time.addEvent({
            delay: 15000,
            repeat: -1,
            callback: () => {
                this.miceCount++;
            }
        });
    }

    spawnMouse(){
        if(this.mice.countActive() >= 60){
            return;
        }

        const x = Phaser.Math.Clamp(this.player.x + Phaser.Math.RND.pick([-560, 560]), 0, 1920);
        const y = Phaser.Math.Clamp(this.player.y + Phaser.Math.RND.between(-320, 320), 0, 1080);

        const mouse = this.add.sprite(x,y,'mouse_run',0);
        mouse.setScale(2);
        this.physics.add.existing(mouse);
        this.mice.add(mouse);
        mouse.body.setSize(20,12);
        mouse.play('mouse_run');
        mouse.setData('canAttack',true);
    }

    mouseAttack(mouse){
        mouse.setData('canAttack',false);
        mouse.setFlipX(this.player.x < mouse.x);

        this.tweens.add({
            targets: mouse,
            x: mouse.x + (this.player.x - mouse.x) * 0.5,
            y: mouse.y + (this.player.y - mouse.y) * 0.5,
            duration: 100,
            yoyo: true,
            onYoyo: () => {
                if(Phaser.Math.Distance.Between(mouse.x,mouse.y,this.player.x,this.player.y) < 50){
                    this.hitPlayer();
                }
            }
        });

        this.time.addEvent({
            delay: 1000,
            repeat: 0,
            callback: () => mouse.setData('canAttack',true)
        });
    }

    hitPlayer(){
        if(this.isInvulnerable){
            return;
        }
        this.isInvulnerable = true;

        this.stats.hp -= 10;
        console.log(this.stats);

        this.sound.play('player_hit');
        this.player.setTint(0xff6666);

        this.tweens.add({
            targets: this.player,
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: 4,
            onComplete: () => {
                this.player.setAlpha(1);
                this.player.clearTint();
                this.isInvulnerable = false;
            }
        });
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

        this.anims.create({
            key:'mouse_run',
            frames: this.anims.generateFrameNames('mouse_run',{
                frames:[0,1,2,3,4,5]
            }),
            frameRate:12,
            repeat:-1
        });
    }

    update(){
        Phaser.Actions.Call(this.mice.getChildren(), (mouse) => {
            const distance = Phaser.Math.Distance.Between(mouse.x,mouse.y,this.player.x,this.player.y);

            if(distance > 45){
                this.physics.moveToObject(mouse,this.player,this.mouseSpeed);
                mouse.setFlipX(mouse.body.velocity.x < 0);
            }else{
                mouse.body.setVelocity(0,0);

                if(mouse.getData('canAttack')){
                    this.mouseAttack(mouse);
                }
            }
        });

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
