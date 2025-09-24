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
        this.currentIndex = 0;
        this.clickCount = 0;
        this.maxRepeats = 5;
        this.letterSprites = [];
        this.score = 0;
        this.isRewarding = false;

        this.rewardNameMap = {
          A: "Apple",
          B: "Ball",
          C: "Cat",
          D: "Dog",
          E: "Egg",
          F: "Fish",
          G: "Grapes",
          H: "Hat",
          I: "Ice cream",
          J: "Jug",
          K: "Kite",
          L: "Lion",
          M: "Mango",
          N: "Nest",
          O: "Orange",
          P: "Peacock",
          Q: "Queen",
          R: "Rabbit",
          S: "Sun",
          T: "Tomato",
          U: "Umbrella",
          V: "Van",
          W: "Watch",
          X: "Xylophone",
          Y: "Yacht",
          Z: "Zebra",
        };
      }

      preload() {
        const letterImages = import.meta.glob("../assets/letters/*.png", {
          eager: true,
        });
        this.letterMap = {};
        for (const path in letterImages) {
          const match = path.match(/\/([A-Z])\.png$/);
          if (match) {
            const letter = match[1];
            this.letterMap[letter] = letterImages[path].default;
            this.load.image(letter, this.letterMap[letter]);
          }
        }

        const letterSounds = import.meta.glob("../assets/sounds/*.mp3", {
          eager: true,
        });
        this.soundMap = {};
        for (const path in letterSounds) {
          const match = path.match(/\/([A-Z])\.mp3$/);
          if (match) {
            const letter = match[1];
            this.soundMap[letter] = letterSounds[path].default;
            this.load.audio(letter, this.soundMap[letter]);
          }
        }

        const rewardImages = import.meta.glob("../assets/rewards/*.png", {
          eager: true,
        });
        this.rewardImageMap = {};
        for (const path in rewardImages) {
          const match = path.match(/\/([A-Z])\.png$/);
          if (match) {
            const letter = match[1];
            this.rewardImageMap[letter] = rewardImages[path].default;
            this.load.image(`reward_${letter}`, this.rewardImageMap[letter]);
          }
        }

        const rewardSounds = import.meta.glob(
          "../assets/sounds/rewards/*.mp3",
          { eager: true }
        );
        this.rewardSoundMap = {};
        for (const path in rewardSounds) {
          const match = path.match(/\/([A-Z])\.mp3$/);
          if (match) {
            const letter = match[1];
            this.rewardSoundMap[letter] = rewardSounds[path].default;
            this.load.audio(`reward_${letter}`, this.rewardSoundMap[letter]);
          }
        }

        this.load.audio(
          "bgm",
          new URL("../assets/sounds/bgm.mp3", import.meta.url).href
        );
      }

      create() {
        this.matter.world.setBounds().disableGravity();

        this.backgroundMusic = this.sound.add("bgm", {
          loop: true,
          volume: 0.2,
        });
        this.backgroundMusic.play();

        this.player = this.matter.add.circle(
          this.scale.width / 2,
          this.scale.height - 50,
          20,
          {
            isStatic: false,
            restitution: 0.9,
            frictionAir: 0.01,
            label: "player",
          }
        );

        this.playerGraphics = this.add.graphics({
          fillStyle: { color: 0xff0000 },
        });

        this.input.keyboard.on("keydown", (e) => {
          const speed = 10;
          const { x, y } = this.player.position;
          if (e.code === "ArrowLeft")
            this.matter.body.setPosition(this.player, { x: x - speed, y });
          if (e.code === "ArrowRight")
            this.matter.body.setPosition(this.player, { x: x + speed, y });
          if (e.code === "ArrowUp")
            this.matter.body.setPosition(this.player, { x, y: y - speed });
          if (e.code === "ArrowDown")
            this.matter.body.setPosition(this.player, { x, y: y + speed });
        });

        this.scoreText = this.add.text(16, 16, "Score: 0", {
          fontSize: "24px",
          fill: "#ffffff",
        });

        this.collectText = this.add
          .text(this.scale.width / 2, this.scale.height / 2, "", {
            fontSize: "22px",
            color: "#ffff00",
            fontStyle: "bold",
          })
          .setOrigin(0.5)
          .setVisible(false);

        this.matter.world.on("collisionstart", this.handleCollision, this);

        this.scale.on("resize", this.resize, this);

        this.spawnLetter();

        // ✨ Random direction change every 2-4 seconds
        this.time.addEvent({
          delay: Phaser.Math.Between(2000, 4000),
          loop: true,
          callback: () => {
            this.letterSprites.forEach((sprite) => {
              sprite.setVelocity(
                Phaser.Math.FloatBetween(-2, 2),
                Phaser.Math.FloatBetween(-2, 2)
              );
            });
          },
        });

        // 🚀 Speed up letters every 5 seconds
        this.time.addEvent({
          delay: 5000,
          loop: true,
          callback: () => {
            this.letterSprites.forEach((sprite) => {
              const v = sprite.body.velocity;
              sprite.setVelocity(v.x * 1.1, v.y * 1.1);
            });
          },
        });
      }

      resize(gameSize) {
        const width = gameSize.width;
        const height = gameSize.height;
        this.scoreText.setPosition(16, 16);
        this.collectText.setPosition(width / 2, height / 2);
      }

      updateScore() {
        this.score += 10;
        this.scoreText.setText(`Score: ${this.score}`);
      }

      spawnLetter() {
        this.letterSprites.forEach((sprite) => sprite.destroy());
        this.letterSprites = [];

        if (this.currentIndex >= this.letters.length) {
          this.add.text(
            this.scale.width / 2 - 150,
            this.scale.height / 2,
            "🎉 All letters done! 🎉",
            {
              fontSize: "32px",
              color: "#00ff00",
            }
          );
          return;
        }

        const letter = this.letters[this.currentIndex];
        this.clickCount = 0;

        const spacing = this.scale.width / (this.maxRepeats + 1);
        const y = Phaser.Math.Between(100, this.scale.height / 2);

        for (let i = 0; i < this.maxRepeats; i++) {
          const x = spacing * (i + 1);

          const letterImage = this.matter.add
            .image(x, y, letter, undefined, {
              shape: { type: "circle", radius: 48 },
              restitution: 1,
              friction: 0,
              frictionAir: 0,
              label: `letter_${letter}_${i}`,
            })
            .setScale(0.2)
            .setVelocity(
              Phaser.Math.FloatBetween(-2, 2),
              Phaser.Math.FloatBetween(-2, 2)
            )
            .setIgnoreGravity(true);

          letterImage.letterKey = letter;
          this.letterSprites.push(letterImage);
        }
      }

      handleCollision(event) {
        const pairs = event.pairs;
        const currentLetter = this.letters[this.currentIndex];

        pairs.forEach((pair) => {
          const { bodyA, bodyB } = pair;
          const isPlayerA = bodyA.label === "player";
          const isPlayerB = bodyB.label === "player";

          const isLetterA =
            bodyA.label.startsWith("letter_") &&
            bodyA.label.includes(currentLetter);
          const isLetterB =
            bodyB.label.startsWith("letter_") &&
            bodyB.label.includes(currentLetter);

          if ((isPlayerA && isLetterB) || (isPlayerB && isLetterA)) {
            const letterBody = isLetterA ? bodyA : bodyB;

            const letterSprite = this.letterSprites.find(
              (sprite) => sprite.body === letterBody
            );

            if (letterSprite) {
              this.sound.play(letterSprite.letterKey);
              letterSprite.destroy();

              this.letterSprites = this.letterSprites.filter(
                (sprite) => sprite !== letterSprite
              );
              this.updateScore();
              this.clickCount++;

              if (this.clickCount >= this.maxRepeats && !this.isRewarding) {
                this.isRewarding = true;
                this.showStarCollectAnimation(currentLetter);
              }
            }
          }
        });
      }

      showStarCollectAnimation(letter) {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        const rewardKey = `reward_${letter}`;

        this.tweens.add({
          targets: this.backgroundMusic,
          volume: 0.1,
          duration: 500,
          onComplete: () => {
            this.sound.play(rewardKey, { volume: 0.5 });
            this.time.delayedCall(4000, () => {
              this.tweens.add({
                targets: this.backgroundMusic,
                volume: 0.2,
                duration: 500,
              });
            });
          },
        });

        const rewardImage = this.add
          .image(centerX, centerY, rewardKey)
          .setScale(0.5)
          .setAlpha(0);
        this.tweens.add({ targets: rewardImage, alpha: 1, duration: 800 });

        const name = this.rewardNameMap[letter] || letter;
        const rewardText = this.add
          .text(centerX, centerY + 120, `✨ You got a ${name}! ✨`, {
            fontSize: "28px",
            color: "#ffff00",
            fontStyle: "bold",
            stroke: "#ffcc00",
            strokeThickness: 4,
            shadow: { fill: true, color: "#ffaa00", blur: 10 },
          })
          .setOrigin(0.5)
          .setAlpha(0);

        this.tweens.add({ targets: rewardText, alpha: 1, duration: 800 });
        this.tweens.add({
          targets: rewardText,
          alpha: { from: 1, to: 0.5 },
          duration: 1000,
          yoyo: true,
          repeat: -1,
          delay: 800,
        });

        this.time.delayedCall(4200, () => {
          rewardImage.destroy();
          rewardText.destroy();
          this.currentIndex++;
          this.isRewarding = false;

          if (this.currentIndex >= this.letters.length) {
            this.showFinalCelebration();
          } else {
            this.spawnLetter();
          }
        });
      }

      showFinalCelebration() {
        this.add
          .text(
            this.scale.width / 2,
            this.scale.height / 2,
            "🎊 You collected all letters! 🎊",
            {
              fontSize: "32px",
              color: "#00ff00",
              fontStyle: "bold",
            }
          )
          .setOrigin(0.5);
      }

      update() {
        this.playerGraphics.clear();
        this.playerGraphics.fillCircle(
          this.player.position.x,
          this.player.position.y,
          20
        );
      }
    }

    const resizeGame = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (gameRef.current && gameRef.current.scale) {
        gameRef.current.scale.resize(width, height);
      }
    };

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a1a1a",
      parent: "phaser-container",
      scene: LetterScene,
      physics: {
        default: "matter",
        matter: {
          debug: false,
        },
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });

    window.addEventListener("resize", resizeGame);

    return () => {
      window.removeEventListener("resize", resizeGame);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <div
        id="phaser-container"
        style={{
          flex: 1,
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      />
    </div>
  );
};

export default PhaserGame;
