export enum GameState {
    READY = 'ready',
    PLAYING = 'playing',
    GAME_OVER = 'gameOver'
}

export interface GameObject {
    update(): void;
    draw(ctx: CanvasRenderingContext2D): void;
}
