import { Bird } from './Bird';
import { Pipe } from './Pipe';

export function checkCollision(bird: Bird, pipe: Pipe): boolean {
    // Bird bounding box (simplified as rectangle for collision)
    // Reduce hit box slightly for better feel (forgiving collision)
    const padding = 4;
    const birdLeft = bird.x + padding;
    const birdRight = bird.x + bird.size - padding;
    const birdTop = bird.y + padding;
    const birdBottom = bird.y + bird.size - padding;

    // Pipe bounding boxes
    const pipeLeft = pipe.x;
    const pipeRight = pipe.x + pipe.width;
    
    // Top pipe
    const topPipeBottom = pipe.topHeight;
    
    // Bottom pipe
    const bottomPipeTop = pipe.topHeight + pipe.gap;

    // Check if bird is within pipe's horizontal area
    if (birdRight > pipeLeft && birdLeft < pipeRight) {
        // Check vertical collision (hitting top pipe OR hitting bottom pipe)
        if (birdTop < topPipeBottom || birdBottom > bottomPipeTop) {
            return true;
        }
    }
    
    return false;
}

export function checkGroundCollision(bird: Bird, canvasHeight: number): boolean {
    return bird.y + bird.size >= canvasHeight;
}
