import { GoogleGenAI, Type } from "@google/genai";
import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";
import { Game } from "./types";
import * as THREE from "three";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const placeholderThreeJsCode = `
export default function createScene(canvas, THREE) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.z = 5;

    const geometry = new THREE.IcosahedronGeometry(1.5, 0);
    const material = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.3, metalness: 0.8 });
    const shape = new THREE.Mesh(geometry, material);
    scene.add(shape);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);
    
    let animationFrameId;

    function animate() {
        animationFrameId = requestAnimationFrame(animate);
        shape.rotation.x += 0.005;
        shape.rotation.y += 0.005;
        renderer.render(scene, camera);
    }

    animate();

    const resizeObserver = new ResizeObserver(entries => {
        const { width, height } = entries[0].contentRect;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
    resizeObserver.observe(canvas);

    return {
        cleanup: () => {
            cancelAnimationFrame(animationFrameId);
            resizeObserver.disconnect();
            renderer.dispose();
            geometry.dispose();
            material.dispose();
        },
        controls: {
            move: (x, z) => {
                shape.position.x += x * 0.1;
                shape.position.z += z * 0.1;
            },
            look: (x, y) => {},
            run: (isPressed) => {},
            sit: (isPressed) => {},
        }
    };
}
`;

const SHOWCASE_GAMES: Game[] = [
    {
        id: 'showcase-1',
        title: 'Alien Waterworld',
        prompt: 'A serene underwater exploration game on an alien planet with glowing flora and strange rock formations.',
        author: 'Lisha',
        thumbnailUrl: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=800&auto=format&fit=crop',
        threeJsCode: placeholderThreeJsCode,
        assets: {
            models: [{name: "Player Submarine", description: "Small one-person submersible."}, {name: "Glowing Coral", description: "Bioluminescent coral structures."}],
            textures: [{name: "Water Caustics", description: "Light patterns on the sea floor."}, {name: "Rock Texture", description: "Mossy alien rock texture."}],
            sounds: [{name: "Submarine Hum", description: "Low hum of the submarine engine."}, {name: "Ambient Bubbles", description: "Gentle bubbling sound effect."}],
            controls: [{name: "Move", description: "WASD or On-screen joystick to pilot."}],
        }
    },
    {
        id: 'showcase-2',
        title: 'Neonwave Sunrise Striker',
        prompt: 'A retro-futuristic driving game, speeding towards a neon sunrise through a landscape of abstract shapes.',
        author: 'Shader_Base',
        thumbnailUrl: 'https://images.unsplash.com/photo-1554147090-e1221a04a025?q=80&w=800&auto=format&fit=crop',
        threeJsCode: placeholderThreeJsCode,
        assets: {
            models: [{name: "Player Car", description: "Sleek, 80s-style sports car."}, {name: "Geometric Shapes", description: "Floating pyramids and cubes."}],
            textures: [{name: "Grid Road", description: "Endless road with a glowing grid pattern."}],
            sounds: [{name: "Synthwave Track", description: "Upbeat electronic background music."}, {name: "Engine Roar", description: "Powerful car engine sound."}],
            controls: [{name: "Steer", description: "A/D or Joystick to steer left/right."}],
        }
    },
    {
        id: 'showcase-3',
        title: 'Cavernous Caution',
        prompt: 'A tense, atmospheric game about exploring a dark, dangerous cave system with only a headlamp.',
        author: 'Lordback',
        thumbnailUrl: 'https://images.unsplash.com/photo-1521028242489-b0f34c9ce707?q=80&w=800&auto=format&fit=crop',
        threeJsCode: placeholderThreeJsCode,
        assets: {
            models: [{name: "Cave Sections", description: "Modular cave tunnel pieces."}, {name: "Crystals", description: "Geodes and crystals that glitter."}],
            textures: [{name: "Wet Cave Wall", description: "Texture for damp cave surfaces."}],
            sounds: [{name: "Water Drips", description: "Echoing water droplet sounds."}, {name: "Footsteps", description: "Crunching footsteps on gravel."}],
            controls: [{name: "Move", description: "WASD/Joystick to walk."}, {name: "Toggle Light", description: "Button to turn headlamp on/off."}],
        }
    },
    {
        id: 'showcase-4',
        title: 'Portal Demo',
        prompt: 'A mind-bending puzzle game inspired by Portal, using physics and portals to navigate test chambers.',
        author: 'Jason',
        thumbnailUrl: 'https://images.unsplash.com/photo-1581333100578-93663634127c?q=80&w=800&auto=format&fit=crop',
        threeJsCode: placeholderThreeJsCode,
        assets: {
            models: [{name: "Portal Gun", description: "Device for creating portals."}, {name: "Weighted Cube", description: "A companion cube for puzzles."}],
            textures: [{name: "Clean Panel", description: "White panel texture for chamber walls."}],
            sounds: [{name: "Portal Shot", description: "Sound of a portal being fired."}, {name: "Button Press", description: "Sound for activating switches."}],
            controls: [{name: "Move", description: "Walk around."}, {name: "Shoot Portals", description: "Mouse clicks to fire portals."}],
        }
    },
    {
        id: 'showcase-5',
        title: 'TSITP: The Game',
        prompt: 'An interactive story game based on "The Summer I Turned Pretty," exploring relationships and summer moments.',
        author: 'Jason',
        thumbnailUrl: 'https://images.unsplash.com/photo-1475503572774-15a45e5d60b9?q=80&w=800&auto=format&fit=crop',
        threeJsCode: placeholderThreeJsCode,
        assets: {
            models: [{name: "Beach House", description: "A detailed model of the summer house."}, {name: "Characters", description: "Models for the main characters."}],
            textures: [{name: "Sandy Beach", description: "Texture for the beach environment."}],
            sounds: [{name: "Ocean Waves", description: "Calm sound of waves on the shore."}, {name: "Dialogue Clips", description: "Voice lines for characters."}],
            controls: [{name: "Interact", description: "Click to interact with objects/people."}],
        }
    },
    {
        id: 'showcase-6',
        title: 'Megabonk 3D',
        prompt: 'A chaotic, top-down 3D survival game where you fight off endless hordes of pixelated enemies.',
        author: 'Lisha',
        thumbnailUrl: 'https://images.unsplash.com/photo-1599420229399-52d3a2a61138?q=80&w=800&auto=format&fit=crop',
        threeJsCode: placeholderThreeJsCode,
        assets: {
            models: [{name: "Player Character", description: "Pixel-art style hero."}, {name: "Enemy Sprites", description: "Various enemy types."}],
            textures: [{name: "Pixel Ground", description: "A retro, tiled ground texture."}],
            sounds: [{name: "8-bit Attack", description: "Classic video game attack sound."}, {name: "Explosion", description: "Pixelated explosion SFX."}],
            controls: [{name: "Move", description: "WASD/Joystick movement."}],
        }
    }
];


