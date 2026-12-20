import { drawTowerSprite } from './TowerSprites';
import { skinTowerColor, drawTowerBase, getSkin } from './Skins';
import { Vector2 } from './Vector';
import { type ITower } from '../types';
import { TOWERS, type TowerType, DamageType, TowerTargetingMode } from './Constants';
import { Enemy } from './Enemy';
import { type StatusEffect } from './StatusEffects';

export class Tower implements ITower {
  id: string;
  position: Vector2;
  type: TowerType;
  range: number;
  damage: number;
  maxCooldown: number;
  cooldownTimer: number = 0;
  rotation: number = 0;
  level: number = 1;
  targetId: string | null = null;
  pops: number = 0;
  color: string;

  targetingMode: TowerTargetingMode = TowerTargetingMode.FIRST;
  damageType: DamageType;
  pierce: number;
  statusEffect?: StatusEffect;
  camoDetection: boolean;
  camoGranted: boolean = false;
  attackSpeedBuff: number = 1;
  links: string[] = []; // resonance partners (tower ids)
  rangeBuff: number = 1;
  totalSpent: number;

  // Visual recoil
  recoil: number = 0;

  constructor(position: Vector2, type: TowerType) {
    this.id = Math.random().toString(36).substr(2, 9);
    this.position = position;
    this.type = type;

    const config = TOWERS[type];
    this.range = config.range;
    this.damage = config.damage;
    this.maxCooldown = config.cooldown;
    this.color = config.color;
    this.damageType = config.damageType;
    this.pierce = config.pierce;
    // @ts-expect-error - Config has it, but Typescript inference might lag if not explicit in Constants types yet
    this.statusEffect = config.statusEffect;
    // @ts-expect-error config object typing
    this.camoDetection = config.camoDetection;
    this.totalSpent = config.cost;

    if (this.type === 'SNIPER') {
      this.targetingMode = TowerTargetingMode.STRONGEST;
    }
  }

  get upgradeCost(): number {
    const baseCost = TOWERS[this.type].cost;
    if (this.level === 1) return Math.floor(baseCost * 0.8);
    if (this.level === 2) return Math.floor(baseCost * 1.5);
    return 0;
  }

  upgrade(path: 'A' | 'B' = 'A') {
    if (this.level >= 3) return;

    this.totalSpent += this.upgradeCost;
    this.level++;

    if (this.level === 2) {
        this.damage = Math.ceil(this.damage * 1.5);
        this.range = Math.ceil(this.range * 1.2);
        this.pierce += 1;
        if (this.statusEffect) {
            this.statusEffect.strength *= 1.2; // Buff effect
        }
    } else if (this.level === 3) {
        // Advanced Upgrades

        if (this.type === 'BASIC') {
            if (path === 'A') {
                this.maxCooldown = Math.floor(this.maxCooldown / 2); // Double Tap
            } else {
                this.damage = Math.ceil(this.damage * 2.5); // Heavy Caliber
                this.pierce += 3;
                this.camoDetection = true; // Night Vision Optics
            }
        } else if (this.type === 'SNIPER') {
            if (path === 'A') {
                this.damage *= 2; // Railgun
                this.pierce = 20;
                this.damageType = DamageType.ENERGY;
            } else {
                this.maxCooldown = Math.floor(this.maxCooldown * 0.4); // Semi-Auto
                this.camoDetection = true; // Night Vision Goggles
            }
        } else if (this.type === 'SPLASH') {
            if (path === 'A') {
                this.range += 50; // Cluster Bomb (handled in ProjectileSystem)
                this.damage = Math.ceil(this.damage * 1.2);
            } else {
                this.damage = Math.ceil(this.damage * 3); // Heavy Ordnance
                this.maxCooldown = Math.ceil(this.maxCooldown * 1.2);
            }
        } else if (this.type === 'RAPID') {
            if (path === 'A') {
                this.damage = Math.ceil(this.damage * 2); // Laser Tip
                this.damageType = DamageType.ENERGY;
                this.camoDetection = true; // Advanced Targeting
            } else {
                this.maxCooldown = Math.max(1, Math.floor(this.maxCooldown * 0.5)); // Overdrive
            }
        } else if (this.type === 'FROST') {
            if (path === 'A') {
                this.range += 100; // Deep Freeze
            } else {
                this.damage = 10; // Icicles (now deals damage)
            }
        } else if (this.type === 'LASER') {
            if (path === 'A') {
                this.damage *= 2; // Plasma Beam
            } else {
                this.pierce += 10; // Focusing Lens
            }
        } else if (this.type === 'TESLA') {
            if (path === 'A') {
                this.damage *= 2; // High Voltage
            } else {
                this.pierce += 5; // Chain Lightning
            }
        } else if (this.type === 'TACK') {
            if (path === 'A') {
                this.damage = Math.ceil(this.damage * 2); // Heavy Tacks
            } else {
                this.maxCooldown = Math.floor(this.maxCooldown * 0.5); // Blade Shooter
            }
        } else if (this.type === 'FARM') {
            if (path === 'A') {
                this.maxCooldown = Math.floor(this.maxCooldown * 0.6); // Faster Production
            } else {
                this.level += 2; // Central Market (generates way more)
            }
        } else if (this.type === 'PLASMA') {
            if (path === 'A') {
                 this.damage = Math.ceil(this.damage * 2); // Overdrive
                 this.range += 50;
            } else {
                 this.pierce += 20; // Plasma Coil
                 this.maxCooldown = Math.floor(this.maxCooldown * 0.8);
            }
        } else {
             // Generic Level 3
             this.damage = Math.ceil(this.damage * 1.5);
             this.maxCooldown = Math.max(1, Math.floor(this.maxCooldown * 0.8));
             this.pierce += 2;
             if (this.statusEffect) {
                this.statusEffect.duration *= 1.5;
             }
        }
    }

    this.recoil = 10;
  }

