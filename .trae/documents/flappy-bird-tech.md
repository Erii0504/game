## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[HTML5 Canvas游戏]
    B --> C[游戏引擎]
    C --> D[渲染系统]
    C --> E[物理引擎]
    C --> F[输入处理]
    C --> G[游戏状态管理]

    subgraph "游戏核心"
        C
        D
        E
        F
        G
    end
```

## 2. 技术描述
- 前端：HTML5 Canvas + JavaScript ES6
- 初始化工具：无需特殊构建工具，纯HTML/CSS/JS
- 后端：无（纯前端游戏）
- 额外依赖：无

## 3. 路由定义
由于是单页面游戏，无需复杂路由：
| 路由 | 用途 |
|-------|---------|
| / | 游戏主页面，包含完整游戏 |

## 4. 核心游戏对象

### 4.1 游戏状态管理
```javascript
// 游戏状态枚举
const GameState = {
    READY: 'ready',      // 准备开始
    PLAYING: 'playing',  // 游戏进行中
    GAME_OVER: 'gameOver' // 游戏结束
};

// 游戏配置
const GameConfig = {
    bird: {
        x: 100,          // 小鸟初始X坐标
        y: 300,          // 小鸟初始Y坐标
        gravity: 0.5,    // 重力加速度
        jumpPower: -8,   // 跳跃力度
        size: 30         // 小鸟大小
    },
    pipe: {
        width: 80,       // 管道宽度
        gap: 150,        // 管道间隙
        speed: 2,        // 管道移动速度
        spawnRate: 120   // 管道生成间隔（帧数）
    }
};
```

### 4.2 游戏对象类型定义
```javascript
// 小鸟对象
class Bird {
    constructor(x, y) {
        this.x = x;
        this.y = y;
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
    
    draw(ctx) {
        // 绘制小鸟
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }
}

// 管道对象
class Pipe {
    constructor(x) {
        this.x = x;
        this.width = GameConfig.pipe.width;
        this.gap = GameConfig.pipe.gap;
        this.gapY = Math.random() * (canvas.height - this.gap - 100) + 50;
        this.passed = false;
    }
    
    update() {
        this.x -= GameConfig.pipe.speed;
    }
    
    draw(ctx) {
        // 绘制上下管道
        ctx.fillStyle = '#228B22';
        // 上管道
        ctx.fillRect(this.x, 0, this.width, this.gapY);
        // 下管道
        ctx.fillRect(this.x, this.gapY + this.gap, this.width, 
                    canvas.height - this.gapY - this.gap);
    }
}
```

## 5. 游戏循环架构

```mermaid
graph TD
    A[游戏初始化] --> B[游戏主循环]
    B --> C[处理输入]
    C --> D[更新游戏对象]
    D --> E[碰撞检测]
    E --> F[渲染画面]
    F --> G{游戏状态}
    G -->|PLAYING| B
    G -->|GAME_OVER| H[显示结束画面]
    
    subgraph "每帧处理"
        C
        D
        E
        F
    end
```

## 6. 碰撞检测系统

### 6.1 碰撞检测算法
```javascript
// 矩形碰撞检测
function checkCollision(bird, pipe) {
    // 检查与上管道的碰撞
    if (bird.x < pipe.x + pipe.width &&
        bird.x + bird.size > pipe.x &&
        bird.y < pipe.gapY) {
        return true;
    }
    
    // 检查与下管道的碰撞
    if (bird.x < pipe.x + pipe.width &&
        bird.x + bird.size > pipe.x &&
        bird.y + bird.size > pipe.gapY + pipe.gap) {
        return true;
    }
    
    // 检查与地面碰撞
    if (bird.y + bird.size > canvas.height - 50) {
        return true;
    }
    
    return false;
}
```

### 6.2 分数计算
```javascript
// 检查是否通过管道
function checkScore(bird, pipe) {
    if (!pipe.passed && bird.x > pipe.x + pipe.width) {
        pipe.passed = true;
        return 1; // 增加1分
    }
    return 0;
}