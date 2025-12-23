import { GameConfig } from './constants';
import { GameObject } from './types';

export class Pipe implements GameObject {
    x: number;
    width: number;
    gap: number;
    topHeight: number;
    passed: boolean = false;

    constructor(x: number) {
        this.x = x;
        this.width = GameConfig.pipe.width;
        this.gap = GameConfig.pipe.gap;
        
        // Calculate random height for top pipe
        const minHeight = GameConfig.pipe.minHeight;
        const maxTopHeight = GameConfig.canvas.height - this.gap - minHeight;
        this.topHeight = Math.random() * (maxTopHeight - minHeight) + minHeight;
    }

    update() {
        this.x -= GameConfig.pipe.speed;
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = GameConfig.pipe.color;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        // Top pipe
        ctx.fillRect(this.x, 0, this.width, this.topHeight);
        ctx.strokeRect(this.x, 0, this.width, this.topHeight);
        
        // Top pipe cap
        ctx.fillRect(this.x - 2, this.topHeight - 20, this.width + 4, 20);
        ctx.strokeRect(this.x - 2, this.topHeight - 20, this.width + 4, 20);

        // Bottom pipe
        const bottomPipeY = this.topHeight + this.gap;
        const bottomPipeHeight = GameConfig.canvas.height - bottomPipeY;
        
        ctx.fillRect(this.x, bottomPipeY, this.width, bottomPipeHeight);
        ctx.strokeRect(this.x, bottomPipeY, this.width, bottomPipeHeight);

        // Bottom pipe cap
        ctx.fillRect(this.x - 2, bottomPipeY, this.width + 4, 20);
        ctx.strokeRect(this.x - 2, bottomPipeY, this.width + 4, 20);
    }
}
