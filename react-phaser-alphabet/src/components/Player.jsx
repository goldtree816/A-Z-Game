//player


// import React, { useEffect, useRef } from "react";
// import Phaser from "phaser";

// const Player = () => {
//   const gameRef = useRef(null);

//   useEffect(() => {
//     let player;
//     let cursors;

//     const preload = function () {
//       this.load.spritesheet("player", "src/assets/player/player.png", {
//         frameWidth: 32,
//         frameHeight: 48,
//       });
//     };

//     const create = function () {
//       // Player
//       player = this.physics.add.sprite(100, 450, "player");
//     //  player.setGravityY(300);
//       //player.setBounce(0.2);
//       player.setCollideWorldBounds(true);
        

//       // Animations
//       this.anims.create({
//         key: "left",
//         frames: this.anims.generateFrameNumbers("player", { start: 0, end: 3 }),
//         frameRate: 10,
//         repeat: -1,
//       });

//       this.anims.create({
//         key: "turn",
//         frames: [{ key: "player", frame: 4 }],
//         frameRate: 20,
//       });

//       this.anims.create({
//         key: "right",
//         frames: this.anims.generateFrameNumbers("player", { start: 5, end: 8 }),
//         frameRate: 10,
//         repeat: -1,
//       });

//       cursors = this.input.keyboard.createCursorKeys();
//     };

//     const update = function () {
//       const speed = 160;

//       player.setVelocityY(0);

//       if (cursors.left.isDown) {
//         player.setVelocityX(-speed);
//         player.anims.play("left", true);
//       } else if (cursors.right.isDown) {
//         player.setVelocityX(speed);
//         player.anims.play("right", true);
//       } else {
//         player.setVelocityX(0);
//         player.anims.play("turn");
//       }


//       if (cursors.up.isDown) {
//     player.setVelocityY(-speed);
//   } else if (cursors.down.isDown) {
//     player.setVelocityY(speed);
//   }
    
//       // Idle if no key pressed
//       if (
//         !cursors.left.isDown &&
//         !cursors.right.isDown &&
//         !cursors.up.isDown &&
//         !cursors.down.isDown
//       ) {
//         player.anims.play("turn");
//       }
//     };

//     const config = {
//       type: Phaser.AUTO,
//       width: 800,
//       height: 600,
//       physics: {
//         default: "arcade",
//         arcade: {
//           gravity: { y: 0 },
//           debug: false,
//         },
//       },
//       scene: {
//         preload,
//         create,
//         update,
//       },
//       parent: gameRef.current,
//     };

//     const game = new Phaser.Game(config);

//     return () => {
//       game.destroy(true);
//     };
//   }, []);

//   return <div ref={gameRef} />;
// };

// export default Player;


//--------------------------------------------------------------------------

import React, { useEffect, useRef } from "react";
import Phaser from "phaser";

const Player = () => {
  const gameRef = useRef(null);

  useEffect(() => {
    if (gameRef.current) return;

    class LetterScene extends Phaser.Scene {
      constructor() {
        super("LetterScene");
        this.letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
        this.currentIndex = 0;
        this.clickCount = 0;
        this.maxRepeats = 5;
        this.letterSprites = [];
        this.score = 0;
        this.isRewarding = false;
      }

      preload() {
        // Load letters, sounds, rewards (your existing preload logic stays)
        this.load.spritesheet("player", "src/assets/player/player.png", {
          frameWidth: 32,
          frameHeight: 48,
        });
      }

      create() {
        // 🎮 Player
        this.player = this.physics.add.sprite(
          this.scale.width / 2,
          this.scale.height - 50,
          "player"
        );
        this.player.setCollideWorldBounds(true);

        // Animations
        this.anims.create({
          key: "left",
          frames: this.anims.generateFrameNumbers("player", { start: 0, end: 3 }),
          frameRate: 10,
          repeat: -1,
        });
        this.anims.create({
          key: "turn",
          frames: [{ key: "player", frame: 4 }],
          frameRate: 20,
        });
        this.anims.create({
          key: "right",
          frames: this.anims.generateFrameNumbers("player", { start: 5, end: 8 }),
          frameRate: 10,
          repeat: -1,
        });

        this.cursors = this.input.keyboard.createCursorKeys();

        // Score text
        this.scoreText = this.add.text(16, 16, "Score: 0", {
          fontSize: "24px",
          fill: "#ffffff",
        });

        // Spawn first letter
        this.spawnLetter();
      }

      update() {
        const speed = 160;

        // Reset velocity
        this.player.setVelocity(0);

        if (this.cursors.left.isDown) {
          this.player.setVelocityX(-speed);
          this.player.anims.play("left", true);
        } else if (this.cursors.right.isDown) {
          this.player.setVelocityX(speed);
          this.player.anims.play("right", true);
        }

        if (this.cursors.up.isDown) {
          this.player.setVelocityY(-speed);
        } else if (this.cursors.down.isDown) {
          this.player.setVelocityY(speed);
        }

        if (
          !this.cursors.left.isDown &&
          !this.cursors.right.isDown &&
          !this.cursors.up.isDown &&
          !this.cursors.down.isDown
        ) {
          this.player.anims.play("turn");
        }
      }

      spawnLetter() {
        const letter = this.letters[this.currentIndex];
        this.letterSprites.forEach((sprite) => sprite.destroy());
        this.letterSprites = [];

        const spacing = this.scale.width / (this.maxRepeats + 1);
        const y = Phaser.Math.Between(100, this.scale.height / 2);

        for (let i = 0; i < this.maxRepeats; i++) {
          const x = spacing * (i + 1);

          const letterImage = this.physics.add
            .image(x, y, letter)
            .setScale(0.2)
            .setBounce(1)
            .setCollideWorldBounds(true)
            .setVelocity(
              Phaser.Math.Between(-100, 100),
              Phaser.Math.Between(-100, 100)
            );

          letterImage.letterKey = letter;
          this.letterSprites.push(letterImage);

          // ✅ Enable overlap with player
          this.physics.add.overlap(
            this.player,
            letterImage,
            () => this.collectLetter(letterImage),
            null,
            this
          );
        }
      }

      collectLetter(letterSprite) {
        letterSprite.destroy();
        this.letterSprites = this.letterSprites.filter(
          (s) => s !== letterSprite
        );

        this.score += 10;
        this.scoreText.setText("Score: " + this.score);
      }
    }

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a1a1a",
      parent: "phaser-container",
      scene: LetterScene,
      physics: {
        default: "arcade",
        arcade: {
          debug: false,
        },
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return <div id="phaser-container" style={{ width: "100%", height: "100vh" }} />;
};

export default Player;
