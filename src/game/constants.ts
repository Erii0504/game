export const GameConfig = {
    bird: {
        startX: 100,
        startY: 300,
        gravity: 0.25,
        jumpPower: -5,
        size: 30,
        color: '#FFD700'
    },
    pipe: {
        width: 60,
        gap: 200,
        speed: 2,
        spawnRate: 150,
        color: '#228B22',
        minHeight: 50
    },
    canvas: {
        width: window.innerWidth > 480 ? 400 : window.innerWidth,
        height: 600
    }
};
