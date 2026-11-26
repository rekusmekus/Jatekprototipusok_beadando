/// <reference path="./types/index.d.ts" />

class GameScene extends Phaser.Scene{
    init(){

    }

    create(){
        this.bg = this.add.tileSprite(0,0,960,540,'grass',56).setOrigin(0,0);
    }

    update(){

    }
}
