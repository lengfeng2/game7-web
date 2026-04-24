import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface ZombieWave {
  count: number
  interval: number
  healthMultiplier: number
  speedMultiplier: number
}

export const useGameStore = defineStore('game', () => {
  const isPlaying = ref(false)
  const isPaused = ref(false)
  const isGameOver = ref(false)
  const isVictory = ref(false)
  
  const health = ref(100)
  const maxHealth = ref(100)
  const score = ref(0)
  const level = ref(1)
  const currentWave = ref(0)
  const totalWaves = ref(5)
  const kills = ref(0)
  
  const gameWidth = ref(1200)
  const gameHeight = ref(600)
  const groundY = ref(500)
  
  const waves = ref<ZombieWave[]>([])
  
  const isHealthLow = computed(() => health.value <= 30)
  const canShoot = ref(true)
  const shootCooldown = ref(500)
  
  const initWaves = () => {
    const baseWaves = [
      { count: 3, interval: 3000, healthMultiplier: 1, speedMultiplier: 1 },
      { count: 5, interval: 2500, healthMultiplier: 1.2, speedMultiplier: 1.1 },
      { count: 8, interval: 2000, healthMultiplier: 1.5, speedMultiplier: 1.2 },
      { count: 12, interval: 1500, healthMultiplier: 2, speedMultiplier: 1.3 },
      { count: 15, interval: 1200, healthMultiplier: 2.5, speedMultiplier: 1.4 },
    ]
    
    waves.value = baseWaves.map(wave => ({
      ...wave,
      count: Math.floor(wave.count * (1 + (level.value - 1) * 0.3)),
      interval: Math.max(800, wave.interval * (1 - (level.value - 1) * 0.1)),
      healthMultiplier: wave.healthMultiplier * (1 + (level.value - 1) * 0.2),
      speedMultiplier: wave.speedMultiplier * (1 + (level.value - 1) * 0.1),
    }))
    
    totalWaves.value = waves.value.length
  }
  
  const startGame = () => {
    isPlaying.value = true
    isPaused.value = false
    isGameOver.value = false
    isVictory.value = false
    currentWave.value = 0
    initWaves()
  }
  
  const pauseGame = () => {
    if (isPlaying.value && !isGameOver.value) {
      isPaused.value = true
    }
  }
  
  const resumeGame = () => {
    isPaused.value = false
  }
  
  const gameOver = (victory: boolean = false) => {
    isPlaying.value = false
    isGameOver.value = true
    isVictory.value = victory
  }
  
  const takeDamage = (damage: number) => {
    health.value = Math.max(0, health.value - damage)
    if (health.value <= 0) {
      gameOver(false)
    }
  }
  
  const heal = (amount: number) => {
    health.value = Math.min(maxHealth.value, health.value + amount)
  }
  
  const addScore = (points: number) => {
    score.value += points
    kills.value++
    
    if (kills.value % 20 === 0) {
      score.value += 100
    }
  }
  
  const nextWave = () => {
    currentWave.value++
    if (currentWave.value >= totalWaves.value) {
      level.value++
      if (level.value > 10) {
        gameOver(true)
      } else {
        currentWave.value = 0
        initWaves()
        score.value += 500 * level.value
        heal(30)
      }
    }
  }
  
  const resetGame = () => {
    health.value = 100
    maxHealth.value = 100
    score.value = 0
    level.value = 1
    currentWave.value = 0
    kills.value = 0
    isPlaying.value = false
    isPaused.value = false
    isGameOver.value = false
    isVictory.value = false
    waves.value = []
  }
  
  return {
    isPlaying,
    isPaused,
    isGameOver,
    isVictory,
    health,
    maxHealth,
    score,
    level,
    currentWave,
    totalWaves,
    kills,
    gameWidth,
    gameHeight,
    groundY,
    waves,
    isHealthLow,
    canShoot,
    shootCooldown,
    
    initWaves,
    startGame,
    pauseGame,
    resumeGame,
    gameOver,
    takeDamage,
    heal,
    addScore,
    nextWave,
    resetGame,
  }
})
