import { Player } from './Player'
import { BulletManager, Bullet } from './Bullet'
import { ZombieManager, Zombie } from './Zombie'
import { useGameStore } from '@/stores/gameStore'

export interface CollisionBox {
  x: number
  y: number
  width: number
  height: number
}

export class CollisionDetector {
  public static checkRectCollision(
    box1: CollisionBox,
    box2: CollisionBox
  ): boolean {
    return (
      box1.x < box2.x + box2.width &&
      box1.x + box1.width > box2.x &&
      box1.y < box2.y + box2.height &&
      box1.y + box1.height > box2.y
    )
  }
  
  public static checkCircleCollision(
    x1: number,
    y1: number,
    radius1: number,
    x2: number,
    y2: number,
    radius2: number
  ): boolean {
    const dx = x2 - x1
    const dy = y2 - y1
    const distance = Math.sqrt(dx * dx + dy * dy)
    return distance < radius1 + radius2
  }
  
  public static checkBulletZombieCollision(
    bullet: Bullet,
    zombie: Zombie
  ): boolean {
    const bulletBounds = bullet.getBounds()
    const zombieBounds = zombie.getBounds()
    
    const bulletCenterX = bulletBounds.x + bulletBounds.width / 2
    const bulletCenterY = bulletBounds.y + bulletBounds.height / 2
    const bulletRadius = bulletBounds.width / 2
    
    const zombieCenterX = zombieBounds.x + zombieBounds.width / 2
    const zombieCenterY = zombieBounds.y + zombieBounds.height / 2
    
    return this.checkCircleCollision(
      bulletCenterX,
      bulletCenterY,
      bulletRadius,
      zombieCenterX,
      zombieCenterY,
      Math.max(zombieBounds.width, zombieBounds.height) / 2
    )
  }
  
  public static checkPlayerZombieCollision(
    player: Player,
    zombie: Zombie
  ): boolean {
    const playerBounds = player.getBounds()
    const zombieBounds = zombie.getBounds()
    
    return this.checkRectCollision(playerBounds, zombieBounds)
  }
  
  public static checkZombieReachedLeft(
    zombie: Zombie,
    boundary: number
  ): boolean {
    return zombie.getPosition().x <= boundary
  }
}

export class CollisionManager {
  private player: Player
  private bulletManager: BulletManager
  private zombieManager: ZombieManager
  private gameStore: ReturnType<typeof useGameStore>
  private hitEffects: Array<{ x: number; y: number; life: number }> = []
  
  constructor(
    player: Player,
    bulletManager: BulletManager,
    zombieManager: ZombieManager,
    gameStore: ReturnType<typeof useGameStore>
  ) {
    this.player = player
    this.bulletManager = bulletManager
    this.zombieManager = zombieManager
    this.gameStore = gameStore
  }
  
  public update(deltaTime: number): void {
    if (this.gameStore.isPaused || !this.gameStore.isPlaying) return
    
    this.checkBulletZombieCollisions()
    this.checkZombieBoundary()
    this.updateHitEffects(deltaTime)
  }
  
  private checkBulletZombieCollisions(): void {
    const bullets = this.bulletManager.getBullets()
    const zombies = this.zombieManager.getZombies()
    
    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i]
      
      for (let j = zombies.length - 1; j >= 0; j--) {
        const zombie = zombies[j]
        
        if (CollisionDetector.checkBulletZombieCollision(bullet, zombie)) {
          const damage = bullet.getDamage()
          const killed = zombie.takeDamage(damage)
          
          this.createHitEffect(
            bullet.getBounds().x + bullet.getBounds().width / 2,
            bullet.getBounds().y + bullet.getBounds().height / 2
          )
          
          this.bulletManager.removeBullet(bullet)
          
          if (killed) {
            this.gameStore.addScore(100)
            this.zombieManager.removeZombie(zombie)
          }
          
          break
        }
      }
    }
  }
  
  private checkZombieBoundary(): void {
    const zombies = this.zombieManager.getZombies()
    
    for (let i = zombies.length - 1; i >= 0; i--) {
      const zombie = zombies[i]
      
      if (CollisionDetector.checkZombieReachedLeft(zombie, 50)) {
        this.gameStore.takeDamage(zombie.getDamage())
        this.zombieManager.removeZombie(zombie)
      }
    }
  }
  
  private createHitEffect(x: number, y: number): void {
    this.hitEffects.push({ x, y, life: 15 })
  }
  
  private updateHitEffects(deltaTime: number): void {
    this.hitEffects = this.hitEffects.filter(effect => {
      effect.life -= deltaTime
      return effect.life > 0
    })
  }
  
  public getHitEffects(): Array<{ x: number; y: number; life: number }> {
    return this.hitEffects
  }
  
  public destroy(): void {
    this.hitEffects = []
  }
}
