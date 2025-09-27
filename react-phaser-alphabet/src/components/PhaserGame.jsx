

import React, { useEffect, useRef } from "react";
import Phaser from "phaser";

const PhaserGame = () => {
  const gameRef = useRef(null);

  useEffect(() => {
    if (gameRef.current) return;

    class LetterScene extends Phaser.Scene {
      constructor() {
        super("LetterScene");
        this.letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
        this.currentLetterIndex = 0;
        this.clickCount = 0;
        this.maxRepeats = 5;
        this.letterSprites = [];
        this.score = 0;
        this.isRewarding = false;

        this.rewardNameMap = {
          A: "Apple", B: "Ball to Play", C: "Cuddly Cat", D: "Dog", E: "Egg",
          F: "Shiny Fish", G: "Juicy Grapes", H: "Cool Hat", I: "Sweet Ice cream", J: "Water Jug",
          K: "Playing Kite", L: "Roaring Lion", M: "Yummy Mango", N: "Birds Nest", O: "Tasty Orange",
          P: "Beautiful Peacock", Q: "Crown from the Queen", R: "Hopping Rabbit", S: "Warm Sun Shine", T: "Red Tomatoes",
          U: "Colorful Umbrella", V: "Stringed Violin", W: "Shining Watch", X: "Musical Xylophone", Y: "Ride on Yatch",
          Z: "Stripped Zebra",
        };
      }

      preload() {
        // 🔹 Load player sprite
        this.load.spritesheet(
          "player",
          new URL("../assets/player/player.png", import.meta.url).href,
          { frameWidth: 32, frameHeight: 48 }
        );

        // 🔹 Load letters
        const letterImages = import.meta.glob("../assets/letters/*.png", { eager: true });
        this.letterMap = {};
        for (const path in letterImages) {
          const match = path.match(/\/([A-Z])\.png$/);
          if (match) {
            const letter = match[1];
            this.letterMap[letter] = letterImages[path].default;
            this.load.image(letter, this.letterMap[letter]);
          }
        }

        // 🔹 Load letter sounds
        const letterSounds = import.meta.glob("../assets/sounds/*.mp3", { eager: true });
        this.soundMap = {};
        for (const path in letterSounds) {
          const match = path.match(/\/([A-Z])\.mp3$/);
          if (match) {
            const letter = match[1];
            this.soundMap[letter] = letterSounds[path].default;
            this.load.audio(letter, this.soundMap[letter]);
          }
        }

        // 🔹 Load rewards
        const rewardImages = import.meta.glob("../assets/rewards/*.png", { eager: true });
        this.rewardImageMap = {};
        for (const path in rewardImages) {
          const match = path.match(/\/([A-Z])\.png$/);
          if (match) {
            const letter = match[1];
            this.rewardImageMap[letter] = rewardImages[path].default;
            this.load.image(`reward_${letter}`, this.rewardImageMap[letter]);
          }
        }

        const rewardSounds = import.meta.glob("../assets/sounds/rewards/*.mp3", { eager: true });
        this.rewardSoundMap = {};
        for (const path in rewardSounds) {
          const match = path.match(/\/([A-Z])\.mp3$/);
          if (match) {
            const letter = match[1];
            this.rewardSoundMap[letter] = rewardSounds[path].default;
            this.load.audio(`reward_${letter}`, this.rewardSoundMap[letter]);
          }
        }

        // 🔹 Background music
        this.load.audio("bgm", new URL("../assets/sounds/bgm.mp3", import.meta.url).href);
      }

      create() {
        // 🎵 Background music
        this.backgroundMusic = this.sound.add("bgm", { loop: true, volume: 0.2 });
        this.backgroundMusic.play();

        // 🎮 Player
        this.player = this.physics.add.sprite(this.scale.width / 2, this.scale.height - 50, "player");
        this.player.setCollideWorldBounds(true);

        // 🔹 Player animations
        this.anims.create({
          key: "idle",
          frames: [{ key: "player", frame: 0 }],
          frameRate: 1,
          repeat: -1,
        });
        this.anims.create({
          key: "walk",
          frames: this.anims.generateFrameNumbers("player", { start: 1, end: 4 }),
          frameRate: 10,
          repeat: -1,
        });
        this.player.play("idle");

        // 🔹 Keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();

        // 🔹 Score text
        this.scoreText = this.add.text(16, 16, "Score: 0", { fontSize: "24px", fill: "#ffffff" });

        // Spawn first letter
        this.spawnCurrentLetter();
      }

      update() {
        if (!this.player || !this.cursors) return;
        const speed = 160;
        let moving = false;

        this.player.setVelocity(0);

        if (this.cursors.left.isDown) {
          this.player.setVelocityX(-speed);
          this.player.setFlipX(false);
          moving = true;
        } else if (this.cursors.right.isDown) {
          this.player.setVelocityX(speed);
          this.player.setFlipX(true);
          moving = true;
        }

        if (this.cursors.up.isDown) {
          this.player.setVelocityY(-speed);
          moving = true;
        } else if (this.cursors.down.isDown) {
          this.player.setVelocityY(speed);
          moving = true;
        }

        this.player.play(moving ? "walk" : "idle", true);
      }

      spawnCurrentLetter() {
        this.letterSprites.forEach((sprite) => sprite.destroy());
        this.letterSprites = [];
        this.clickCount = 0;

        if (this.currentLetterIndex >= this.letters.length) return;

        const letter = this.letters[this.currentLetterIndex];
        const spacing = this.scale.width / (this.maxRepeats + 1);
        const y = Phaser.Math.Between(100, this.scale.height / 2);

        for (let i = 0; i < this.maxRepeats; i++) {
          const x = spacing * (i + 1);
          const letterImage = this.physics.add.image(x, y, letter)
            .setScale(0.2)
            .setBounce(1)
            .setCollideWorldBounds(true)
            .setVelocity(
              Phaser.Math.Between(-100, 100),
              Phaser.Math.Between(-100, 100)
            );

          letterImage.letterKey = letter;
          this.letterSprites.push(letterImage);

          this.physics.add.overlap(this.player, letterImage, () => this.collectLetter(letterImage), null, this);
        }
      }

      collectLetter(letterSprite) {
        if (!letterSprite.active) return;

        letterSprite.destroy();
        this.letterSprites = this.letterSprites.filter((s) => s !== letterSprite);

        // 🔊 Letter sound
        this.sound.play(letterSprite.letterKey);

        this.score += 10;
        this.scoreText.setText("Score: " + this.score);

        this.clickCount++;

        if (this.clickCount >= this.maxRepeats && !this.isRewarding) {
          this.isRewarding = true;
          this.showLetterReward(letterSprite.letterKey);
        }
      }

      showLetterReward(letter) {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        const rewardKey = `reward_${letter}`;

        // 🔊 Reward sound + dim background
        this.tweens.add({
          targets: this.backgroundMusic,
          volume: 0.1,
          duration: 500,
          onComplete: () => this.sound.play(rewardKey, { volume: 0.5 }),
        });

        const rewardImage = this.add.image(centerX, centerY, rewardKey).setScale(0.5).setAlpha(0);
        this.tweens.add({ targets: rewardImage, alpha: 1, duration: 800 });

        const rewardText = this.add.text(centerX, centerY + 120, `✨ You got a ${this.rewardNameMap[letter]}! ✨`, {
          fontSize: "28px",
          color: "#ffff00",
          fontStyle: "bold",
          stroke: "#ffcc00",
          strokeThickness: 4,
          shadow: { fill: true, color: "#ffaa00", blur: 10 },
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({ targets: rewardText, alpha: 1, duration: 800 });
        this.tweens.add({
          targets: rewardText,
          alpha: { from: 1, to: 0.5 },
          duration: 1000,
          yoyo: true,
          repeat: -1,
          delay: 800,
        });

        this.time.delayedCall(3000, () => {
          rewardImage.destroy();
          rewardText.destroy();

          this.currentLetterIndex++;
          this.isRewarding = false;

          if (this.currentLetterIndex < this.letters.length) {
            this.spawnCurrentLetter();
          } else {
            this.showFinalCelebration();
          }

          // Restore bg music volume
          this.tweens.add({ targets: this.backgroundMusic, volume: 0.2, duration: 500 });
        });
      }

      showFinalCelebration() {
        this.add.text(
          this.scale.width / 2,
          this.scale.height / 2,
          "🎊 You collected all letters! 🎊",
          { fontSize: "32px", color: "#00ff00", fontStyle: "bold" }
        ).setOrigin(0.5);
      }
    }

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a1a1a",
      parent: "phaser-container",
      scene: LetterScene,
      physics: { default: "arcade", arcade: { debug: false } },
      scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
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

export default PhaserGame;
