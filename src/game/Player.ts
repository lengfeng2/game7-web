import * as PIXI from 'pixi.js'
import { useGameStore } from '@/stores/gameStore'

export interface PlayerConfig {
  x: number
  y: number
  width: number
  height: number
  speed: number
}

export class Player {
  private sprite: PIXI.Container
  private body: PIXI.Graphics
  private face: PIXI.Graphics
  private mouth: PIXI.Graphics
  private config: PlayerConfig
  private keys: Set<string>
  private gameStore: ReturnType<typeof useGameStore>
  private velocityY: number = 0
  private isJumping: boolean = false
  
  constructor(app: PIXI.Application, config: PlayerConfig, gameStore: ReturnType<typeof useGameStore>) {
    this.config = config
    this.gameStore = gameStore
    this.keys = new Set()
    
    this.sprite = new PIXI.Container()
    this.sprite.x = config.x
    this.sprite.y = config.y
    
    this.body = new PIXI.Graphics()
    this.face = new PIXI.Graphics()
    this.mouth = new PIXI.Graphics()
    
    this.createPeaShooter()
    
    this.sprite.addChild(this.body)
    this.sprite.addChild(this.face)
    this.sprite.addChild(this.mouth)
    
    app.stage.addChild(this.sprite)
    
    this.setupKeyboardControls()
  }
  
  private createPeaShooter(): void {
    const { width, height } = this.config
    
    this.body.clear()
    this.body.beginFill(0x27ae60)
    this.body.drawRoundedRect(0, 0, width, height, 10)
    this.body.endFill()
    
    this.body.lineStyle(3, 0x1e8449)
    this.body.beginFill(0x2ecc71)
    this.body.drawRoundedRect(width * 0.6, height * 0.3, width * 0.5, height * 0.4, 5)
    this.body.endFill()
    
    this.face.clear()
    this.face.beginFill(0xffffff)
    this.face.drawCircle(width * 0.25, height * 0.35, 12)
    this.face.drawCircle(width * 0.5, height * 0.35, 12)
    this.face.endFill()
    
    this.face.beginFill(0x000000)
    this.face.drawCircle(width * 0.25, height * 0.35, 6)
    this.face.drawCircle(width * 0.5, height * 0.35, 6)
    this.face.endFill()
    
    this.mouth.clear()
    this.mouth.beginFill(0x1e8449)
    this.mouth.drawRoundedRect(width * 0.6, height * 0.3, width * 0.5, height * 0.4, 5)
    this.mouth.endFill()
    
    this.mouth.beginFill(0x145a32)
    this.mouth.drawCircle(width * 1.1, height * 0.5, 8)
    this.mouth.endFill()
  }
  
  private setupKeyboardControls(): void {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (this.gameStore.isPaused || !this.gameStore.isPlaying) return
      
      this.keys.add(e.key.toLowerCase())
      
      if (e.key === 'Escape') {
        this.gameStore.pauseGame()
      }
    })
    
    window.addEventListener('keyup', (e: KeyboardEvent) => {
      this.keys.delete(e.key.toLowerCase())
    })
  }
  
  public update(deltaTime: number): void {
    if (this.gameStore.isPaused || !this.gameStore.isPlaying) return
    
    const { speed, y: groundY } = this.config
    const moveSpeed = speed * deltaTime
    
    if (this.keys.has('arrowup') || this.keys.has('w')) {
      this.sprite.y = Math.max(100, this.sprite.y - moveSpeed)
    }
    if (this.keys.has('arrowdown') || this.keys.has('s')) {
      this.sprite.y = Math.min(this.gameStore.groundY - this.config.height, this.sprite.y + moveSpeed)
    }
    
    if (this.keys.has('arrowleft') || this.keys.has('a')) {
      this.sprite.x = Math.max(50, this.sprite.x - moveSpeed)
    }
    if (this.keys.has('arrowright') || this.keys.has('d')) {
      this.sprite.x = Math.min(this.gameStore.gameWidth * 0.3, this.sprite.x + moveSpeed)
    }
  }
  
  public getPosition(): { x: number; y: number } {
    return {
      x: this.sprite.x + this.config.width,
      y: this.sprite.y + this.config.height * 0.5
    }
  }
  
  public getBounds(): { x: number; y: number; width: number; height: number } {
    return {
      x: this.sprite.x,
      y: this.sprite.y,
      width: this.config.width,
      height: this.config.height
    }
  }
  
  public destroy(): void {
    if (this.sprite.parent) {
      this.sprite.parent.removeChild(this.sprite)
    }
    this.body.destroy()
    this.face.destroy()
    this.mouth.destroy()
    this.sprite.destroy()
  }
  
  public isShooting(): boolean {
    return this.keys.has(' ') || this.keys.has('j')
  }
  
  public getSprite(): PIXI.Container {
    return this.sprite
  }
}
