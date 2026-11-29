/// <reference path="./types/index.d.ts" />

class GameScene extends Phaser.Scene{
    init(){
        this.playerSpeed = 200;

        this.stats = { hp: 100, maxHp: 100, xp: 0, xpToLevel: 5, level: 1 };
        this.isInvulnerable = false;
        this.isTerminating = false;
        this.isPaused = false;

        this.mouseSpeed = 80;
        this.mouseHp = 20;
        this.miceCount = 1;

        this.damage = 10;
        this.attackDelay = 800;
        this.attackRange = 400;
        this.bulletSpeed = 400;

        this.magnetRange = 100;
        this.foodChance = 0.1;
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
        this.player.setDepth(1);

        this.cameras.main.startFollow(this.player);

        this.keys = this.input.keyboard.addKeys('W,A,S,D');

        this.setupSpawner();

        this.physics.add.collider(this.mice,this.mice);

        this.setupAttack();

        this.setupPickups();

        this.createUi();
        this.displayStats();

        this.music = this.sound.add('music_game',{ loop: true, volume: 0.15 });
        this.music.play();
    }

    createUi(){
        this.xpBarBg = this.add.rectangle(10,10,880,14,0x1f2d3a).setOrigin(0,0);
        this.xpBarBg.setScrollFactor(0).setDepth(10);

        this.xpBar = this.add.rectangle(10,10,0,14,0x3fc5d6).setOrigin(0,0);
        this.xpBar.setScrollFactor(0).setDepth(10);

        this.levelText = this.add.text(900,6,'LV 1',{
            fontFamily: 'Arial',
            fontSize: 20,
            color: '#FFF'
        });
        this.levelText.setScrollFactor(0).setDepth(10);

        this.heartText = this.add.text(10,30,'♥',{
            fontFamily: 'Arial',
            fontSize: 22,
            color: '#e53935'
        });
        this.heartText.setScrollFactor(0).setDepth(10);

        this.hpBarBg = this.add.rectangle(36,34,200,16,0x1f2d3a).setOrigin(0,0);
        this.hpBarBg.setScrollFactor(0).setDepth(10);

        this.hpBar = this.add.rectangle(36,34,200,16,0xe53935).setOrigin(0,0);
        this.hpBar.setScrollFactor(0).setDepth(10);

        this.hpText = this.add.text(246,32,'100/100',{
            fontFamily: 'Arial',
            fontSize: 16,
            color: '#FFF'
        });
        this.hpText.setScrollFactor(0).setDepth(10);
    }

    displayStats(){
        this.hpBar.setSize(200 * this.stats.hp / this.stats.maxHp,16);
        this.hpText.setText(`${this.stats.hp}/${this.stats.maxHp}`);

        this.xpBar.setSize(880 * this.stats.xp / this.stats.xpToLevel,14);
        this.levelText.setText(`LV ${this.stats.level}`);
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
        mouse.setData('hp',this.mouseHp);
        mouse.setData('isDead',false);

        // random variation to avoid bunching up
        mouse.setData('speed',this.mouseSpeed * Phaser.Math.RND.realInRange(0.8,1.2));
        mouse.setData('offsetX',Phaser.Math.RND.between(-40,40));
        mouse.setData('offsetY',Phaser.Math.RND.between(-40,40));
    }

    setupAttack(){
        this.bullets = this.physics.add.group();

        this.attackEvent = this.time.addEvent({
            delay: this.attackDelay,
            repeat: -1,
            callback: () => this.shoot()
        });

        this.physics.add.overlap(this.bullets,this.mice,(bullet,mouse) => this.hitMouse(bullet,mouse));
    }

