import { useEffect, useRef, useState, useCallback } from 'react';
import { Bird } from '@/game/Bird';
import { Pipe } from '@/game/Pipe';
import { GameConfig } from '@/game/constants';
import { GameState } from '@/game/types';
import { checkCollision, checkGroundCollision } from '@/game/utils';
import { Play, RotateCcw } from 'lucide-react';

export default function GameCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameState, setGameState] = useState<GameState>(GameState.READY);
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);
    
    // Game objects refs to persist across renders without causing re-renders
    const birdRef = useRef(new Bird());
    const pipesRef = useRef<Pipe[]>([]);
    const frameCountRef = useRef(0);
    const animationFrameIdRef = useRef<number>(0);

    const resetGame = useCallback(() => {
        birdRef.current.reset();
        pipesRef.current = [];
        frameCountRef.current = 0;
        setScore(0);
        setGameState(GameState.READY);
    }, []);

    const jump = useCallback(() => {
        if (gameState === GameState.PLAYING) {
            birdRef.current.jump();
        } else if (gameState === GameState.READY) {
            setGameState(GameState.PLAYING);
            birdRef.current.jump();
        }
    }, [gameState]);

    // Handle input
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                jump();
            }
        };
        
        window.addEventListener('keydown', handleKeyDown);
        
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [jump]);

    // Game Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const loop = () => {
            if (gameState === GameState.GAME_OVER) {
                 // Draw one last frame to ensure everything is in place, then stop
                 // Actually, we can just keep drawing the static state
            }
            
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw Background
            // Sky
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, '#4facfe');
            gradient.addColorStop(1, '#00f2fe');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Clouds (Simple)
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.beginPath();
            ctx.arc(100, 100, 30, 0, Math.PI * 2);
            ctx.arc(140, 100, 40, 0, Math.PI * 2);
            ctx.arc(180, 100, 30, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(300, 200, 30, 0, Math.PI * 2);
            ctx.arc(340, 200, 40, 0, Math.PI * 2);
            ctx.arc(380, 200, 30, 0, Math.PI * 2);
            ctx.fill();

            
            // Ground
            ctx.fillStyle = '#ded895';
            ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
            ctx.strokeStyle = '#5c4e08';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, canvas.height - 20);
            ctx.lineTo(canvas.width, canvas.height - 20);
            ctx.stroke();

            // Update Logic
            if (gameState === GameState.PLAYING) {
                birdRef.current.update();
                
                // Spawn Pipes
                frameCountRef.current++;
                if (frameCountRef.current % GameConfig.pipe.spawnRate === 0) {
                    pipesRef.current.push(new Pipe(canvas.width));
                }
                
                // Update Pipes & Check Collision
                for (let i = pipesRef.current.length - 1; i >= 0; i--) {
                    const pipe = pipesRef.current[i];
                    pipe.update();
                    pipe.draw(ctx);
                    
                    // Remove off-screen pipes
                    if (pipe.x + pipe.width < 0) {
                        pipesRef.current.splice(i, 1);
                        continue;
                    }
                    
                    // Check Collision
                    if (checkCollision(birdRef.current, pipe)) {
                        setGameState(GameState.GAME_OVER);
                    }
                    
                    // Score
                    if (!pipe.passed && birdRef.current.x > pipe.x + pipe.width) {
                        pipe.passed = true;
                        setScore(s => s + 1);
                    }
                }
                
                // Ground Collision
                if (checkGroundCollision(birdRef.current, canvas.height - 20)) {
                     setGameState(GameState.GAME_OVER);
                }
                
                // Ceiling Collision
                if (birdRef.current.y < 0) {
                    birdRef.current.y = 0;
                    birdRef.current.velocity = 0;
                }

            } else if (gameState === GameState.READY) {
                 // Draw pipes (if any exist from reset? usually empty)
                 pipesRef.current.forEach(pipe => pipe.draw(ctx));

                 // Hover animation
                 const hoverY = GameConfig.bird.startY + Math.sin(Date.now() / 300) * 5;
                 birdRef.current.y = hoverY;
            } else if (gameState === GameState.GAME_OVER) {
                 // Draw static state
                 pipesRef.current.forEach(pipe => pipe.draw(ctx));
            }
            
            // Draw Bird
            birdRef.current.draw(ctx);

            animationFrameIdRef.current = requestAnimationFrame(loop);
        };

        loop();

        return () => {
            cancelAnimationFrame(animationFrameIdRef.current);
        };
    }, [gameState]);

    // High Score Update
    useEffect(() => {
        if (score > highScore) {
            setHighScore(score);
            localStorage.setItem('flappyHighScore', score.toString());
        }
    }, [score, highScore]);

    useEffect(() => {
        const saved = localStorage.getItem('flappyHighScore');
        if (saved) setHighScore(parseInt(saved));
    }, []);

    return (
        <div className="relative w-full h-full flex flex-col items-center justify-center bg-gray-900 select-none overflow-hidden" 
             onClick={jump}
             onTouchStart={(e) => {
                 // jump is called by onClick usually, but touchStart is faster
                 // e.preventDefault(); // preventing default might stop click
                 jump();
             }}
        >
            <div className="relative shadow-2xl rounded-lg overflow-hidden border-4 border-slate-700"
                 style={{ width: GameConfig.canvas.width, height: GameConfig.canvas.height }}
            >
                <canvas 
                    ref={canvasRef}
                    width={GameConfig.canvas.width}
                    height={GameConfig.canvas.height}
                    className="block"
                />
                
                {/* Score Overlay */}
                <div className="absolute top-10 left-0 w-full text-center pointer-events-none z-10">
                    <span className="text-5xl font-bold text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] font-mono stroke-black"
                          style={{ textShadow: '2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000' }}
                    >
                        {score}
                    </span>
                </div>

                {/* Ready Screen */}
                {gameState === GameState.READY && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 text-white pointer-events-none z-20">
                        <h1 className="text-4xl font-bold mb-4 drop-shadow-md text-yellow-400" 
                            style={{ textShadow: '2px 2px 0 #000' }}>
                            Flappy Bird
                        </h1>
                        <div className="mt-8 opacity-90 bg-white/20 p-4 rounded-full backdrop-blur-sm animate-pulse">
                            <Play size={48} fill="white" />
                        </div>
                        <p className="mt-4 text-xl font-bold text-white drop-shadow-md">TAP TO START</p>
                    </div>
                )}

                {/* Game Over Screen */}
                {gameState === GameState.GAME_OVER && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 z-30">
                        <div className="bg-[#ded895] p-1 rounded-xl border-4 border-[#543847] shadow-xl w-64 transform scale-110">
                            <div className="bg-[#ded895] border-2 border-[#9e9a6a] p-4 rounded-lg flex flex-col items-center">
                                <h2 className="text-3xl font-bold mb-6 text-[#e86101]" style={{ textShadow: '2px 2px 0 #fff' }}>GAME OVER</h2>
                                
                                <div className="flex gap-4 w-full mb-6">
                                    <div className="flex-1 flex flex-col items-center">
                                        <div className="text-[#e86101] text-xs font-bold mb-1">SCORE</div>
                                        <div className="text-2xl font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] stroke-black" style={{ textShadow: '1px 1px 0 #000' }}>
                                            {score}
                                        </div>
                                    </div>
                                    <div className="flex-1 flex flex-col items-center">
                                        <div className="text-[#e86101] text-xs font-bold mb-1">BEST</div>
                                        <div className="text-2xl font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]" style={{ textShadow: '1px 1px 0 #000' }}>
                                            {highScore}
                                        </div>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        resetGame();
                                    }}
                                    className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 active:bg-green-700 text-white rounded border-2 border-white shadow-[0_4px_0_#15803d] active:shadow-none active:translate-y-[4px] transition-all w-full pointer-events-auto"
                                >
                                    <RotateCcw size={18} />
                                    <span className="font-bold">PLAY AGAIN</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
