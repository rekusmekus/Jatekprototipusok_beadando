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

        this.xpGain = 1;
    }

    create(){
        
        this.bg = this.add.tileSprite(0,0,1920,1080,'grass',56).setOrigin(0,0);

        this.createDecorations();

        this.physics.world.setBounds(0,0,1920,1080);
        this.cameras.main.setBounds(0,0,1920,1080);

        this.createAnimations();

        this.setupDragMovement();

        this.player = this.add.sprite(960,540,'cat_idle',0);
        this.player.setScale(2);
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.player.play('cat_idle');
        this.player.setDepth(1);

        this.cameras.main.startFollow(this.player);

        this.keys = this.input.keyboard.addKeys('W,A,S,D');

        this.setupSpawner();

        this.physics.add.collider(this.enemies,this.enemies);

        this.setupAttack();

        this.setupPickups();

        this.createUi();
        this.displayStats();

        this.music = this.sound.add('music_game',{ loop: true, volume: 0.15 });
        this.music.play();
       
    }

    createDecorations(){
        const grassFrames = [52,100,102,104,152,154,200];

        const grassVariation = 600;
        for (let i = 0; i < grassVariation; i++) {
            const x = Phaser.Math.RND.between(0,119) * 16;
            const y = Phaser.Math.RND.between(0,67) * 16;
            this.add.image(x,y,'grass',Phaser.Math.RND.pick(grassFrames)).setOrigin(0,0);
        }

        const decorFrames = [286,290,300,301,302,303,305,306,316,317,325,326,327,337,338];

        const decorVariation = 70;
        for (let i = 0; i < decorVariation; i++) {
            const x = Phaser.Math.RND.between(0,1920);
            const y = Phaser.Math.RND.between(0,1080);
            this.add.image(x,y,'grass',Phaser.Math.RND.pick(decorFrames)).setScale(2);
        }
    }






   createUi() {
        const leftX = 20;
        const rightX = 940;
        const totalW = rightX - leftX; // 920px

        // 1. Felső XP-sáv (pontosan a bal és jobb panel szélei között)
        const xpY = 16;
        const xpH = 14;
        this.add.rectangle(leftX, xpY + 2, totalW, xpH, 0x0b170a)
            .setOrigin(0, 0).setScrollFactor(0).setDepth(10);
        this.xpBarBg = this.add.rectangle(leftX, xpY, totalW, xpH, 0x162b14)
            .setOrigin(0, 0).setStrokeStyle(2, 0xf2be49)
            .setScrollFactor(0).setDepth(10);

        this.xpMaxWidth = totalW - 6;
        this.xpBar = this.add.rectangle(leftX + 3, xpY + xpH / 2, 0, xpH - 6, 0x3fc5d6)
            .setOrigin(0, 0.5).setScrollFactor(0).setDepth(11);

        // 2. Kompakt HP-panel bal felül
        const hudY = 36;
        const hudH = 30;
        const hpW = 240;

        this.add.rectangle(leftX, hudY + 2, hpW, hudH, 0x0b170a)
            .setOrigin(0, 0).setScrollFactor(0).setDepth(10);
        this.add.rectangle(leftX, hudY, hpW, hudH, 0x1b3b18, 0.95)
            .setOrigin(0, 0).setStrokeStyle(2, 0xf2be49)
            .setScrollFactor(0).setDepth(10);

        this.heartText = this.add.text(leftX + 16, hudY + hudH / 2, '♥', {
            fontFamily: 'monospace',
            fontSize: '18px',
            color: '#ff5252',
            stroke: '#10240e',
            strokeThickness: 3
        }).setOrigin(0.5).setScrollFactor(0).setDepth(11);

        this.hpMaxWidth = 110;
        this.hpBarBg = this.add.rectangle(leftX + 30, hudY + hudH / 2, this.hpMaxWidth, 14, 0x10240e)
            .setOrigin(0, 0.5).setScrollFactor(0).setDepth(11);
        this.hpBar = this.add.rectangle(leftX + 30, hudY + hudH / 2, this.hpMaxWidth, 14, 0xe53935)
            .setOrigin(0, 0.5).setScrollFactor(0).setDepth(11);

        this.hpText = this.add.text(leftX + hpW - 10, hudY + hudH / 2, '100/100', {
            fontFamily: 'monospace',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#fff6d6',
            stroke: '#10240e',
            strokeThickness: 3
        }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(11);

        // 3. Kompakt LV jelvény jobb felül
        const lvW = 84;
        const lvX = rightX - lvW;

        this.add.rectangle(lvX, hudY + 2, lvW, hudH, 0x0b170a)
            .setOrigin(0, 0).setScrollFactor(0).setDepth(10);
        this.add.rectangle(lvX, hudY, lvW, hudH, 0x1b3b18, 0.96)
            .setOrigin(0, 0).setStrokeStyle(2, 0xf2be49)
            .setScrollFactor(0).setDepth(10);

        this.levelText = this.add.text(lvX + lvW / 2, hudY + hudH / 2, 'LV 1', {
            fontFamily: 'monospace',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#ffcf5c',
            stroke: '#10240e',
            strokeThickness: 3
        }).setOrigin(0.5).setScrollFactor(0).setDepth(11);
    }

    displayStats() {
        if (this.hpText) {
            this.hpText.setText(`${this.stats.hp}/${this.stats.maxHp}`);
        }
        if (this.hpBar) {
            const hpRatio = Phaser.Math.Clamp(this.stats.hp / this.stats.maxHp, 0, 1);
            this.hpBar.width = (this.hpMaxWidth || 110) * hpRatio;
        }
        if (this.xpBar && this.stats.xpToLevel > 0) {
            const xpRatio = Phaser.Math.Clamp(this.stats.xp / this.stats.xpToLevel, 0, 1);
            this.xpBar.width = (this.xpMaxWidth || 914) * xpRatio;
        }
        if (this.levelText) {
            this.levelText.setText(`LV ${this.stats.level}`);
        }
    }




    setupSpawner(){
        this.enemies = this.physics.add.group();

        this.spawnEvent = this.time.addEvent({
            delay: 1000,
            repeat: -1,
            callback: () => {
                for (let i = 0; i < this.miceCount; i++) {
                    if(this.stats.level >= 3 && Phaser.Math.RND.frac() < 0.3){
                        continue;
                    }
                    this.spawnEnemy('mouse');
                }

                if(this.stats.level >= 3 && Phaser.Math.RND.frac() < 0.25){
                    this.spawnEnemy('vacuum');
                }

                if(this.stats.level >= 5 && Phaser.Math.RND.frac() < 0.3){
                    this.spawnEnemy('dog');
                }
            }
        });

        this.waveEvent = this.time.addEvent({
            delay: 15000,
            repeat: -1,
            callback: () => {
                this.miceCount++;
            }
        });
    }

    spawnEnemy(type){
        if(this.enemies.countActive() >= 60){
            return;
        }

        const x = Phaser.Math.Clamp(this.player.x + Phaser.Math.RND.pick([-560, 560]), 0, 1920);
        const y = Phaser.Math.Clamp(this.player.y + Phaser.Math.RND.between(-320, 320), 0, 1080);

        let enemy;

        if(type == 'mouse'){
            enemy = this.add.sprite(x,y,'mouse_run',0);
            enemy.setScale(2);
            this.physics.add.existing(enemy);
            this.enemies.add(enemy);
            enemy.body.setSize(20,12);
            enemy.play('mouse_run');

            enemy.setData('hp',this.mouseHp);
            enemy.setData('speed',this.mouseSpeed);
            enemy.setData('damage',10);
            enemy.setData('range',45);
            enemy.setData('xp',1);
        }else if(type == 'dog'){
            enemy = this.add.sprite(x,y,'dog_walk',8);
            enemy.setScale(2);
            this.physics.add.existing(enemy);
            this.enemies.add(enemy);
            enemy.body.setSize(24,20);
            enemy.play('dog_walk');

            enemy.setData('hp',40);
            enemy.setData('speed',140);
            enemy.setData('damage',15);
            enemy.setData('range',45);
            enemy.setData('xp',2);
        }else if(type == 'wolf'){
            enemy = this.add.sprite(x,y,'wolf',45);
            enemy.setScale(1.5);
            this.physics.add.existing(enemy);
            this.enemies.add(enemy);
            enemy.body.setSize(50,20);
            enemy.play('wolf_run');

            enemy.setData('hp',30);
            enemy.setData('speed',220);
            enemy.setData('damage',10);
            enemy.setData('range',50);
            enemy.setData('xp',2);
        }else{
            enemy = this.add.sprite(x,y,'vacuum');
            enemy.setScale(2.5);
            this.physics.add.existing(enemy);
            this.enemies.add(enemy);

            enemy.setAngle(-6);
            this.tweens.add({
                targets: enemy,
                angle: 6,
                duration: 150,
                yoyo: true,
                repeat: -1
            });

            enemy.setData('hp',80);
            enemy.setData('speed',50);
            enemy.setData('damage',20);
            enemy.setData('range',60);
            enemy.setData('xp',3);
        }

        enemy.setData('type',type);
        enemy.setData('canAttack',true);
        enemy.setData('isDead',false);

        // random variation to avoid bunching up
        enemy.setData('speed',enemy.getData('speed') * Phaser.Math.RND.realInRange(0.8,1.2));
        enemy.setData('offsetX',Phaser.Math.RND.between(-40,40));
        enemy.setData('offsetY',Phaser.Math.RND.between(-40,40));

        return enemy;
    }

    setupAttack(){
        this.bullets = this.physics.add.group();

        this.attackEvent = this.time.addEvent({
            delay: this.attackDelay,
            repeat: -1,
            callback: () => this.shoot()
        });

        this.physics.add.overlap(this.bullets,this.enemies,(bullet,enemy) => this.hitEnemy(bullet,enemy));
    }

    shoot(){
        let target = null;
        let minDistance = this.attackRange;

        Phaser.Actions.Call(this.enemies.getChildren(), (enemy) => {
            if(enemy.getData('isDead')){
                return;
            }
            const distance = Phaser.Math.Distance.Between(enemy.x,enemy.y,this.player.x,this.player.y);
            if(distance < minDistance){
                minDistance = distance;
                target = enemy;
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

    setupDragMovement(){
    this.dragActive = false;
    this.dragOrigin = new Phaser.Math.Vector2(0, 0);
    this.dragVector = new Phaser.Math.Vector2(0, 0);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer) => {
        this.dragActive = true;
        this.dragOrigin.set(pointer.x, pointer.y);
        this.dragVector.set(0, 0);
    });

    this.input.on(Phaser.Input.Events.POINTER_MOVE, (pointer) => {
        if(!this.dragActive || !pointer.isDown){
            return;
        }
        const dx = pointer.x - this.dragOrigin.x;
        const dy = pointer.y - this.dragOrigin.y;
        const maxRadius = 60;
        const dist = Math.hypot(dx, dy);

        if(dist > 6){
            const clampedDist = Math.min(dist, maxRadius);
            const factor = clampedDist / maxRadius;
            this.dragVector.set((dx / dist) * factor, (dy / dist) * factor);
        }else{
            this.dragVector.set(0, 0);
        }
    });

    const stopDrag = () => {
        this.dragActive = false;
        this.dragVector.set(0, 0);
    };

    this.input.on(Phaser.Input.Events.POINTER_UP, stopDrag);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, stopDrag);
}

    hitEnemy(bullet,enemy){
        if(enemy.getData('isDead')){
            return;
        }
        bullet.destroy();

        enemy.setData('hp',enemy.getData('hp') - this.damage);
        this.sound.play('enemy_hit',{ volume: 0.5 });

        if(enemy.getData('type') == 'boss'){
            this.bossBar.setSize(600 * Math.max(enemy.getData('hp'),0) / enemy.getData('maxHp'),16);
        }

        if(enemy.getData('hp') <= 0){
            this.killEnemy(enemy);
            return;
        }

        if(enemy.getData('type') == 'mouse'){
            enemy.play('mouse_damage');
            enemy.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                enemy.play('mouse_run');
            });
        }else{
            enemy.setTint(0xff6666);
            this.time.addEvent({
                delay: 100,
                repeat: 0,
                callback: () => enemy.clearTint()
            });
        }
    }

    killEnemy(enemy){
        enemy.setData('isDead',true);
        this.tweens.killTweensOf(enemy);
        enemy.body.setVelocity(0,0);
        enemy.body.enable = false;
        enemy.setAlpha(0.5);

        this.dropLoot(enemy.x,enemy.y,enemy.getData('xp'));

        if(enemy.getData('type') == 'mouse'){
            enemy.play('mouse_die');
            enemy.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                enemy.destroy();
            });
        }else if(enemy.getData('type') == 'dog'){
            enemy.play('dog_die');
            enemy.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                enemy.destroy();
            });
        }else if(enemy.getData('type') == 'wolf'){
            enemy.play('wolf_die');
            enemy.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                enemy.destroy();
            });
        }else if(enemy.getData('type') == 'boss'){
            enemy.setAlpha(1);
            enemy.clearTint();
            enemy.setOrigin(0.5,0.5);
            enemy.play('wolf_die');
            enemy.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                enemy.destroy();
                this.victory();
            });
        }else{
            this.tweens.add({
                targets: enemy,
                alpha: 0,
                scale: 0,
                duration: 300,
                onComplete: () => enemy.destroy()
            });
        }
    }

    setupPickups(){
        this.xpGems = this.physics.add.group();
        this.foods = this.physics.add.group();

        this.physics.add.overlap(this.player,this.xpGems,(player,gem) => this.collectXp(gem));
        this.physics.add.overlap(this.player,this.foods,(player,food) => this.collectFood(food));
    }

    dropLoot(x,y,xp){
        for (let i = 0; i < xp; i++) {
            const gem = this.add.circle(x + i * 16,y,7,0x76ff03);
            gem.setStrokeStyle(2,0x0b3d0b);
            this.physics.add.existing(gem);
            this.xpGems.add(gem);
        }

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

        this.stats.xp += this.xpGain;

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

        if(this.stats.level == 10){
            this.spawnBoss();
        }

        this.showUpgrades();
    }

    spawnBoss(){
        this.spawnEvent.remove();
        this.waveEvent.remove();

        this.music.stop();
        this.music = this.sound.add('music_boss',{ loop: true, volume: 0.15 });
        this.music.play();

        const x = Phaser.Math.Clamp(this.player.x + 400, 0, 1920);

        this.boss = this.add.sprite(x,this.player.y,'wolf',45);
        this.boss.setScale(3);
        this.physics.add.existing(this.boss);
        this.enemies.add(this.boss);
        this.boss.body.setSize(50,20);
        this.boss.body.setImmovable(true);
        this.boss.body.setCollideWorldBounds(true);
        this.boss.play('wolf_run');

        this.boss.setData('type','boss');
        this.boss.setData('hp',800);
        this.boss.setData('maxHp',800);
        this.boss.setData('speed',110);
        this.boss.setData('damage',30);
        this.boss.setData('range',70);
        this.boss.setData('xp',0);
        this.boss.setData('canAttack',true);
        this.boss.setData('isDead',false);
        this.boss.setData('offsetX',0);
        this.boss.setData('offsetY',0);
        this.boss.setData('isBusy',false);
        this.boss.setData('isCharging',false);

        this.bossSkillCount = 0;

        this.time.addEvent({
            delay: 3000,
            repeat: -1,
            callback: () => this.bossSkill()
        });

        this.bossText = this.add.text(480,480,'FARKAS',{
            fontFamily: 'Arial',
            fontSize: 20,
            color: '#FFF'
        }).setOrigin(0.5,0.5);
        this.bossText.setScrollFactor(0).setDepth(10);

        this.bossBarBg = this.add.rectangle(180,500,600,16,0x1f2d3a).setOrigin(0,0);
        this.bossBarBg.setScrollFactor(0).setDepth(10);

        this.bossBar = this.add.rectangle(180,500,600,16,0x8e24aa).setOrigin(0,0);
        this.bossBar.setScrollFactor(0).setDepth(10);
    }

     showUpgrades() {
        this.isPaused = true;
        this.physics.pause();
        this.time.paused = true;
        this.tweens.pauseAll();

        const upgrades = [
            {
                text: '+10 sebzés',
                badge: '+ATK',
                desc: 'Nagyobb sebzés\naz ellenségekre',
                accent: 0xf2be49,
                apply: () => { this.damage += 10; }
            },
            {
                text: 'Gyorsabb lövés',
                badge: '+Fire',
                desc: 'Csökkenti a támadási\nidőközöket',
                accent: 0xffcf5c,
                apply: () => {
                    this.attackDelay = Math.max(200, this.attackDelay - 100);
                    this.attackEvent.delay = this.attackDelay;
                }
            },
            {
                text: '+20 max HP',
                badge: '+HP',
                desc: 'Növeli a max HP-t\nés +20 HP-t tölt vissza',
                accent: 0x66bb6a,
                apply: () => {
                    this.stats.maxHp += 20;
                    this.stats.hp += 20;
                }
            },
            {
                text: 'Gyorsabb futás',
                badge: '+SPD',
                desc: 'Gyorsabb mozgás\na pályán',
                accent: 0x80cbc4,
                apply: () => {
                    this.playerSpeed += 30;
                }
            }
        ];

        const choices = Phaser.Utils.Array.Shuffle(upgrades).slice(0, 3);
        this.upgradeUi = [];

        const overlay = this.add.rectangle(0, 0, 960, 540, 0x081207, 0.72).setOrigin(0, 0);
        this.upgradeUi.push(overlay);

        const headerW = 460;
        const headerH = 74;
        const headerX = 480;
        const headerY = 95;

        const headerShadow = this.add.rectangle(headerX, headerY + 5, headerW, headerH, 0x0b170a, 1);
        const headerBox = this.add.rectangle(headerX, headerY, headerW, headerH, 0x1b3b18, 0.96)
            .setStrokeStyle(3, 0xf2be49);

        const title = this.add.text(headerX, headerY - 10, 'LEVEL UP!', {
            fontFamily: 'monospace',
            fontSize: '28px',
            fontStyle: 'bold',
            color: '#ffcf5c',
            stroke: '#10240e',
            strokeThickness: 5
        }).setOrigin(0.5);

        const subtitle = this.add.text(headerX, headerY + 18, 'Válassz egy fejlesztést:', {
            fontFamily: 'monospace',
            fontSize: '14px',
            color: '#e8f5e9'
        }).setOrigin(0.5);

        this.upgradeUi.push(headerShadow, headerBox, title, subtitle);

        const cardW = 245;
        const cardH = 210;
        const cardY = 295;
        const gap = 36;
        const totalW = choices.length * cardW + (choices.length - 1) * gap;
        const startX = (960 - totalW) / 2 + cardW / 2;

        for (let i = 0; i < choices.length; i++) {
            const choice = choices[i];
            const cx = startX + i * (cardW + gap);

            const shadow = this.add.rectangle(cx, cardY + 6, cardW, cardH, 0x0a1409, 1);
            const card = this.add.rectangle(cx, cardY, cardW, cardH, 0x162b14, 0.96)
                .setStrokeStyle(3, 0x2f5929)
                .setInteractive({ useHandCursor: true });

            const badgeBg = this.add.rectangle(cx, cardY - 62, 86, 30, 0x22421e, 1)
                .setStrokeStyle(2, choice.accent);

            const badgeText = this.add.text(cx, cardY - 62, choice.badge, {
                fontFamily: 'monospace',
                fontSize: '15px',
                fontStyle: 'bold',
                color: '#fff6d6'
            }).setOrigin(0.5);

            const buttonText = this.add.text(cx, cardY - 10, choice.text, {
                fontFamily: 'monospace',
                fontSize: '20px',
                fontStyle: 'bold',
                color: '#fff6d6',
                stroke: '#10240e',
                strokeThickness: 4
            }).setOrigin(0.5);

            const descText = this.add.text(cx, cardY + 46, choice.desc, {
                fontFamily: 'monospace',
                fontSize: '13px',
                align: 'center',
                lineSpacing: 5,
                color: '#c8e6c9'
            }).setOrigin(0.5);

            card.on(Phaser.Input.Events.POINTER_OVER, () => {
                card.setFillStyle(0x22441e, 1);
                card.setStrokeStyle(3, 0xffcf5c);
                card.y = cardY - 4;
                shadow.y = cardY + 2;
                badgeBg.y = cardY - 66;
                badgeText.y = cardY - 66;
                buttonText.y = cardY - 14;
                descText.y = cardY + 42;
            });

            card.on(Phaser.Input.Events.POINTER_OUT, () => {
                card.setFillStyle(0x162b14, 0.96);
                card.setStrokeStyle(3, 0x2f5929);
                card.y = cardY;
                shadow.y = cardY + 6;
                badgeBg.y = cardY - 62;
                badgeText.y = cardY - 62;
                buttonText.y = cardY - 10;
                descText.y = cardY + 46;
            });

            card.on(Phaser.Input.Events.POINTER_DOWN, () => this.pickUpgrade(choice));

            this.upgradeUi.push(shadow, card, badgeBg, badgeText, buttonText, descText);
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

    enemyAttack(enemy){
        enemy.setData('canAttack',false);
        enemy.setFlipX(this.player.x < enemy.x);

        if(enemy.getData('type') == 'dog'){
            enemy.play('dog_attack');
            enemy.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                enemy.play('dog_walk');
            });
        }

        if(enemy.getData('type') == 'boss' || enemy.getData('type') == 'wolf'){
            enemy.play('wolf_attack');
            enemy.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                if(!enemy.getData('isDead')){
                    enemy.play('wolf_run');
                }
            });
        }

        this.tweens.add({
            targets: enemy,
            x: enemy.x + (this.player.x - enemy.x) * 0.5,
            y: enemy.y + (this.player.y - enemy.y) * 0.5,
            duration: 100,
            yoyo: true,
            onYoyo: () => {
                if(!enemy.getData('isDead') && Phaser.Math.Distance.Between(enemy.x,enemy.y,this.player.x,this.player.y) < enemy.getData('range') + 5){
                    this.hitPlayer(enemy.getData('damage'));
                }
            }
        });

        this.time.addEvent({
            delay: 1000,
            repeat: 0,
            callback: () => {
                if(enemy.active){
                    enemy.setData('canAttack',true);
                }
            }
        });
    }

    hitPlayer(damage){
        if(this.isInvulnerable || this.isTerminating){
            return;
        }
        this.isInvulnerable = true;

        this.stats.hp -= damage;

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
            repeat: 1,
            onComplete: () => {
                this.player.setAlpha(1);
                this.player.clearTint();
                this.isInvulnerable = false;
            }
        });
    }


    gameOver() {
    this.isTerminating = true;

    this.time.removeAllEvents();

    if (this.music) {
        this.music.stop();
    }
    this.sound.play('game_over');

    this.player.body.setVelocity(0, 0);
    this.player.setAlpha(1);
    this.player.setAngle(0);
    this.player.play('cat_die');

    Phaser.Actions.Call(this.enemies.getChildren(), (enemy) => {
        enemy.body.setVelocity(0, 0);
        enemy.stop();
    });

    const { width, height } = this.scale;
    const centerX = width / 2;
    const centerY = height / 2 - 40;

    const panelW = 420;
    const panelH = 92;

    const shadow = this.add.rectangle(centerX, centerY + 5, panelW, panelH, 0x0b170a, 1)
        .setScrollFactor(0)
        .setDepth(30);

    const panel = this.add.rectangle(centerX, centerY, panelW, panelH, 0x1b3b18, 0.96)
        .setStrokeStyle(4, 0xf2be49)
        .setScrollFactor(0)
        .setDepth(30);

    const gameOverText = this.add.text(centerX, centerY, 'GAME OVER', {
        fontFamily: 'monospace',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#ffcf5c',
        stroke: '#10240e',
        strokeThickness: 6
    }).setOrigin(0.5).setScrollFactor(0).setDepth(31);

    void shadow;
    void panel;
    void gameOverText;

    this.cameras.main.shake(500);

    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.SHAKE_COMPLETE, () => {
        this.cameras.main.fadeOut(1000);
    });

    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start('home');
    });
}

    bossSkill(){
        if(this.boss.getData('isDead') || this.boss.getData('isBusy')){
            return;
        }

        this.tweens.killTweensOf(this.boss);
        this.boss.setData('isBusy',true);
        this.boss.body.setVelocity(0,0);
        this.boss.setFlipX(this.player.x < this.boss.x);

        this.bossSkillCount++;

        if(this.bossSkillCount % 3 == 0){
            this.bossHowl();
        }else{
            this.bossCharge();
        }
    }

    bossCharge(){
        this.boss.stop();
        this.boss.setTint(0xff3333);

        this.tweens.add({
            targets: this.boss,
            alpha: 0.4,
            duration: 100,
            yoyo: true,
            repeat: 2,
            onComplete: () => {
                if(this.isTerminating){
                    return;
                }
                this.boss.setAlpha(1);
                this.boss.clearTint();
                this.boss.setFlipX(this.player.x < this.boss.x);
                this.boss.play('wolf_run');
                this.boss.setData('isCharging',true);
                const distance = Phaser.Math.Distance.Between(this.boss.x,this.boss.y,this.player.x,this.player.y);
                this.physics.moveTo(this.boss,this.player.x,this.player.y,900);

                this.time.addEvent({
                    delay: distance / 900 * 1000,
                    repeat: 0,
                    callback: () => {
                        this.boss.setData('isCharging',false);
                        this.boss.setData('isBusy',false);
                    }
                });
            }
        });
    }

    bossHowl(){
        this.boss.setOrigin(0.5,0.667);
        this.boss.play('wolf_howl');
        this.sound.play('wolf_howl',{ volume: 0.6 });
        this.cameras.main.shake(300,0.005);

        this.boss.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
            if(this.boss.getData('isDead')){
                return;
            }
            this.boss.setOrigin(0.5,0.5);
            this.boss.play('wolf_run');

            const count = Phaser.Math.RND.between(2,3);
            for (let i = 0; i < count; i++) {
                const wolf = this.spawnEnemy('wolf');
                if(wolf){
                    wolf.setPosition(
                        this.boss.x + Phaser.Math.RND.between(-80,80),
                        this.boss.y + Phaser.Math.RND.between(-80,80));
                }
            }

            this.boss.setData('isBusy',false);
        });
    }

  victory() {
        this.isTerminating = true;

        this.time.removeAllEvents();

        if (this.music) {
            this.music.stop();
        }
        this.sound.play('victory');

        this.player.body.setVelocity(0, 0);
        this.player.setAngle(0);
        this.player.play('cat_idle');

        Phaser.Actions.Call(this.enemies.getChildren(), (enemy) => {
            enemy.body.setVelocity(0, 0);
            if (enemy.anims) {
                enemy.stop();
            }
        });

        const winMessages = [
            {
                title: 'MISSION: PAWSIBLE',
                sub: 'A farkas elszaladt, az egerek meg csak bámultak. Szokásos kedd.'
            },
            {
                title: 'IM-PAW-SIBLE COMPLETED',
                sub: 'Túlélted a káoszt. Most menj és boríts le valami törékenyet jutalmul.'
            },
            {
                title: 'PURR-FECTION ACHIEVED',
                sub: 'Nulla tisztelet, maximális karmok. Most jöhet a díszpárna.'
            }
        ];

        const chosen = Phaser.Utils.Array.GetRandom(winMessages);

        const cx = 480;
        const cy = 270;
        const w = 620;
        const h = 176;

        this.add.rectangle(0, 0, 960, 540, 0x081207, 0.55)
            .setOrigin(0, 0).setScrollFactor(0).setDepth(24);

        this.add.rectangle(cx, cy + 6, w, h, 0x0b170a)
            .setScrollFactor(0).setDepth(25);

        this.add.rectangle(cx, cy, w, h, 0x1b3b18, 0.96)
            .setStrokeStyle(4, 0xf2be49).setScrollFactor(0).setDepth(25);

        this.victoryText = this.add.text(cx, cy - 36, chosen.title, {
            fontFamily: 'monospace',
            fontSize: '28px',
            fontStyle: 'bold',
            color: '#ffcf5c',
            stroke: '#10240e',
            strokeThickness: 5
        }).setOrigin(0.5).setScrollFactor(0).setDepth(26);

        this.add.text(cx, cy + 10, chosen.sub, {
            fontFamily: 'monospace',
            fontSize: '12px',
            color: '#fff6d6',
            stroke: '#10240e',
            strokeThickness: 3
        }).setOrigin(0.5).setScrollFactor(0).setDepth(26);

        this.add.text(cx, cy + 50, `LV ${this.stats.level}`, {
            fontFamily: 'monospace',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#c8e6c9'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(26);

        this.time.addEvent({
            delay: 6000,
            repeat: 0,
            callback: () => this.cameras.main.fadeOut(1000)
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

        this.anims.create({
            key:'dog_walk',
            frames: this.anims.generateFrameNames('dog_walk',{
                frames:[8,9,10,11]
            }),
            frameRate:10,
            repeat:-1
        });

        this.anims.create({
            key:'dog_attack',
            frames: this.anims.generateFrameNames('dog_attack',{
                frames:[8,9,10,11]
            }),
            frameRate:12
        });

        this.anims.create({
            key:'dog_die',
            frames: this.anims.generateFrameNames('dog_die',{
                frames:[8,9,10,11]
            }),
            frameRate:8
        });

        this.anims.create({
            key:'wolf_run',
            frames: this.anims.generateFrameNames('wolf',{
                frames:[45,46,47,48,49]
            }),
            frameRate:10,
            repeat:-1
        });

        this.anims.create({
            key:'wolf_attack',
            frames: this.anims.generateFrameNames('wolf',{
                frames:[55,56,57,58,59]
            }),
            frameRate:12
        });

        this.anims.create({
            key:'wolf_howl',
            frames: this.anims.generateFrameNames('wolf_howl',{
                frames:[15,16,17,18,18,18]
            }),
            frameRate:6
        });

        this.anims.create({
            key:'wolf_die',
            frames: this.anims.generateFrameNames('wolf',{
                frames:[5,6,7,8]
            }),
            frameRate:6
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

        Phaser.Actions.Call(this.enemies.getChildren(), (enemy) => {
            if(enemy.getData('isDead')){
                return;
            }

            const distance = Phaser.Math.Distance.Between(enemy.x,enemy.y,this.player.x,this.player.y);

            if(enemy.getData('isCharging') && distance < 100){
                this.hitPlayer(40);
            }

            if(enemy.getData('isBusy')){
                return;
            }

            if(distance > enemy.getData('range')){
                this.physics.moveTo(enemy,
                    this.player.x + enemy.getData('offsetX'),
                    this.player.y + enemy.getData('offsetY'),
                    enemy.getData('speed'));
                if(enemy.getData('type') != 'vacuum'){
                    enemy.setFlipX(enemy.body.velocity.x < 0);
                }
            }else{
                enemy.body.setVelocity(0,0);

                if(enemy.getData('canAttack')){
                    this.enemyAttack(enemy);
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

        if(this.dragActive && this.dragVector.lengthSq() > 0){
            this.player.body.setVelocity(
                this.dragVector.x * this.playerSpeed,
                this.dragVector.y * this.playerSpeed
            );
            if(Math.abs(this.dragVector.x) > 0.05){
                this.player.setFlipX(this.dragVector.x < 0);
            }
            if(Math.abs(this.dragVector.y) > 0.1){
                const tilt = this.dragVector.y < 0 ? 15 : -15;
                this.player.setAngle(this.player.flipX ? -tilt : tilt);
            }
        }

        this.player.body.velocity.normalize().scale(this.playerSpeed);

        if(this.player.body.velocity.x != 0 || this.player.body.velocity.y != 0){
            this.player.play('cat_run',true);
        }else{
            this.player.play('cat_idle',true);
        }
    }
}