const assetSchema = {
    type: Type.OBJECT,
    properties: { name: { type: Type.STRING }, description: { type: Type.STRING } },
    required: ['name', 'description']
};
const gameSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    threeJsCode: { type: Type.STRING },
    assets: {
        type: Type.OBJECT,
        properties: {
            models: { type: Type.ARRAY, items: assetSchema },
            textures: { type: Type.ARRAY, items: assetSchema },
            sounds: { type: Type.ARRAY, items: assetSchema },
            controls: { type: Type.ARRAY, items: assetSchema }
        },
        required: ['models', 'textures', 'sounds', 'controls']
    }
  },
  required: ['title', 'threeJsCode', 'assets']
};

interface GameControls {
  move: (x: number, z: number) => void; look: (x: number, y: number) => void; run: (isPressed: boolean) => void; sit: (isPressed: boolean) => void;
}

function Joystick({ onMove }: { onMove: (x: number, z: number) => void }) {
  const handleRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const maxDiff = 40;

  const handleTouchStart = (e: React.TouchEvent) => { if (e.touches.length === 1) { dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; } };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!dragStart.current || e.touches.length !== 1) return;
    let diffX = e.touches[0].clientX - dragStart.current.x;
    let diffY = e.touches[0].clientY - dragStart.current.y;
    const angle = Math.atan2(diffY, diffX);
    const distance = Math.min(Math.sqrt(diffX * diffX + diffY * diffY), maxDiff);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    if (handleRef.current) handleRef.current.style.transform = `translate(${x}px, ${y}px)`;
    onMove(x / maxDiff, -y / maxDiff);
  };
  const handleTouchEnd = () => {
    dragStart.current = null;
    if (handleRef.current) handleRef.current.style.transform = 'translate(0px, 0px)';
    onMove(0, 0);
  };

  return (
    <div onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} className="w-32 h-32 bg-gray-500/30 rounded-full flex items-center justify-center select-none">
      <div ref={handleRef} className="w-16 h-16 bg-gray-400/50 rounded-full border-2 border-gray-300/80 transition-transform duration-75 ease-linear"></div>
    </div>
  );
}

