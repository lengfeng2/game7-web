<template>
  <div class="start-screen">
    <div class="start-content">
      <h1 class="game-title">愤怒小鸟战僵尸</h1>
      <p class="game-description">控制豌豆射手，发射愤怒小鸟，消灭入侵的僵尸！</p>
      <div class="controls-info">
        <h3>操作说明：</h3>
        <ul>
          <li>↑↓/W/S：上下移动</li>
          <li>空格/J：发射愤怒小鸟</li>
          <li>ESC：暂停游戏</li>
        </ul>
      </div>
      <button class="start-button" @click="startGame">开始游戏</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const startGame = () => {
  router.push('/game')
}
</script>

<style scoped>
.start-screen {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.start-screen::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: repeating-radial-gradient(
    circle at center,
    rgba(255, 255, 255, 0.03) 0px,
    rgba(255, 255, 255, 0.03) 1px,
    transparent 1px,
    transparent 10px
  );
  animation: rotate 30s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.start-content {
  text-align: center;
  z-index: 10;
  padding: 40px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.game-title {
  font-size: 48px;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  margin-bottom: 20px;
  font-weight: bold;
}

.game-description {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 30px;
  line-height: 1.6;
}

.controls-info {
  text-align: left;
  background: rgba(255, 255, 255, 0.15);
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 30px;
}

.controls-info h3 {
  color: white;
  margin-bottom: 10px;
  font-size: 18px;
}

.controls-info ul {
  list-style: none;
  padding: 0;
}

.controls-info li {
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8px;
  font-size: 16px;
}

.start-button {
  padding: 15px 60px;
  font-size: 24px;
  color: white;
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.4);
}

.start-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.6);
}

.start-button:active {
  transform: translateY(0);
}
</style>
