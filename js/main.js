import { Game } from "./game.js";
import { InputManager } from "./input.js";
import { Renderer } from "./render/renderer.js";
import { AssetLoader } from "./assetLoader.js";

/**
 * エントリポイント。
 * 画像の読み込み後にゲームループを開始する。
 */

const canvas = document.getElementById("game-canvas");

if (!canvas) {
  throw new Error("game-canvas element not found");
}

const assetLoader = new AssetLoader();

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});

window.addEventListener("resize", () => {
  if (window.__laneRacerGame) {
    window.__laneRacerGame.renderer.resize();
  }
});

/**
 * @param {string} message
 */
function showBootError(message) {
  const ctx = canvas.getContext("2d");
  canvas.width = 360;
  canvas.height = 640;
  ctx.fillStyle = "#2a2a2a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.font = "14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Failed to start", canvas.width / 2, canvas.height / 2 - 10);
  ctx.fillText(message, canvas.width / 2, canvas.height / 2 + 14);
  console.error("[Lane Racer]", message);
}

async function bootstrap() {
  await assetLoader.loadAll();
  assetLoader.logMissingEnemySprites();

  const renderer = new Renderer(canvas, assetLoader);
  const inputManager = new InputManager(canvas);
  const game = new Game(renderer, inputManager, assetLoader);

  // 音声は起動をブロックしない（未配置時に canplaythrough が来ない場合がある）
  game.audio.loadAll().then(() => {
    game.onAudioReady();
  }).catch((error) => {
    console.warn("[Lane Racer] Audio preload skipped:", error);
  });

  renderer.resize();
  window.__laneRacerGame = game;

  let lastTimestamp = 0;

  function gameLoop(timestamp) {
    const deltaTime = lastTimestamp === 0 ? 0 : (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    const clampedDelta = Math.min(deltaTime, 0.1);

    game.update(clampedDelta);
    game.render();

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
}

bootstrap().catch((error) => {
  showBootError(error?.message ?? "Unknown error");
});
