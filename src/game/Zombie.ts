import * as PIXI from 'pixi.js'
import { useGameStore, ZombieWave } from '@/stores/gameStore'

export interface ZombieConfig {
  x: number
  y: number
  width: number
  height: number
  health: number
  maxHealth: number
  speed: number
  damage: number
  type: 'normal' | 'fast' | 'tank'
}

export class Zombie {
  private sprite: PIXI.Container
  private body: PIXI.Graphics
  private head: PIXI.Graphics
  private eyes: PIXI.Graphics
  private healthBar: PIXI.Graphics
  private healthBarBg: PIXI.Graphics
  private config: ZombieConfig
  private active: boolean = true
  private frameCount: number = 0
  private walkOffset: number = 0
  
  constructor(app: PIXI.Application, config: ZombieConfig) {
    this.config = config
    
    this.sprite = new PIXI.Container()
    this.sprite.x = config.x
    this.sprite.y = config.y
    
    this.body = new PIXI.Graphics()
    this.head = new PIXI.Graphics()
    this.eyes = new PIXI.Graphics()
    this.healthBar = new PIXI.Graphics()
    this.healthBarBg = new PIXI.Graphics()
    
    this.createZombie()
    
    this.sprite.addChild(this.healthBarBg)
    this.sprite.addChild(this.healthBar)
    this.sprite.addChild(this.body)
    this.sprite.addChild(this.head)
    this.sprite.addChild(this.eyes)
    
    app.stage.addChild(this.sprite)
  }
  
  private createZombie(): void {
    const { width, height, type } = this.config
    let bodyColor: number
    let headColor: number
    
    switch (type) {
      case 'fast':
        bodyColor = 0x16a085
        headColor = 0x1abc9c
        break
      case 'tank':
        bodyColor = 0x8e44ad
        headColor = 0x9b59b6
        break
      default:
        bodyColor = 0x27ae60
        headColor = 0x2ecc71
    }
    
    this.body.clear()
    this.body.beginFill(bodyColor)
    this.body.drawRoundedRect(width * 0.2, height * 0.4, width * 0.6, height * 0.5, 5)
    this.body.endFill()
    
    this.head.clear()
    this.head.beginFill(headColor)
    this.head.drawCircle(width * 0.5, height * 0.25, width * 0.35)
    this.head.endFill()
    
    this.head.lineStyle(2, 0x1e8449)
    this.head.moveTo(width * 0.25, height * 0.15)
    this.head.lineTo(width * 0.4, height * 0.2)
    this.head.moveTo(width * 0.75, height * 0.15)
    this.head.lineTo(width * 0.6, height * 0.2)
    
    this.eyes.clear()
    this.eyes.beginFill(0xe74c3c)
    this.eyes.drawCircle(width * 0.35, height * 0.25, 6)
    this.eyes.drawCircle(width * 0.65, height * 0.25, 6)
    this.eyes.endFill()
    
    this.eyes.beginFill(0x000000)
    this.eyes.drawCircle(width * 0.35, height * 0.25, 3)
    this.eyes.drawCircle(width * 0.65, height * 0.25, 3)
    this.eyes.endFill()
    
    this.updateHealthBar()
  }
  
  private updateHealthBar(): void {
    const { width, health, maxHealth } = this.config
    const barWidth = width
    const barHeight = 8
    const healthPercent = health / maxHealth
    
    this.healthBarBg.clear()
    this.healthBarBg.beginFill(0x333333)
    this.healthBarBg.drawRect(0, -20, barWidth, barHeight)
    this.healthBarBg.endFill()
    
    this.healthBar.clear()
    const healthColor = healthPercent > 0.5 ? 0x2ecc71 : healthPercent > 0.25 ? 0xf1c40f : 0xe74c3c
    this.healthBar.beginFill(healthColor)
    this.healthBar.drawRect(0, -20, barWidth * healthPercent, barHeight)
    this.healthBar.endFill()
  }
  
  public update(deltaTime: number): void {
    if (!this.active) return
    
    this.frameCount++
    this.walkOffset = Math.sin(this.frameCount * 0.1) * 3
    
    this.sprite.x -= this.config.speed * deltaTime
    this.sprite.y += this.walkOffset * 0.1
    
    if (this.sprite.x < -100) {
      this.active = false
    }
  }
  