  setTargetingMode(mode: TowerTargetingMode) {
      this.targetingMode = mode;
  }

  update(enemies: Enemy[]): Enemy | null {
    if (this.cooldownTimer > 0) {
      this.cooldownTimer -= this.attackSpeedBuff;
    }

    // Recover from recoil
    if (this.recoil > 0) {
        this.recoil *= 0.8;
        if (this.recoil < 0.1) this.recoil = 0;
    }

    // Frost logic (AOE Pulse)
    if (this.type === 'FROST') {
        if (this.cooldownTimer <= 0) {
             let hit = false;
             for (const e of enemies) {
                 if (!e.isDead && !e.reachedEnd && this.position.distanceTo(e.position) <= (this.range * this.rangeBuff)) {
                     if (this.statusEffect) {
                         e.applyEffect(this.statusEffect);
                         hit = true;
                     }
                 }
             }
             if (hit) {
                 this.cooldownTimer = this.maxCooldown;
             }
        }
        return null;
    }

    // Farm Logic (cooldown already ticked once at the top of update)
    if (this.type === 'FARM' || this.type === 'BEACON') {
        // GameEngine checks if cooldownTimer <= 0 to generate money
        return null;
    }

    // Single pass targeting
    let target: Enemy | null = null;
    let bestMetric = this.targetingMode === TowerTargetingMode.WEAKEST || this.targetingMode === TowerTargetingMode.LAST || this.targetingMode === TowerTargetingMode.CLOSEST
                     ? Infinity : -Infinity;

    for (const e of enemies) {
        if (e.isDead || e.reachedEnd) continue;
        // Camo Check
        if (e.isCamo && !(this.camoDetection || this.camoGranted)) continue;

        const dist = this.position.distanceTo(e.position);
        if (dist > (this.range * this.rangeBuff)) continue;

        let metric: number;
        const tiebreaker = e.distanceTraveled;

        switch (this.targetingMode) {
            case TowerTargetingMode.FIRST:
                metric = e.distanceTraveled;
                if (metric > bestMetric) { bestMetric = metric; target = e; }
                break;
            case TowerTargetingMode.LAST:
                metric = e.distanceTraveled;
                if (metric < bestMetric) { bestMetric = metric; target = e; }
                break;
            case TowerTargetingMode.STRONGEST:
                metric = e.hp;
                if (metric > bestMetric || (metric === bestMetric && tiebreaker > (target ? (target as Enemy).distanceTraveled : -1))) {
                    bestMetric = metric;
                    target = e;
                }
                break;
            case TowerTargetingMode.WEAKEST:
                metric = e.hp;
                if (metric < bestMetric || (metric === bestMetric && tiebreaker > (target ? (target as Enemy).distanceTraveled : -1))) {
                    bestMetric = metric;
                    target = e;
                }
                break;
            case TowerTargetingMode.CLOSEST:
                metric = dist;
                if (metric < bestMetric || (metric === bestMetric && tiebreaker > (target ? (target as Enemy).distanceTraveled : -1))) {
                    bestMetric = metric;
                    target = e;
                }
                break;
        }
    }

    if (target) {
      this.targetId = (target as Enemy).id;

      // Intercept targeting logic
      // Estimate travel time of projectile. Base speed is around 8.
      const projSpeed = 8; // TODO: Pull from tower/projectile config
      const distToTarget = this.position.distanceTo(target.position);
      const travelTimeFrames = distToTarget / projSpeed;

      // Calculate anticipated position based on target's current path direction and speed
      let anticipatedPos = target.position.clone();
      if (target.path && target.path.length > target.waypointIndex + 1) {
          const targetCurrentSpeed = target.speed * target.getSpeedMultiplier();
          let distanceToTravel = targetCurrentSpeed * travelTimeFrames;
          let currentPos = target.position.clone();
          let currentIndex = target.waypointIndex;

          while (distanceToTravel > 0 && currentIndex < target.path.length - 1) {
              const nextWaypoint = target.path[currentIndex + 1];
              const distToNext = currentPos.distanceTo(nextWaypoint);

              if (distanceToTravel <= distToNext) {
                  const dir = nextWaypoint.sub(currentPos).normalize();
                  anticipatedPos = currentPos.add(dir.scale(distanceToTravel));
                  break;
              } else {
                  distanceToTravel -= distToNext;
                  currentPos = nextWaypoint.clone();
                  anticipatedPos = currentPos.clone(); // In case we run out of path
                  currentIndex++;
              }
          }
      }

      // We still update the visual rotation to look at the anticipated position
      const dy = anticipatedPos.y - this.position.y;
      const dx = anticipatedPos.x - this.position.x;
      this.rotation = Math.atan2(dy, dx);

      // We also need a way to pass this anticipated pos back.
      // Easiest is to temporarily modify target.position, but that's bad.
      // Instead, we return an object or attach a temp property, but the GameEngine handles firing.
      // Let's attach the intercepted position to the target object just for the engine to read when spawning projectile.
      target.anticipatedPosition = anticipatedPos;

    } else {
      this.targetId = null;
    }

    // Return target if ready to shoot
    if (this.cooldownTimer <= 0 && target) {
      if (this.type === 'LASER') {
           // Continuous damage handled by GameEngine usually, but let's check.
           // GameEngine calls t.update(). If returns target, GameEngine does:
           // if (t.type === 'LASER') { sound... } else { spawn projectile }
           // Wait, GameEngine DOES NOT do damage for Laser?
           // I recall reading: (target as Enemy).takeDamage(this.damage); inside Tower.update() for Laser.
           // Let's verify.
           // Yes, in my previous read of Tower.ts, it had logic for Laser inside.

           (target as Enemy).takeDamage(this.damage);
           // Apply Burn for Laser
           if (this.statusEffect) {
               (target as Enemy).applyEffect(this.statusEffect);
           }

           return target;
      }

      this.cooldownTimer = this.maxCooldown;
      this.recoil = 5; // Kick back
      return target;
    }

    return null;
  }

