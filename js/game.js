/// <reference path="./types/index.d.ts" />


const loadingScene = new LoadingScene('loading');
const homeScene = new HomeScene('home');
const gameScene = new GameScene('game');


const game = new Phaser.Game({
    width: 960,
    height: 540,
    scene: [loadingScene,homeScene,gameScene],
    physics:{
        default:'arcade',
        arcade: {
            debug:false
        }
    }
})
