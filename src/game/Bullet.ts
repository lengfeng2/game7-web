import * as PIXI from 'pixi.js'
import { useGameStore } from '@/stores/gameStore'

export interface BulletConfig {
  x: number
  y: number
  velocityX: number
  velocityY: number
  gravity: number
  damage: number
  speed: number
}

export class Bullet {
  private sprite: PIXI.Container
  private body: PIXI.Graphics
  private eyes: PIXI.Graphics
  private beak: PIXI.Graphics
  private config: BulletConfig
  private velocityX: number
  private velocityY: number
  private gravity: number
  private active: boolean = true
  private rotationSpeed: number = 0.05
  
  constructor(app: PIXI.Application, config: BulletConfig) {
    this.config = config
    this.velocityX = config.velocityX
    this.velocityY = config.velocityY
    this.gravity = config.gravity
    
    this.sprite = new PIXI.Container()
    this.sprite.x = config.x
    this.sprite.y = config.y
    
    this.body = new PIXI.Graphics()
    this.eyes = new PIXI.Graphics()
    this.beak = new PIXI.Graphics()
    
    this.createAngryBird()
    
    this.sprite.addChild(this.body)
    this.sprite.addChild(this.beak)
    this.sprite.addChild(this.eyes)
    
    app.stage.addChild(this.sprite)
  }
  
  private createAngryBird(): void {
    const size = 25
    
    this.body.clear()
    this.body.beginFill(0xe74c3c)
    this.body.drawCircle(size, size, size)
    this.body.endFill()
    
    this.body.beginFill(0xc0392b)
    this.body.drawCircle(size * 0.5, size * 0.3, 8)
    this.body.drawCircle(size * 1.5, size * 0.3, 8)
    this.body.endFill()
    
    this.eyes.clear()
    this.eyes.beginFill(0xffffff)
    this.eyes.drawCircle(size * 0.6, size * 0.7, 8)
    this.eyes.drawCircle(size * 1.4, size * 0.7, 8)
    this.eyes.endFill()
    
    this.eyes.beginFill(0x000000)
    this.eyes.drawCircle(size * 0.7, size * 0.7, 4)
    this.eyes.drawCircle(size * 1.5, size * 0.7, 4)
    this.eyes.endFill()
    
    this.eyes.lineStyle(2, 0x000000)
    this.eyes.moveTo(size * 0.2, size * 0.4)
    this.eyes.lineTo(size * 0.9, size * 0.5)
    this.eyes.moveTo(size * 1.8, size * 0.4)
    this.eyes.lineTo(size * 1.1, size * 0.5)
    
    this.beak.clear()
    this.beak.beginFill(0xf1c40f)
    this.beak.moveTo(size * 1.2, size * 0.9)
    this.beak.lineTo(size * 2.2, size)
    this.beak.lineTo(size * 1.2, size * 1.1)
    this.beak.closePath()
    this.beak.endFill()
    
    this.sprite.pivot.set(size, size)
  }
  
  public update(deltaTime: number): void {
    if (!this.active) return
    
    this.velocityY += this.gravity * deltaTime
    
    this.sprite.x += this.velocityX * deltaTime
    this.sprite.y += this.velocityY * deltaTime
    
    this.sprite.rotation += this.rotationSpeed
    
    if (this.sprite.x < -50 || 
        this.sprite.x > 1500 || 
        this.sprite.y > 800 ||
        this.sprite.y < -100) {
      this.active = false
    }
  }
  
  public isActive(): boolean {
    return this.active
  }
  
  public setActive(active: boolean): void {
    this.active = active
  }
  
  public getDamage(): number {
    return this.config.damage
  }
  
  public getBounds(): { x: number; y: number; width: number; height: number } {
    return {
      x: this.sprite.x - 25,
      y: this.sprite.y - 25,
      width: 50,
      height: 50
    }
  }
  
  public destroy(): void {
    this.active = false
    if (this.sprite.parent) {
      this.sprite.parent.removeChild(this.sprite)
    }
    this.body.destroy()
    this.eyes.destroy()
    this.beak.destroy()
    this.sprite.destroy()
  }
  
  public getSprite(): PIXI.Container {
    return this.sprite
  }
}

export class BulletManager {
  private app: PIXI.Application
  private bullets: Bullet[] = []
  private gameStore: ReturnType<typeof useGameStore>
  private lastShootTime: number = 0
  
  constructor(app: PIXI.Application, gameStore: ReturnType<typeof useGameStore>) {
    this.app = app
    this.gameStore = gameStore
  }
  
  public shoot(x: number, y: number): void {
    const now = Date.now()
    
    if (now - this.lastShootTime < this.gameStore.shootCooldown) {
      return
    }
    
    this.lastShootTime = now
    
    const config: BulletConfig = {
      x: x,
      y: y,
      velocityX: 15,
      velocityY: -5,
      gravity: 0.3,
      damage: 25,
      speed: 15
    }
    
    const bullet = new Bullet(this.app, config)
    this.bullets.push(bullet)
  }
  
  public update(deltaTime: number): void {
    this.bullets = this.bullets.filter(bullet => {
      bullet.update(deltaTime)
      
      if (!bullet.isActive()) {
        bullet.destroy()
        return false
      }
      return true
    })
  }
  
  public getBullets(): Bullet[] {
    return this.bullets
  }
  
  public removeBullet(bullet: Bullet): void {
    const index = this.bullets.indexOf(bullet)
    if (index > -1) {
      bullet.destroy()
      this.bullets.splice(index, 1)
    }
  }
  
  public destroy(): void {
    this.bullets.forEach(bullet => bullet.destroy())
    this.bullets = []
  }
}
