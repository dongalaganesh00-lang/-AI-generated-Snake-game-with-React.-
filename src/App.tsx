/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  Music, 
  Gamepad2, 
  Trophy, 
  RefreshCw,
  Zap,
  Disc
} from 'lucide-react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;
const MIN_SPEED = 60;

const SONGS = [
  {
    id: 1,
    title: "Quantum Flux",
    artist: "SynthAI",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "cyan",
  },
  {
    id: 2,
    title: "Digital Horizon",
    artist: "Neural Beats",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "magenta",
  },
  {
    id: 3,
    title: "Neon Echoes",
    artist: "Cyber Flow",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "green",
  }
];

// --- Helper Functions ---
const getRandomPosition = () => ({
  x: Math.floor(Math.random() * GRID_SIZE),
  y: Math.floor(Math.random() * GRID_SIZE),
});

export default function App() {
  // --- Game State ---
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 15, y: 10 });
  const [direction, setDirection] = useState({ x: 0, y: -1 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  // --- Music State ---
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentSong = SONGS[currentSongIndex];

  // --- Game Loop ---
  const moveSnake = useCallback(() => {
    if (isGameOver || !isPlaying) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Collision with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check for food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => {
          const newScore = s + 10;
          if (newScore > highScore) setHighScore(newScore);
          return newScore;
        });
        setFood(getRandomPosition());
        setSpeed((s) => Math.max(MIN_SPEED, s - SPEED_INCREMENT));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPlaying, highScore]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ': // Space to start/pause
          if (isGameOver) {
            resetGame();
          } else {
            setIsPlaying(!isPlaying);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isPlaying, isGameOver]);

  useEffect(() => {
    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [moveSnake, speed]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(getRandomPosition());
    setDirection({ x: 0, y: -1 });
    setIsGameOver(false);
    setIsPlaying(true);
    setScore(0);
    setSpeed(INITIAL_SPEED);
  };

  // --- Music Controls ---
  const toggleMusic = () => {
    if (isMusicPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play().catch(console.error);
    }
    setIsMusicPlaying(!isMusicPlaying);
  };

  const skipForward = () => {
    setCurrentSongIndex((prev) => (prev + 1) % SONGS.length);
    setIsMusicPlaying(true);
  };

  const skipBackward = () => {
    setCurrentSongIndex((prev) => (prev - 1 + SONGS.length) % SONGS.length);
    setIsMusicPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = currentSong.url;
      if (isMusicPlaying) {
        audioRef.current.play().catch(console.error);
      }
    }
  }, [currentSongIndex]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-[#050505] overflow-hidden font-sans">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-magenta-500/10 rounded-full blur-[100px]" />
      </div>

      <audio ref={audioRef} onEnded={skipForward} />

      <main className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar: Score & Info */}
        <section className="lg:col-span-3 space-y-6 order-2 lg:order-1">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                <Gamepad2 size={24} />
              </div>
              <h2 className="text-xl font-bold tracking-tight">ARCADE</h2>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5">
                <div className="flex items-center justify-between text-xs font-medium text-white/40 uppercase tracking-widest mb-1">
                  <span>Score</span>
                  <Zap size={12} className="text-cyan-400" />
                </div>
                <div 
                  data-text={score}
                  className="text-6xl font-digital font-bold text-white tabular-nums neon-text-cyan glitch-text"
                >
                  {score}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5">
                <div className="flex items-center justify-between text-xs font-medium text-white/40 uppercase tracking-widest mb-1">
                  <span>Record</span>
                  <Trophy size={12} className="text-magenta-400" />
                </div>
                <div 
                  data-text={highScore}
                  className="text-6xl font-digital font-bold text-white tabular-nums neon-text-magenta glitch-text"
                >
                  {highScore}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl"
          >
            <h3 className="text-xs font-bold text-white/30 uppercase tracking-[0.2em] mb-4">How to Play</h3>
            <ul className="space-y-3 text-sm text-white/60">
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-mono border border-white/10">↑</span>
                <span>Move Up</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-mono border border-white/10">↓</span>
                <span>Move Down</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-mono border border-white/10">←</span>
                <span>Move Left</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-mono border border-white/10">→</span>
                <span>Move Right</span>
              </li>
              <li className="pt-2 flex items-center gap-3 opacity-50">
                <span className="w-auto px-2 h-8 rounded-lg bg-white/5 flex items-center justify-center font-mono border border-white/10">Space</span>
                <span>Pause / Resume</span>
              </li>
            </ul>
          </motion.div>
        </section>

        {/* Center: Snake Game */}
        <section className="lg:col-span-6 relative order-1 lg:order-2 flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`relative p-2 rounded-[2rem] border-2 shadow-2xl transition-all duration-700 ${
              currentSong.color === 'cyan' ? 'neon-border-cyan' : 
              currentSong.color === 'magenta' ? 'border-magenta-500 neon-glow-magenta shadow-magenta-500/20' : 
              'border-green-500 neon-glow-green shadow-green-500/20'
            }`}
          >
            <div 
              className="bg-black rounded-3xl overflow-hidden relative"
              style={{
                width: 'min(80vw, 400px)',
                height: 'min(80vw, 400px)',
                display: 'grid',
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
              }}
            >
              <AnimatePresence>
                {/* Food */}
                <motion.div
                  key="food"
                  initial={{ scale: 0 }}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className={`rounded-full m-1 ${
                    currentSong.color === 'cyan' ? 'bg-cyan-400' : 
                    currentSong.color === 'magenta' ? 'bg-magenta-400' : 'bg-green-400'
                  }`}
                  style={{
                    gridColumnStart: food.x + 1,
                    gridRowStart: food.y + 1,
                    boxShadow: `0 0 10px ${
                      currentSong.color === 'cyan' ? '#22d3ee' : 
                      currentSong.color === 'magenta' ? '#e879f9' : '#4ade80'
                    }`
                  }}
                />

                {/* Snake */}
                {snake.map((segment, i) => (
                  <motion.div
                    key={`${segment.x}-${segment.y}-${i}`}
                    layout
                    className={`rounded-[4px] border ${
                      currentSong.color === 'cyan' ? 'bg-cyan-500 border-cyan-300' : 
                      currentSong.color === 'magenta' ? 'bg-magenta-500 border-magenta-300' : 'bg-green-500 border-green-300'
                    }`}
                    style={{
                      gridColumnStart: segment.x + 1,
                      gridRowStart: segment.y + 1,
                      opacity: 1 - i / snake.length * 0.7,
                    }}
                  />
                ))}
              </AnimatePresence>

              {/* Game Over Overlay */}
              <AnimatePresence>
                {(isGameOver || !isPlaying) && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20"
                  >
                    {isGameOver ? (
                      <>
                        <h2 className="text-4xl font-black mb-2 tracking-tighter text-red-500">GAME OVER</h2>
                        <p className="text-white/60 mb-8 max-w-[200px]">The sequence has collapsed. Final score: {score}</p>
                        <button 
                          onClick={resetGame}
                          className="group flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-bold transition-all hover:scale-105 active:scale-95"
                        >
                          <RefreshCw size={20} className="group-hover:rotate-180 transition-transform duration-500" />
                          REBOOT
                        </button>
                      </>
                    ) : (
                      <>
                        <h2 className="text-4xl font-black mb-4 tracking-tighter">READY?</h2>
                        <button 
                          onClick={() => setIsPlaying(true)}
                          className={`group flex items-center gap-3 text-black px-10 py-5 rounded-full font-bold transition-all hover:scale-105 active:scale-95 ${
                            currentSong.color === 'cyan' ? 'bg-cyan-400' : 
                            currentSong.color === 'magenta' ? 'bg-magenta-400' : 'bg-green-400'
                          }`}
                        >
                          <Play size={24} fill="black" />
                          START SEQUENCE
                        </button>
                        <p className="mt-6 text-white/40 text-sm animate-pulse">Press SPACE to toggle</p>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <footer className="mt-8 text-center text-white/20 uppercase tracking-[0.3em] text-[10px] font-mono">
            Experimental Build v1.0.4 / Neural Arcade Interface
          </footer>
        </section>

        {/* Right Sidebar: Music Player */}
        <section className="lg:col-span-3 order-3">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl relative overflow-hidden h-full flex flex-col"
          >
            {/* Animated Disc in background */}
            <motion.div 
              animate={{ rotate: isMusicPlaying ? 360 : 0 }}
              transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
              className="absolute -top-10 -right-10 opacity-5 pointer-events-none"
            >
              <Disc size={200} />
            </motion.div>

            <div className="flex items-center gap-3 mb-8 relative z-10">
              <div className="p-2 rounded-xl bg-magenta-500/20 text-magenta-400">
                <Music size={24} />
              </div>
              <h2 className="text-xl font-bold tracking-tight uppercase">Playlist</h2>
            </div>

            <div className="flex-1 space-y-4 relative z-10 mb-8">
              {SONGS.map((song, i) => (
                <button
                  key={song.id}
                  onClick={() => {
                    setCurrentSongIndex(i);
                    setIsMusicPlaying(true);
                  }}
                  className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all border group ${
                    currentSongIndex === i 
                      ? 'bg-white/10 border-white/20' 
                      : 'bg-transparent border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    song.color === 'cyan' ? 'bg-cyan-500/20 text-cyan-400' :
                    song.color === 'magenta' ? 'bg-magenta-500/20 text-magenta-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {currentSongIndex === i && isMusicPlaying ? (
                       <div className="flex items-end gap-1 h-3">
                          <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-current rounded-full" />
                          <motion.div animate={{ height: [8, 12, 8] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-1 bg-current rounded-full" />
                          <motion.div animate={{ height: [6, 10, 6] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1 bg-current rounded-full" />
                       </div>
                    ) : <Play size={16} fill="currentColor" />}
                  </div>
                  <div className="text-left overflow-hidden">
                    <div className={`text-sm font-bold truncate ${currentSongIndex === i ? 'text-white' : 'text-white/60 group-hover:text-white/80'}`}>
                      {song.title}
                    </div>
                    <div className="text-xs text-white/30 truncate">{song.artist}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Now Playing Controls */}
            <div className="pt-6 border-t border-white/10 relative z-10">
              <div className="mb-4">
                <div className="text-[10px] font-bold text-magenta-500 uppercase tracking-widest mb-1">Now Playing</div>
                <div className="text-lg font-bold">{currentSong.title}</div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button 
                  onClick={skipBackward}
                  className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <SkipBack size={20} fill="white" />
                </button>

                <button 
                  onClick={toggleMusic}
                  className={`w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-lg ${
                    currentSong.color === 'cyan' ? 'bg-cyan-500 shadow-cyan-500/30' : 
                    currentSong.color === 'magenta' ? 'bg-magenta-500 shadow-magenta-500/30' : 
                    'bg-green-500 shadow-green-500/30'
                  }`}
                >
                  {isMusicPlaying ? <Pause size={28} fill="white" /> : <Play size={28} fill="white" className="ml-1" />}
                </button>

                <button 
                  onClick={skipForward}
                  className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <SkipForward size={20} fill="white" />
                </button>
              </div>

              <div className="mt-6 flex items-center gap-4 text-white/30">
                <Volume2 size={16} />
                <div className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full ${
                       currentSong.color === 'cyan' ? 'bg-cyan-500' : 
                       currentSong.color === 'magenta' ? 'bg-magenta-500' : 'bg-green-500'
                    }`}
                    initial={{ width: '60%' }}
                    animate={{ width: isMusicPlaying ? '80%' : '60%' }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Dynamic Grid Background Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" 
        style={{ 
          backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', 
          backgroundSize: '40px 40px' 
        }} 
      />
    </div>
  );
}