  public takeDamage(damage: number): boolean {
    this.config.health -= damage
    this.updateHealthBar()
    
    if (this.config.health <= 0) {
      this.active = false
      return true
    }
    return false
  }
  
  public isActive(): boolean {
    return this.active
  }
  
  public getDamage(): number {
    return this.config.damage
  }
  
  public getBounds(): { x: number; y: number; width: number; height: number } {
    return {
      x: this.sprite.x,
      y: this.sprite.y,
      width: this.config.width,
      height: this.config.height
    }
  }
  
  public getPosition(): { x: number; y: number } {
    return {
      x: this.sprite.x,
      y: this.sprite.y
    }
  }
  
  public destroy(): void {
    this.active = false
    if (this.sprite.parent) {
      this.sprite.parent.removeChild(this.sprite)
    }
    this.body.destroy()
    this.head.destroy()
    this.eyes.destroy()
    this.healthBar.destroy()
    this.healthBarBg.destroy()
    this.sprite.destroy()
  }
  
  public getSprite(): PIXI.Container {
    return this.sprite
  }
}

export class ZombieManager {
  private app: PIXI.Application
  private zombies: Zombie[] = []
  private gameStore: ReturnType<typeof useGameStore>
  private spawnTimer: number = 0
  private currentWaveSpawned: number = 0
  private waveCompleteCallback: (() => void) | null = null
  
  constructor(app: PIXI.Application, gameStore: ReturnType<typeof useGameStore>) {
    this.app = app
    this.gameStore = gameStore
  }
  
  public startWave(callback: () => void): void {
    this.waveCompleteCallback = callback
    this.currentWaveSpawned = 0
    this.spawnTimer = 0
  }
  
  public update(deltaTime: number): void {
    if (this.gameStore.isPaused || !this.gameStore.isPlaying) return
    
    const currentWave = this.gameStore.waves[this.gameStore.currentWave]
    if (!currentWave) return
    
    this.spawnTimer += deltaTime * 16.67
    
    if (this.currentWaveSpawned < currentWave.count && 
        this.spawnTimer >= currentWave.interval) {
      this.spawnZombie(currentWave)
      this.spawnTimer = 0
      this.currentWaveSpawned++
    }
    
    this.zombies = this.zombies.filter(zombie => {
      zombie.update(deltaTime)
      
      if (!zombie.isActive()) {
        zombie.destroy()
        return false
      }
      return true
    })
    
    if (this.currentWaveSpawned >= currentWave.count && 
        this.zombies.length === 0 && 
        this.waveCompleteCallback) {
      this.waveCompleteCallback()
      this.waveCompleteCallback = null
    }
  }
  
  private spawnZombie(wave: ZombieWave): void {
    const types: ('normal' | 'fast' | 'tank')[] = ['normal', 'normal', 'fast', 'tank']
    const type = types[Math.floor(Math.random() * types.length)]
    
    let baseHealth: number
    let baseSpeed: number
    let baseDamage: number
    let width: number
    let height: number
    
    switch (type) {
      case 'fast':
        baseHealth = 50
        baseSpeed = 3
        baseDamage = 10
        width = 45
        height = 70
        break
      case 'tank':
        baseHealth = 150
        baseSpeed = 1
        baseDamage = 25
        width = 60
        height = 90
        break
      default:
        baseHealth = 80
        baseSpeed = 2
        baseDamage = 15
        width = 50
        height = 80
    }
    
    const config: ZombieConfig = {
      x: this.gameStore.gameWidth + 50 + Math.random() * 100,
      y: this.gameStore.groundY - height - Math.random() * 100,
      width: width,
      height: height,
      health: Math.floor(baseHealth * wave.healthMultiplier),
      maxHealth: Math.floor(baseHealth * wave.healthMultiplier),
      speed: baseSpeed * wave.speedMultiplier,
      damage: baseDamage,
      type: type
    }
    
    const zombie = new Zombie(this.app, config)
    this.zombies.push(zombie)
  }
  
  public getZombies(): Zombie[] {
    return this.zombies
  }
  
  public removeZombie(zombie: Zombie): void {
    const index = this.zombies.indexOf(zombie)
    if (index > -1) {
      zombie.destroy()
      this.zombies.splice(index, 1)
    }
  }
  
  public destroy(): void {
    this.zombies.forEach(zombie => zombie.destroy())
    this.zombies = []
  }
}