function GamePreview({ game, onControlsReady }: { game: Game, onControlsReady: (controls: GameControls | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!game || !canvasRef.current) return;
    let gameModuleInstance: { cleanup: () => void; controls: GameControls } | null = null;
    const canvas = canvasRef.current;
    (async () => {
      try {
        const blob = new Blob([game.threeJsCode], { type: 'application/javascript' });
        const objectURL = URL.createObjectURL(blob);
        const gameModule = await import(/* @vite-ignore */ objectURL);
        URL.revokeObjectURL(objectURL);
        if (gameModule.default && typeof gameModule.default === 'function') {
          gameModuleInstance = gameModule.default(canvas, THREE);
          onControlsReady(gameModuleInstance?.controls ?? null);
        }
      } catch (error) { console.error("Error executing game code:", error); }
    })();
    return () => { gameModuleInstance?.cleanup?.(); onControlsReady(null); };
  }, [game]);
  return <canvas ref={canvasRef} className="w-full h-full" />;
}

function AssetList({ assets }: { assets: Game['assets'] }) {
    const assetCategories = [
        { title: 'نماذج ثلاثية الأبعاد', key: 'models', icon: 'fa-solid fa-cube' },
        { title: 'الخامات', key: 'textures', icon: 'fa-solid fa-image' },
        { title: 'الأصوات والموسيقى', key: 'sounds', icon: 'fa-solid fa-volume-high' },
        { title: 'عناصر التحكم', key: 'controls', icon: 'fa-solid fa-gamepad' },
    ] as const;
    return (
        <div className="p-6 h-full overflow-y-auto bg-gray-800/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {assetCategories.map(category => (
                    (assets[category.key] && assets[category.key].length > 0) && (
                        <div key={category.key} className="bg-gray-900/70 p-4 rounded-lg shadow-md">
                            <h3 className="font-bold text-lg mb-3 text-primary-400">
                                <i className={`${category.icon} ms-3 w-5 text-center`}></i>{category.title}
                            </h3>
                            <ul className="space-y-2">
                                {assets[category.key].map((asset) => (
                                    <li key={asset.name} className="bg-gray-800 p-3 rounded shadow-sm">
                                        <p className="font-bold text-gray-200">{asset.name}</p>
                                        <p className="text-sm text-gray-400">{asset.description}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )
                ))}
            </div>
        </div>
    );
}

