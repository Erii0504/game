import { GameConfig } from './constants';
import { GameObject } from './types';

export class Bird implements GameObject {
    x: number;
    y: number;
    velocity: number;
    size: number;

    constructor() {
        this.x = GameConfig.bird.startX;
        this.y = GameConfig.bird.startY;
        this.velocity = 0;
        this.size = GameConfig.bird.size;
    }

    jump() {
        this.velocity = GameConfig.bird.jumpPower;
    }

    update() {
        this.velocity += GameConfig.bird.gravity;
        this.y += this.velocity;
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = GameConfig.bird.color;
        
        // Draw bird body (circle)
        ctx.beginPath();
        ctx.arc(this.x + this.size / 2, this.y + this.size / 2, this.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Eye
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x + this.size * 0.75, this.y + this.size * 0.3, this.size * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Pupil
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x + this.size * 0.8, this.y + this.size * 0.3, this.size * 0.05, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.moveTo(this.x + this.size * 0.8, this.y + this.size * 0.6);
        ctx.lineTo(this.x + this.size * 1.2, this.y + this.size * 0.7);
        ctx.lineTo(this.x + this.size * 0.8, this.y + this.size * 0.8);
        ctx.fill();
        ctx.stroke();
    }
    
    reset() {
        this.x = GameConfig.bird.startX;
        this.y = GameConfig.bird.startY;
        this.velocity = 0;
    }
}
