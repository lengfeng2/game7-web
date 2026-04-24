import * as PIXI from 'pixi.js'
import { Player } from './Player'
import { BulletManager } from './Bullet'
import { ZombieManager } from './Zombie'
import { CollisionManager } from './Collision'
import { useGameStore } from '@/stores/gameStore'

export class GameEngine {
  private app: PIXI.Application
  private container: HTMLElement
  private gameStore: ReturnType<typeof useGameStore>
  
  private player!: Player
  private bulletManager!: BulletManager
  private zombieManager!: ZombieManager
  private collisionManager!: CollisionManager
  
  private background: PIXI.Graphics
  private ground: PIXI.Graphics
  private sun: PIXI.Graphics
  private clouds: PIXI.Graphics[] = []
  
  private isInitialized: boolean = false
  
  constructor(container: HTMLElement, gameStore: ReturnType<typeof useGameStore>) {
    this.container = container
    this.gameStore = gameStore
    
    this.background = new PIXI.Graphics()
    this.ground = new PIXI.Graphics()
    this.sun = new PIXI.Graphics()
    
    const { gameWidth, gameHeight } = this.gameStore
    
    this.app = new PIXI.Application({
      width: gameWidth,
      height: gameHeight,
      backgroundColor: 0x87CEEB,
      resizeTo: container,
      antialias: true
    })
  }
  
  public init(): void {
    if (this.isInitialized) return
    
    this.container.appendChild(this.app.view as HTMLCanvasElement)
    
    this.createBackground()
    this.createGameObjects()
    this.setupTickers()
    
    this.gameStore.startGame()
    this.startWave()
    
    this.isInitialized = true
  }
  
  private createBackground(): void {
    const { gameWidth, gameHeight, groundY } = this.gameStore
    
    this.background.clear()
    this.background.beginFill(0x87CEEB)
    this.background.drawRect(0, 0, gameWidth, gameHeight)
    this.background.endFill()
    
    this.sun.clear()
    this.sun.beginFill(0xFFD700)
    this.sun.drawCircle(100, 80, 40)
    this.sun.endFill()
    
    for (let i = 0; i < 5; i++) {
      const cloud = new PIXI.Graphics()
      cloud.beginFill(0xFFFFFF)
      cloud.drawCircle(0, 0, 30)
      cloud.drawCircle(30, 0, 40)
      cloud.drawCircle(60, 0, 30)
      cloud.drawCircle(15, -15, 25)
      cloud.drawCircle(45, -15, 25)
      cloud.endFill()
      
      cloud.x = Math.random() * gameWidth
      cloud.y = 50 + Math.random() * 100
      cloud.alpha = 0.8
      
      this.clouds.push(cloud)
      this.app.stage.addChild(cloud)
    }
    
    this.ground.clear()
    this.ground.beginFill(0x90EE90)
    this.ground.drawRect(0, groundY, gameWidth, gameHeight - groundY)
    this.ground.endFill()
    
    this.ground.beginFill(0x228B22)
    for (let i = 0; i < gameWidth; i += 20) {
      this.ground.drawRect(i, groundY - 10, 10, 15)
    }
    this.ground.endFill()
    
    this.app.stage.addChild(this.background)
    this.app.stage.addChild(this.sun)
    this.app.stage.addChild(this.ground)
  }
  
  private createGameObjects(): void {
    const { gameWidth, gameHeight, groundY } = this.gameStore
    
    this.player = new Player(
      this.app,
      {
        x: 100,
        y: groundY - 80,
        width: 70,
        height: 80,
        speed: 5
      },
      this.gameStore
    )
    
    this.bulletManager = new BulletManager(this.app, this.gameStore)
    this.zombieManager = new ZombieManager(this.app, this.gameStore)
    
    this.collisionManager = new CollisionManager(
      this.player,
      this.bulletManager,
      this.zombieManager,
      this.gameStore
    )
  }
  
  private setupTickers(): void {
    this.app.ticker.add((delta) => {
      this.update(delta)
    })
  }
  
  private update(delta: number): void {
    if (this.gameStore.isPaused || !this.gameStore.isPlaying) return
    
    this.updateClouds(delta)
    this.player.update(delta)
    
    if (this.player.isShooting()) {
      const position = this.player.getPosition()
      this.bulletManager.shoot(position.x, position.y)
    }
    
    this.bulletManager.update(delta)
    this.zombieManager.update(delta)
    this.collisionManager.update(delta)
  }
  
  private updateClouds(delta: number): void {
    const { gameWidth } = this.gameStore
    
    this.clouds.forEach(cloud => {
      cloud.x += delta * 0.5
      
      if (cloud.x > gameWidth + 100) {
        cloud.x = -100
      }
    })
  }
  
  private startWave(): void {
    this.zombieManager.startWave(() => {
      this.gameStore.nextWave()
      
      if (!this.gameStore.isGameOver) {
        setTimeout(() => {
          this.startWave()
        }, 2000)
      }
    })
  }
  
  public start(): void {
    if (!this.isInitialized) {
      this.init()
    }
  }
  
  public destroy(): void {
    if (this.player) this.player.destroy()
    if (this.bulletManager) this.bulletManager.destroy()
    if (this.zombieManager) this.zombieManager.destroy()
    if (this.collisionManager) this.collisionManager.destroy()
    
    this.clouds.forEach(cloud => cloud.destroy())
    this.clouds = []
    
    if (this.background) this.background.destroy()
    if (this.ground) this.ground.destroy()
    if (this.sun) this.sun.destroy()
    
    if (this.app) {
      this.app.ticker.stop()
      this.app.destroy(true, { children: true, texture: true, baseTexture: true })
      
      if (this.container.contains(this.app.view)) {
        this.container.removeChild(this.app.view)
      }
    }
    
    this.isInitialized = false
  }
}