    shoot(){
        let target = null;
        let minDistance = this.attackRange;

        Phaser.Actions.Call(this.mice.getChildren(), (mouse) => {
            if(mouse.getData('isDead')){
                return;
            }
            const distance = Phaser.Math.Distance.Between(mouse.x,mouse.y,this.player.x,this.player.y);
            if(distance < minDistance){
                minDistance = distance;
                target = mouse;
            }
        });

        if(!target){
            return;
        }

        const bullet = this.add.circle(this.player.x,this.player.y,5,0xffffff);
        this.physics.add.existing(bullet);
        this.bullets.add(bullet);
        this.physics.moveToObject(bullet,target,this.bulletSpeed);

        this.time.addEvent({
            delay: 1500,
            repeat: 0,
            callback: () => bullet.destroy()
        });
    }

    hitMouse(bullet,mouse){
        if(mouse.getData('isDead')){
            return;
        }
        bullet.destroy();

        mouse.setData('hp',mouse.getData('hp') - this.damage);
        this.sound.play('enemy_hit',{ volume: 0.5 });

        if(mouse.getData('hp') <= 0){
            this.killMouse(mouse);
            return;
        }

        mouse.play('mouse_damage');
        mouse.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
            mouse.play('mouse_run');
        });
    }

    killMouse(mouse){
        mouse.setData('isDead',true);
        this.tweens.killTweensOf(mouse);
        mouse.body.setVelocity(0,0);
        mouse.body.enable = false;
        mouse.setAlpha(0.5);

        this.dropLoot(mouse.x,mouse.y);

        mouse.play('mouse_die');
        mouse.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
            mouse.destroy();
        });
    }

    setupPickups(){
        this.xpGems = this.physics.add.group();
        this.foods = this.physics.add.group();

        this.physics.add.overlap(this.player,this.xpGems,(player,gem) => this.collectXp(gem));
        this.physics.add.overlap(this.player,this.foods,(player,food) => this.collectFood(food));
    }

    dropLoot(x,y){
        const gem = this.add.circle(x,y,7,0x76ff03);
        gem.setStrokeStyle(2,0x0b3d0b);
        this.physics.add.existing(gem);
        this.xpGems.add(gem);

        if(Phaser.Math.RND.frac() < this.foodChance){
            const food = this.add.sprite(x + 20,y,'food',Phaser.Math.RND.between(0,29));
            food.setScale(2);
            this.physics.add.existing(food);
            this.foods.add(food);
        }
    }

    collectXp(gem){
        gem.destroy();
        this.sound.play('xp_pickup',{ volume: 0.3 });

        this.stats.xp++;

        if(this.stats.xp >= this.stats.xpToLevel){
            this.levelUp();
        }

        this.displayStats();
    }

    collectFood(food){
        food.destroy();
        this.sound.play('heal',{ volume: 0.5 });

        this.stats.hp = Math.min(this.stats.hp + 20,this.stats.maxHp);

        this.displayStats();
    }

    levelUp(){
        this.stats.level++;
        this.stats.xp -= this.stats.xpToLevel;
        this.stats.xpToLevel += 5;

        this.sound.play('level_up',{ volume: 0.5 });

        this.showUpgrades();
    }

    showUpgrades(){
        this.isPaused = true;
        this.physics.pause();
        this.time.paused = true;
        this.tweens.pauseAll();

        const upgrades = [
            { text: '+10 sebzés', apply: () => this.damage += 10 },
            { text: 'Gyorsabb lövés', apply: () => {
                this.attackDelay = Math.max(200,this.attackDelay - 100);
                this.attackEvent.delay = this.attackDelay;
            }},
            { text: '+20 max HP', apply: () => {
                this.stats.maxHp += 20;
                this.stats.hp += 20;
            }},
            { text: 'Gyorsabb futás', apply: () => this.playerSpeed += 30 }
        ];

        const choices = Phaser.Utils.Array.Shuffle(upgrades).slice(0,3);

        this.upgradeUi = [];

        const overlay = this.add.rectangle(0,0,960,540,0x000000,0.6).setOrigin(0,0);
        this.upgradeUi.push(overlay);

        const title = this.add.text(480,150,'LEVEL UP! Válassz:',{
            fontFamily: 'Arial',
            fontSize: 36,
            color: '#3fc5d6'
        }).setOrigin(0.5,0.5);
        this.upgradeUi.push(title);

        for (let i = 0; i < choices.length; i++) {
            const button = this.add.rectangle(240 + i * 240,280,200,80,0x1f2d3a).setInteractive();
            const buttonText = this.add.text(button.x,button.y,choices[i].text,{
                fontFamily: 'Arial',
                fontSize: 22,
                color: '#FFF'
            }).setOrigin(0.5,0.5);

            button.on(Phaser.Input.Events.POINTER_DOWN, () => this.pickUpgrade(choices[i]));

            this.upgradeUi.push(button,buttonText);
        }

        Phaser.Actions.Call(this.upgradeUi, (obj) => {
            obj.setScrollFactor(0).setDepth(20);
        });
    }

    pickUpgrade(upgrade){
        upgrade.apply();
        this.displayStats();

        Phaser.Actions.Call(this.upgradeUi, (obj) => obj.destroy());

        this.isPaused = false;
        this.physics.resume();
        this.time.paused = false;
        this.tweens.resumeAll();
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
                if(!mouse.getData('isDead') && Phaser.Math.Distance.Between(mouse.x,mouse.y,this.player.x,this.player.y) < 50){
                    this.hitPlayer();
                }
            }
        });

        this.time.addEvent({
            delay: 1000,
            repeat: 0,
            callback: () => {
                if(mouse.active){
                    mouse.setData('canAttack',true);
                }
            }
        });
    }

    hitPlayer(){
        if(this.isInvulnerable || this.isTerminating){
            return;
        }
        this.isInvulnerable = true;

        this.stats.hp -= 10;

        if(this.stats.hp <= 0){
            this.stats.hp = 0;
            this.displayStats();
            this.gameOver();
            return;
        }

        this.displayStats();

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

    gameOver(){
        this.isTerminating = true;

        this.time.removeAllEvents();

        this.music.stop();
        this.sound.play('game_over');

        this.player.body.setVelocity(0,0);
        this.player.setAlpha(1);
        this.player.setAngle(0);
        this.player.play('cat_die');

        Phaser.Actions.Call(this.mice.getChildren(), (mouse) => {
            mouse.body.setVelocity(0,0);
            mouse.stop();
        });

        this.cameras.main.shake(500);

        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.SHAKE_COMPLETE, () => {
            this.cameras.main.fadeOut(1000);
        });

        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.scene.start('home');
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

        this.anims.create({
            key:'mouse_damage',
            frames: this.anims.generateFrameNames('mouse_damage',{
                frames:[0,1,2,3]
            }),
            frameRate:12
        });

        this.anims.create({
            key:'mouse_die',
            frames: this.anims.generateFrameNames('mouse_die',{
                frames:[0,1,2,3,4,5]
            }),
            frameRate:10
        });

        this.anims.create({
            key:'cat_die',
            frames: this.anims.generateFrameNames('cat_die',{
                frames:[0,1,2,3,4,5,6]
            }),
            frameRate:8
        });
    }

    update(){
        if(this.isTerminating || this.isPaused){
            return;
        }

        Phaser.Actions.Call(this.xpGems.getChildren(), (gem) => {
            if(Phaser.Math.Distance.Between(gem.x,gem.y,this.player.x,this.player.y) < this.magnetRange){
                this.physics.moveToObject(gem,this.player,300);
            }
        });

        Phaser.Actions.Call(this.mice.getChildren(), (mouse) => {
            if(mouse.getData('isDead')){
                return;
            }

            const distance = Phaser.Math.Distance.Between(mouse.x,mouse.y,this.player.x,this.player.y);

            if(distance > 45){
                this.physics.moveTo(mouse,
                    this.player.x + mouse.getData('offsetX'),
                    this.player.y + mouse.getData('offsetY'),
                    mouse.getData('speed'));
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