// FIX: Correctly type GameCard as a React Function Component to resolve type error with 'key' prop.
const GameCard: React.FC<{ game: Game; onPlay: () => void; onCreateFrom: () => void; }> = ({ game, onPlay, onCreateFrom }) => {
    return (
        <div className="group w-full aspect-[4/3] rounded-lg bg-gray-900 border border-gray-800 overflow-hidden shadow-lg transition-all duration-300 ease-in-out hover:shadow-primary-700/20 hover:border-primary-600 hover:-translate-y-1">
            <div className="relative w-full h-full">
                <img src={game.thumbnailUrl} alt={game.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>

                <div className="absolute bottom-0 start-0 end-0 p-3 flex flex-col justify-end h-full">
                    <div>
                        <h3 className="font-bold text-white text-md truncate">{game.title}</h3>
                        <p className="text-xs text-gray-400 truncate mb-2">By {game.author}</p>
                        <div className="flex items-center justify-between gap-2 border-t border-gray-200/20 pt-2">
                            <button 
                                onClick={onCreateFrom} 
                                className="w-full bg-gray-500/20 backdrop-blur-sm text-gray-200 text-xs font-bold py-2 px-3 rounded-md hover:bg-gray-500/40 transition-colors"
                            >
                                إنشاء من
                            </button>
                            <button 
                                onClick={onPlay} 
                                className="flex-shrink-0 w-10 h-9 bg-gray-500/20 backdrop-blur-sm text-gray-200 rounded-md hover:bg-primary-600 hover:text-white flex items-center justify-center transition-colors"
                                aria-label={`Play ${game.title}`}
                            >
                                <i className="fa-solid fa-play"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

function GameModal({ game, onClose }: { game: Game | null, onClose: () => void }) {
    const [activeTab, setActiveTab] = useState<'game' | 'assets'>('game');
    const gameControlsRef = useRef<GameControls | null>(null);

    useEffect(() => {
        if(game) setActiveTab('game');
    }, [game]);

    if (!game) return null;

    const handleActionButton = (action: 'run' | 'sit', isPressed: boolean) => gameControlsRef.current?.[action](isPressed);

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="w-full h-full max-w-6xl max-h-[90vh] flex flex-col bg-gray-900 rounded-lg shadow-2xl overflow-hidden border border-gray-700" onClick={e => e.stopPropagation()}>
                 <div className="flex-shrink-0 flex items-center justify-between p-3 border-b border-gray-700">
                    <div className="min-w-0">
                        <h4 className="font-bold text-lg text-gray-100 truncate">{game.title}</h4>
                        <p className="text-sm text-gray-400 truncate">{game.prompt}</p>
                    </div>
                    <button onClick={onClose} className="ms-4 w-8 h-8 flex-shrink-0 flex items-center justify-center text-gray-500 hover:bg-gray-700 rounded-full transition-colors" aria-label="إغلاق معاينة اللعبة">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div className="flex-shrink-0 border-b border-gray-700">
                    <nav className="-mb-px flex space-x-4 px-4 space-x-reverse">
                        <button onClick={() => setActiveTab('game')} className={`px-3 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${activeTab === 'game' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}>
                            <i className="fa-solid fa-play ms-2"></i>اللعبة
                        </button>
                        <button onClick={() => setActiveTab('assets')} className={`px-3 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${activeTab === 'assets' ? 'border-primary-500 text-primary-400' : 'border-transparent text-gray-400 hover:text-gray-200'}`}>
                           <i className="fa-solid fa-box-archive ms-2"></i>الأصول
                        </button>
                    </nav>
                </div>
                
                <div className="flex-1 relative bg-black">
                    {activeTab === 'game' && (
                        <>
                            <GamePreview game={game} onControlsReady={(controls) => { gameControlsRef.current = controls; }} />
                            <div className="touch-controls absolute inset-0 pointer-events-none">
                                <div className="absolute bottom-10 start-10 pointer-events-auto">
                                    <Joystick onMove={(x, z) => gameControlsRef.current?.move(x, z)} />
                                </div>
                                <div className="absolute bottom-10 end-10 flex flex-col gap-4 pointer-events-auto">
                                    <button onTouchStart={() => handleActionButton('sit', true)} onTouchEnd={() => handleActionButton('sit', false)} className="w-16 h-16 bg-blue-500/50 text-white font-bold rounded-full border-2 border-blue-300/80 flex items-center justify-center">Sit</button>
                                    <button onTouchStart={() => handleActionButton('run', true)} onTouchEnd={() => handleActionButton('run', false)} className="w-16 h-16 bg-green-500/50 text-white font-bold rounded-full border-2 border-green-300/80 flex items-center justify-center">Run</button>
                                </div>
                            </div>
                        </>
                    )}
                    {activeTab === 'assets' && <AssetList assets={game.assets} />}
                </div>
            </div>
        </div>
    )
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [games, setGames] = useState<Game[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'showcase' | 'myGames'>('showcase');
  const [modalGame, setModalGame] = useState<Game | null>(null);

  useEffect(() => {
    try {
      const savedGames = localStorage.getItem("gameforge_games");
      if (savedGames) setGames(JSON.parse(savedGames));
    } catch (e) { console.error("Failed to load games from localStorage", e); }
  }, []);

  const saveGames = (newGames: Game[]) => {
    setGames(newGames);
    localStorage.setItem("gameforge_games", JSON.stringify(newGames));
  }

  const handleCreateFrom = (basePrompt: string) => {
    setPrompt(basePrompt);
    const inputElement = document.getElementById('prompt-input');
    inputElement?.focus();
    inputElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || loading) return;

    setLoading(true);
    setModalGame(null);
    setError(null);
    
    const generationPrompt = `You are an expert 3D game designer and Three.js developer. Your task is to generate a self-contained JavaScript ES module that uses Three.js to create a simple, interactive, animated 3D scene based on the user's prompt. Your response MUST be a JSON object that adheres to the provided schema. The "threeJsCode" must export a default function that takes a canvas and the THREE object, and returns an object with a 'cleanup' function and a 'controls' object {move, look, run, sit}. The game MUST be controllable via both keyboard/mouse and the exported controls. User prompt: "${prompt}"`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro", contents: generationPrompt,
        config: { responseMimeType: "application/json", responseSchema: gameSchema, thinkingConfig: { thinkingBudget: 32768 } },
      });

      const gameData = JSON.parse(response.text.trim());
      const newGame: Game = {
        id: new Date().toISOString(), prompt: prompt, title: gameData.title, threeJsCode: gameData.threeJsCode, assets: gameData.assets,
        author: "You", thumbnailUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=800&auto=format&fit=crop',
      };
      const updatedGames = [newGame, ...games];
      saveGames(updatedGames);
      setActiveView('myGames');
      setPrompt("");
    } catch (err) {
      console.error("Game generation failed:", err);
      let errorMessage = "Sorry, an unknown error occurred.";
      if (err instanceof Error) {
          if (err.message.toLowerCase().includes("safety")) errorMessage = "Your prompt was blocked for safety reasons.";
          else if (err.message.toLowerCase().includes("429")) errorMessage = "The AI is busy. Please try again in a moment.";
          else if (err.message.includes("format") || err.message.includes("empty")) errorMessage = "The AI's response was not in the correct format. Try simplifying your prompt.";
      }
      setError(errorMessage);
    } finally { setLoading(false); }
  };
  
  const currentGames = activeView === 'showcase' ? SHOWCASE_GAMES : games;

  return (
    <div className="flex flex-col h-screen w-full bg-black font-sans text-gray-200 bg-grid">
      <header className="flex-shrink-0 border-b border-gray-800 bg-black/50 backdrop-blur-sm z-20 sticky top-0">
          <div className="px-6 h-16 flex items-center justify-between">
              <h1 className="text-xl font-bold text-primary-400">
                  <i className="fa-solid fa-wand-magic-sparkles me-3"></i>GameForge AI
              </h1>
              <nav className="flex space-x-2 space-x-reverse">
                  <button onClick={() => setActiveView('showcase')} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeView === 'showcase' ? 'bg-primary-600 text-white' : 'hover:bg-gray-800'}`}>المعرض</button>
                  <button onClick={() => setActiveView('myGames')} className={`relative px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeView === 'myGames' ? 'bg-primary-600 text-white' : 'hover:bg-gray-800'}`}>
                    ألعابي
                    {games.length > 0 && <span className="absolute -top-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-mono text-white">{games.length}</span>}
                  </button>
              </nav>
          </div>
          <div className="px-6 py-3 border-t border-gray-800">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 -mb-2 no-scrollbar">
                  {['المعرض', 'رومنسي', 'تسويق', 'تطبيقات', '3D', 'رعب', 'قوالب', 'VR', 'Discord Faves', 'Web3'].map((tag, index) => (
                      <button key={tag} className={`px-4 py-1.5 text-xs font-bold rounded-full transition-colors flex-shrink-0 ${index === 0 ? 'bg-primary-500 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                          {tag}
                      </button>
                  ))}
              </div>
          </div>
      </header>

      <main className="flex-1 p-6 overflow-y-auto">
          {currentGames.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {currentGames.map(game => <GameCard key={game.id} game={game} onPlay={() => setModalGame(game)} onCreateFrom={() => handleCreateFrom(game.prompt)} /> )}
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                <i className="fa-solid fa-box-open text-6xl mb-4"></i>
                <h3 className="text-2xl font-bold">فارغ هنا</h3>
                <p>ستظهر الألعاب التي أنشأتها هنا.</p>
             </div>
          )}
      </main>
      
      <div className="flex-shrink-0 p-4 border-t border-gray-800 bg-black/70 backdrop-blur-sm z-10">
          <form onSubmit={handleSubmit} className="flex items-center gap-4 max-w-4xl mx-auto">
              <input id="prompt-input" type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="مثال: معركة فضائية بوليجون منخفض مع كويكبات وأشعة ليزر" disabled={loading} className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition border border-gray-700 focus:border-primary-500" />
              <button type="submit" disabled={loading || !prompt} className="px-6 py-3 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex-shrink-0">
                  <i className="fa-solid fa-bolt me-2"></i>
                  {loading ? "جاري الإنشاء..." : "إنشاء لعبة"}
              </button>
          </form>
          {error && !loading && (
            <div className="max-w-4xl mx-auto mt-3 bg-red-900/50 border border-red-500/50 text-red-300 px-4 py-2 rounded-lg flex items-center justify-between" role="alert">
                <span className="text-sm">{error}</span>
                <button onClick={() => setError(null)} className="ms-4 text-red-300 hover:text-white" aria-label="إغلاق الخطأ"><i className="fa-solid fa-xmark"></i></button>
            </div>
          )}
      </div>

      <GameModal game={modalGame} onClose={() => setModalGame(null)} />

      {loading && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
              <svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <p className="text-white mt-4 text-lg">الذكاء الاصطناعي يبني لعبتك...</p>
          </div>
      )}
    </div>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<Home />);
}