  draw(ctx: CanvasRenderingContext2D, isSelected: boolean = false) {
    const color = skinTowerColor(this.type, this.color);
    ctx.save();
    ctx.translate(this.position.x, this.position.y);

    // Draw Range if selected
    if (isSelected) {
      const time = performance.now() * 0.003;
      const pulseOpacity = 0.1 + (Math.sin(time) * 0.05);
      const borderOpacity = 0.4 + (Math.sin(time) * 0.2);

      ctx.beginPath();
      ctx.arc(0, 0, this.range * this.rangeBuff, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(59, 130, 246, ${pulseOpacity})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(59, 130, 246, ${borderOpacity})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Rotate turret
    ctx.rotate(this.rotation);

    // Apply recoil (move backwards slightly)
    ctx.translate(-this.recoil, 0);

    // Glow effect removed for performance

    // Draw Base (skin-dependent pedestal)
    drawTowerBase(ctx, color);

    // Level Indicators
    if (this.level >= 2) {
         ctx.strokeStyle = getSkin().accent;
         ctx.lineWidth = 2;
         ctx.strokeRect(-17, -17, 34, 34); // Gold ring
    }
    if (this.level >= 3) {
         ctx.strokeStyle = '#fff';
         ctx.lineWidth = 1;
         ctx.strokeRect(-20, -20, 40, 40); // Outer white ring
    }

    // Draw character sprite
    drawTowerSprite(ctx, this.type, color, performance.now() / 1000 + this.position.x, this.recoil > 1);

    ctx.restore();
  }
}
