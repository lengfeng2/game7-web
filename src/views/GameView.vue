<template>
  <div class="game-container" ref="gameContainer">
    <div class="game-hud" v-if="gameStore.isPlaying || gameStore.isPaused">
      <div class="hud-item">
        <span class="hud-label">血量：</span>
        <span class="hud-value">{{ gameStore.health }}</span>
      </div>
      <div class="hud-item">
        <span class="hud-label">分数：</span>
        <span class="hud-value">{{ gameStore.score }}</span>
      </div>
      <div class="hud-item">
        <span class="hud-label">关卡：</span>
        <span class="hud-value">{{ gameStore.level }}</span>
      </div>
      <div class="hud-item">
        <span class="hud-label">波次：</span>
        <span class="hud-value">{{ gameStore.currentWave + 1 }}/{{ gameStore.totalWaves }}</span>
      </div>
    </div>
    <div class="pause-overlay" v-if="gameStore.isPaused && !gameStore.isGameOver">
      <div class="pause-content">
        <h2>游戏暂停</h2>
        <button class="resume-button" @click="gameStore.resumeGame()">继续游戏</button>
        <button class="restart-button" @click="restartGame">重新开始</button>
        <button class="quit-button" @click="quitGame">返回主菜单</button>
      </div>
    </div>
    <div class="game-over-overlay" v-if="gameStore.isGameOver">
      <div class="game-over-content">
        <h2 v-if="gameStore.isVictory">恭喜通关！</h2>
        <h2 v-else>游戏结束</h2>
        <p>最终分数：{{ gameStore.score }}</p>
        <p>到达关卡：{{ gameStore.level }}</p>
        <button class="restart-button" @click="restartGame">重新开始</button>
        <button class="quit-button" @click="quitGame">返回主菜单</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'
import { GameEngine } from '@/game/GameEngine'

const gameContainer = ref<HTMLElement | null>(null)
const gameStore = useGameStore()
const router = useRouter()

let gameEngine: GameEngine | null = null

const initGame = () => {
  if (gameContainer.value) {
    gameEngine = new GameEngine(gameContainer.value, gameStore)
    gameEngine.init()
    gameEngine.start()
  }
}

const restartGame = () => {
  if (gameEngine) {
    gameEngine.destroy()
  }
  gameStore.resetGame()
  initGame()
}

const quitGame = () => {
  if (gameEngine) {
    gameEngine.destroy()
    gameEngine = null
  }
  gameStore.resetGame()
  router.push('/')
}

onMounted(() => {
  initGame()
})

onUnmounted(() => {
  if (gameEngine) {
    gameEngine.destroy()
    gameEngine = null
  }
})
</script>

<style scoped>
.game-container {
  width: 100%;
  height: 100%;
  position: relative;
  background-color: #2c3e50;
}

.game-hud {
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: space-between;
  z-index: 100;
  pointer-events: none;
}

.hud-item {
  background: rgba(0, 0, 0, 0.6);
  padding: 10px 20px;
  border-radius: 10px;
  color: white;
  font-size: 18px;
}

.hud-label {
  color: #ecf0f1;
}

.hud-value {
  color: #e74c3c;
  font-weight: bold;
}

.pause-overlay, .game-over-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 200;
}

.pause-content, .game-over-content {
  text-align: center;
  background: rgba(255, 255, 255, 0.1);
  padding: 40px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.pause-content h2, .game-over-content h2 {
  color: white;
  font-size: 36px;
  margin-bottom: 30px;
}

.game-over-content p {
  color: white;
  font-size: 20px;
  margin-bottom: 15px;
}

.resume-button, .restart-button, .quit-button {
  display: block;
  width: 200px;
  padding: 15px 0;
  margin: 15px auto;
  font-size: 18px;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.resume-button {
  background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
}

.resume-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(46, 204, 113, 0.4);
}

.restart-button {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
}

.restart-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.4);
}

.quit-button {
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
}

.quit-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.4);
}
</style>
