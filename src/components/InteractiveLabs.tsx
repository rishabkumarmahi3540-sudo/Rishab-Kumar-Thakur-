import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Terminal,
  Cpu,
  Lightbulb,
} from 'lucide-react';
import type { LabType } from '../data/curriculum';
import { runBeginnerPython } from '../lib/pythonRunner';

interface InteractiveLabProps {
  labType: LabType;
  prompt: string;
  pythonStarter?: string;
  pythonExpectedHint?: string;
  onAskTeacher?: (question: string) => void;
}

export const InteractiveLab: React.FC<InteractiveLabProps> = ({
  labType,
  prompt,
  pythonStarter,
  pythonExpectedHint,
  onAskTeacher,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-base font-semibold text-slate-900">
            Hands-On Interactive Lab
          </h4>
          <p className="text-sm text-slate-600 mt-0.5">{prompt}</p>
        </div>
        {onAskTeacher && (
          <button
            type="button"
            onClick={() =>
              onAskTeacher(
                `Can you help me understand how this ${labType.replace('-', ' ')} lab works in simple English?`
              )
            }
            className="text-xs font-medium text-sky-700 hover:text-sky-900 underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Need a hint? Ask AI Teacher
          </button>
        )}
      </div>
      <div className="p-6">
        {labType === 'binary' && <BinaryLab />}
        {labType === 'logic-gates' && <LogicGatesLab />}
        {labType === 'flowchart' && <FlowchartLab />}
        {labType === 'python' && (
          <PythonPlaygroundLab
            starter={pythonStarter || 'print("Hello, World!")'}
            hint={pythonExpectedHint}
            onAskTeacher={onAskTeacher}
          />
        )}
        {labType === 'motherboard' && <MotherboardLab />}
        {labType === 'ports' && <PortsLab />}
        {labType === 'cpu-cycle' && <CpuCycleLab />}
        {labType === 'ohms-law' && <OhmsLawLab />}
        {labType === 'led-breadboard' && <LedBreadboardLab />}
        {labType === 'series-parallel' && <SeriesParallelLab />}
      </div>
    </div>
  );
};

// ================= 1. BINARY SWITCHBOARD LAB =================
const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];

const BinaryLab: React.FC = () => {
  const [bits, setBits] = useState<number[]>([0, 1, 0, 0, 0, 0, 0, 1]); // 65 = 'A'
  const decimal = bits.reduce((sum, b, idx) => sum + b * BIT_WEIGHTS[idx], 0);
  const asciiChar =
    decimal >= 32 && decimal <= 126 ? String.fromCharCode(decimal) : null;

  const toggleBit = (index: number) => {
    setBits((prev) => prev.map((b, i) => (i === index ? (b ? 0 : 1) : b)));
  };

  const setPreset = (target: number) => {
    setBits(BIT_WEIGHTS.map((w) => ((target & w) > 0 ? 1 : 0)));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
        {bits.map((bit, idx) => (
          <button
            key={BIT_WEIGHTS[idx]}
            type="button"
            onClick={() => toggleBit(idx)}
            className={`flex flex-col items-center justify-center py-3 px-2 rounded-lg border transition-colors min-h-[88px] ${
              bit === 1
                ? 'bg-sky-600 border-sky-700 text-white'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span
              className={`text-xs font-mono tabular-nums ${
                bit === 1 ? 'text-sky-100' : 'text-slate-500'
              }`}
            >
              {BIT_WEIGHTS[idx]}
            </span>
            <span className="text-2xl font-mono font-semibold tabular-nums mt-1">
              {bit}
            </span>
            <span
              className={`text-[11px] font-medium mt-1 ${
                bit === 1 ? 'text-sky-100' : 'text-slate-400'
              }`}
            >
              {bit === 1 ? 'ON' : 'OFF'}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
        <div>
          <p className="text-xs text-slate-500">Binary (8-bit Byte)</p>
          <p className="text-2xl font-mono font-semibold text-slate-900 tabular-nums mt-1">
            {bits.join('')}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Decimal Number</p>
          <p className="text-2xl font-mono font-semibold text-sky-700 tabular-nums mt-1">
            {decimal}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">ASCII Character</p>
          <p className="text-2xl font-mono font-semibold text-emerald-700 mt-1">
            {asciiChar ? `"${asciiChar}"` : 'Non-printable'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <span className="text-xs text-slate-500 mr-1">Try presets:</span>
        {[
          { label: 'Letter A (65)', val: 65 },
          { label: 'Number 42', val: 42 },
          { label: 'Max Byte (255)', val: 255 },
          { label: 'Reset (0)', val: 0 },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setPreset(p.val)}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
};

// ================= 2. LOGIC GATES LAB =================
type GateType = 'AND' | 'OR' | 'NOT' | 'XOR';

const LogicGatesLab: React.FC = () => {
  const [gate, setGate] = useState<GateType>('AND');
  const [inputA, setInputA] = useState<number>(1);
  const [inputB, setInputB] = useState<number>(0);

  const output =
    gate === 'AND'
      ? inputA & inputB
      : gate === 'OR'
        ? inputA | inputB
        : gate === 'NOT'
          ? inputA === 1
            ? 0
            : 1
          : inputA ^ inputB;

  const explanations: Record<GateType, string> = {
    AND: 'Outputs 1 only when BOTH Input A and Input B are ON (1).',
    OR: 'Outputs 1 when AT LEAST ONE input is ON (1).',
    NOT: 'Flips Input A to its opposite (1 becomes 0, 0 becomes 1). Input B is not used.',
    XOR: 'Outputs 1 only when Input A and Input B are DIFFERENT.',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {(['AND', 'OR', 'NOT', 'XOR'] as GateType[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGate(g)}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              gate === g
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {g} Gate
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 space-y-3">
          <button
            type="button"
            onClick={() => setInputA((v) => (v ? 0 : 1))}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-colors ${
              inputA
                ? 'bg-sky-600 border-sky-700 text-white'
                : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
            }`}
          >
            <span className="text-sm font-medium">Input A</span>
            <span className="font-mono font-semibold tabular-nums">
              {inputA} ({inputA ? 'ON' : 'OFF'})
            </span>
          </button>

          {gate !== 'NOT' && (
            <button
              type="button"
              onClick={() => setInputB((v) => (v ? 0 : 1))}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-colors ${
                inputB
                  ? 'bg-sky-600 border-sky-700 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
              }`}
            >
              <span className="text-sm font-medium">Input B</span>
              <span className="font-mono font-semibold tabular-nums">
                {inputB} ({inputB ? 'ON' : 'OFF'})
              </span>
            </button>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col items-center justify-center py-6 bg-slate-50 border border-slate-200 rounded-xl">
          <svg viewBox="0 0 220 110" className="w-52 h-28" aria-label={`${gate} logic gate diagram`}>
            <line
              x1="10"
              y1={gate === 'NOT' ? 55 : 35}
              x2="75"
              y2={gate === 'NOT' ? 55 : 35}
              stroke={inputA ? '#0284C7' : '#CBD5E1'}
              strokeWidth="4"
            />
            {gate !== 'NOT' && (
              <line
                x1="10"
                y1="75"
                x2="75"
                y2="75"
                stroke={inputB ? '#0284C7' : '#CBD5E1'}
                strokeWidth="4"
              />
            )}
            <rect
              x="70"
              y="22"
              width="80"
              height="66"
              rx="10"
              fill="#0F172A"
            />
            <text
              x="110"
              y="62"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="18"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              {gate}
            </text>
            <line
              x1="150"
              y1="55"
              x2="210"
              y2="55"
              stroke={output ? '#059669' : '#CBD5E1'}
              strokeWidth="4"
            />
          </svg>
          <p className="text-xs text-slate-600 text-center px-4 mt-1">
            {explanations[gate]}
          </p>
        </div>

        <div className="lg:col-span-4">
          <div
            className={`p-5 rounded-xl border text-center ${
              output
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <p className="text-xs font-medium text-slate-500">Gate Output</p>
            <p className="text-3xl font-mono font-bold tabular-nums mt-1">
              {output}
            </p>
            <div className="flex items-center justify-center gap-1.5 mt-2 text-xs font-semibold">
              {output ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">SIGNAL ON (TRUE)</span>
                </>
              ) : (
                <span className="text-slate-500">SIGNAL OFF (FALSE)</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ================= 3. FLOWCHART DECISION LAB =================
const FlowchartLab: React.FC = () => {
  const [score, setScore] = useState<number>(78);
  const passed = score >= 70;
  const honors = score >= 90;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-5 space-y-4">
        <div>
          <div className="flex items-center justify-between text-sm font-medium text-slate-800 mb-2">
            <label htmlFor="flowchart-score-slider">Student Score Variable</label>
            <span className="font-mono font-semibold text-sky-700 tabular-nums">
              score = {score}
            </span>
          </div>
          <input
            id="flowchart-score-slider"
            type="range"
            min={0}
            max={100}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono text-slate-400 tabular-nums mt-1">
            <span>0</span>
            <span>70 (Pass)</span>
            <span>90 (Honors)</span>
            <span>100</span>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs text-slate-800 leading-relaxed">
          <div className={honors ? 'font-bold text-emerald-700' : 'text-slate-500'}>
            if score &gt;= 90: print(&quot;Honors Badge!&quot;)
          </div>
          <div
            className={
              passed && !honors ? 'font-bold text-sky-700' : 'text-slate-500'
            }
          >
            elif score &gt;= 70: print(&quot;Passed!&quot;)
          </div>
          <div className={!passed ? 'font-bold text-amber-700' : 'text-slate-500'}>
            else: print(&quot;Review &amp; Try Again&quot;)
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col items-center gap-3 p-5 bg-slate-50 border border-slate-200 rounded-xl">
        <div className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-mono tabular-nums">
          Start: score = {score}
        </div>
        <div className="h-4 w-0.5 bg-slate-300" />
        <div className="px-5 py-2.5 rounded-lg border border-sky-300 bg-white text-xs font-semibold text-slate-900">
          Decision: Is score &gt;= 70?
        </div>
        <div className="grid grid-cols-2 gap-4 w-full max-w-md mt-2">
          <div
            className={`p-3.5 rounded-lg border text-center transition-colors ${
              passed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-white border-slate-200 text-slate-400'
            }`}
          >
            <p className="text-xs font-semibold">YES Path</p>
            <p className="text-xs mt-1">
              {honors ? 'Award Honors Badge!' : 'Mark Quiz Passed!'}
            </p>
          </div>
          <div
            className={`p-3.5 rounded-lg border text-center transition-colors ${
              !passed
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-400'
            }`}
          >
            <p className="text-xs font-semibold">NO Path</p>
            <p className="text-xs mt-1">Show Helpful Hint &amp; Retry</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ================= 4. LIVE PYTHON PLAYGROUND LAB =================
const PythonPlaygroundLab: React.FC<{
  starter: string;
  hint?: string;
  onAskTeacher?: (question: string) => void;
}> = ({ starter, hint, onAskTeacher }) => {
  const [code, setCode] = useState(starter);
  const [output, setOutput] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasRun, setHasRun] = useState(false);

  useEffect(() => {
    setCode(starter);
    const initial = runBeginnerPython(starter);
    setOutput(initial.output);
    setError(initial.error);
    setHasRun(true);
  }, [starter]);

  const handleRun = () => {
    const res = runBeginnerPython(code);
    setOutput(res.output);
    setError(res.error);
    setHasRun(true);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 flex flex-col border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-900 text-slate-200 flex items-center justify-between">
            <span className="text-xs font-mono flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-sky-400" />
              main.py
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCode(starter)}
                className="px-2.5 py-1 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded transition-colors whitespace-nowrap"
              >
                <Play className="w-3 h-3" />
                Run Python
              </button>
            </div>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            rows={10}
            aria-label="Python code editor"
            className="w-full p-4 bg-[#0F172A] text-slate-100 font-mono text-sm leading-relaxed focus:outline-none resize-y"
          />
        </div>

        <div className="lg:col-span-5 flex flex-col border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Program Output
            </span>
            {error && onAskTeacher && (
              <button
                type="button"
                onClick={() =>
                  onAskTeacher(
                    `My Python code gave this error: "${error}". Here is my code:\n${code}\nCan you explain how to fix it in simple English?`
                  )
                }
                className="text-xs font-medium text-sky-700 hover:text-sky-900 underline whitespace-nowrap"
              >
                Ask AI Teacher to fix
              </button>
            )}
          </div>
          <div className="p-4 flex-1 font-mono text-sm space-y-1.5 min-h-[200px]">
            {!hasRun && (
              <p className="text-slate-400 text-xs">
                Click &quot;Run Python&quot; to see your output here.
              </p>
            )}
            {output.map((line, i) => (
              <div key={i} className="text-slate-900 whitespace-pre-wrap">
                {line}
              </div>
            ))}
            {hasRun && output.length === 0 && !error && (
              <p className="text-slate-400 text-xs">
                Program finished with no printed output. Try adding print(&quot;Hi!&quot;).
              </p>
            )}
            {error && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {hint && (
        <p className="text-xs text-slate-600">
          <strong className="font-semibold text-slate-800">Try this:</strong> {hint}
        </p>
      )}
    </div>
  );
};

// ================= 5. MOTHERBOARD HARDWARE EXPLORER =================
interface HardwarePart {
  id: string;
  name: string;
  role: string;
  analogy: string;
  speedNote: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const MOTHERBOARD_PARTS: HardwarePart[] = [
  {
    id: 'cpu',
    name: 'CPU (Processor)',
    role: 'Reads program instructions and performs billions of math and logic steps each second.',
    analogy: 'The brain of the computer solving problems.',
    speedNote: 'Typical speed: 3.0 to 5.0 GHz (billions of ticks/sec)',
    x: 130,
    y: 45,
    w: 96,
    h: 96,
  },
  {
    id: 'ram',
    name: 'RAM Slots (Memory)',
    role: 'Holds apps, browser tabs, and games that are open right now. Clears when power turns off.',
    analogy: 'Your open school desk for active work.',
    speedNote: 'Common sizes: 8 GB, 16 GB, or 32 GB',
    x: 265,
    y: 35,
    w: 90,
    h: 135,
  },
  {
    id: 'ssd',
    name: 'NVMe SSD (Storage)',
    role: 'Saves your operating system, Python projects, photos, and games permanently—even without power.',
    analogy: 'Your backpack or locker storing files safely.',
    speedNote: 'Common sizes: 512 GB to 2 TB',
    x: 130,
    y: 165,
    w: 115,
    h: 36,
  },
  {
    id: 'gpu',
    name: 'PCIe Slot (Graphics / GPU)',
    role: 'Connects a dedicated Graphics Card to render 3D games, videos, and train AI models fast.',
    analogy: 'A team of hundreds of artists painting pixels together.',
    speedNote: 'Processes thousands of parallel math tasks at once',
    x: 90,
    y: 220,
    w: 190,
    h: 32,
  },
  {
    id: 'io',
    name: 'Back Panel Ports (USB / HDMI)',
    role: 'Connects external devices like your monitor, keyboard, mouse, headphones, and internet cable.',
    analogy: 'The doors and windows letting info enter and leave.',
    speedNote: 'Includes USB-C, USB-A, HDMI, and Ethernet',
    x: 20,
    y: 35,
    w: 44,
    h: 145,
  },
  {
    id: 'psu',
    name: '24-Pin Power Connector',
    role: 'Brings safe, regulated low-voltage DC power from the Power Supply Unit (PSU) to the whole board.',
    analogy: 'The heart pumping steady energy to every part.',
    speedNote: 'Delivers 3.3V, 5V, and 12V rails safely',
    x: 375,
    y: 55,
    w: 28,
    h: 110,
  },
];

const MotherboardLab: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('cpu');
  const active =
    MOTHERBOARD_PARTS.find((p) => p.id === selectedId) || MOTHERBOARD_PARTS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <svg
          viewBox="0 0 430 280"
          className="w-full h-auto"
          role="img"
          aria-label="Interactive motherboard hardware map"
        >
          <rect
            x="10"
            y="10"
            width="410"
            height="260"
            rx="12"
            fill="#1E293B"
            stroke="#334155"
            strokeWidth="2"
          />
          {/* Subtle circuit traces */}
          <path
            d="M 226 90 L 265 90 M 178 141 L 178 165 M 178 201 L 178 220 M 64 95 L 130 95"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeDasharray="4 4"
            fill="none"
            opacity="0.65"
          />
          {MOTHERBOARD_PARTS.map((part) => {
            const isSelected = part.id === selectedId;
            return (
              <g
                key={part.id}
                onClick={() => setSelectedId(part.id)}
                className="cursor-pointer"
              >
                <rect
                  x={part.x}
                  y={part.y}
                  width={part.w}
                  height={part.h}
                  rx="6"
                  fill={isSelected ? '#0284C7' : '#334155'}
                  stroke={isSelected ? '#7DD3FC' : '#64748B'}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
                <text
                  x={part.x + part.w / 2}
                  y={part.y + part.h / 2 + 4}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {part.id.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-xs text-slate-500 mt-3 text-center">
          Click any highlighted component on the board to inspect it.
        </p>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {MOTHERBOARD_PARTS.map((part) => (
            <button
              key={part.id}
              type="button"
              onClick={() => setSelectedId(part.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedId === part.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {part.id.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-sky-700">
            <Cpu className="w-5 h-5 shrink-0" />
            <h5 className="text-base font-semibold text-slate-900">
              {active.name}
            </h5>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{active.role}</p>
          <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
            <p className="text-slate-600">
              <strong className="text-slate-900">Simple Analogy:</strong>{' '}
              {active.analogy}
            </p>
            <p className="font-mono text-sky-800">{active.speedNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ================= 6. INPUT / OUTPUT & PORTS LAB =================
interface PortItem {
  id: string;
  label: string;
  answer: 'Input' | 'Output' | 'Both';
  detail: string;
}

const PORT_ITEMS: PortItem[] = [
  { id: 'kb', label: 'Keyboard', answer: 'Input', detail: 'Sends keystrokes from your fingers into the computer.' },
  { id: 'mon', label: 'HDMI Monitor', answer: 'Output', detail: 'Displays video signals from the computer to your eyes.' },
  { id: 'mic', label: 'USB Microphone', answer: 'Input', detail: 'Captures your voice and converts sound into digital data.' },
  { id: 'spk', label: 'Headphones', answer: 'Output', detail: 'Plays sound waves out from the computer to your ears.' },
  { id: 'tch', label: 'Touchscreen', answer: 'Both', detail: 'Shows visuals (Output) AND senses your finger taps (Input).' },
  { id: 'usbc', label: 'USB-C Port', answer: 'Both', detail: 'Transfers data both ways, outputs video, and delivers charging power.' },
];

const PortsLab: React.FC = () => {
  const [guesses, setGuesses] = useState<Record<string, string>>({});

  const correctCount = PORT_ITEMS.filter((i) => guesses[i.id] === i.answer).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>Classify each hardware device or port below:</span>
        <span className="font-mono font-semibold text-slate-900 tabular-nums">
          Matched: {correctCount} / {PORT_ITEMS.length}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {PORT_ITEMS.map((item) => {
          const picked = guesses[item.id];
          const isCorrect = picked === item.answer;
          return (
            <div
              key={item.id}
              className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {item.label}
                </span>
                {picked && (
                  <span
                    className={`text-xs font-medium ${
                      isCorrect ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {isCorrect ? 'Correct' : 'Try again'}
                  </span>
                )}
              </div>
              <div className="flex gap-1.5">
                {(['Input', 'Output', 'Both'] as const).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() =>
                      setGuesses((prev) => ({ ...prev, [item.id]: choice }))
                    }
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                      picked === choice
                        ? choice === item.answer
                          ? 'bg-emerald-600 border-emerald-700 text-white'
                          : 'bg-amber-600 border-amber-700 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              {isCorrect && (
                <p className="text-xs text-slate-600">{item.detail}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ================= 7. CPU FETCH-DECODE-EXECUTE STEPPER =================
const CPU_STAGES = [
  {
    name: '1. Fetch',
    register: 'IR = ADD 5, 3',
    ramActive: true,
    cuActive: false,
    aluActive: false,
    detail:
      'The CPU copies the next instruction ("ADD 5, 3") out of RAM across the memory bus.',
  },
  {
    name: '2. Decode',
    register: 'Action: Addition',
    ramActive: false,
    cuActive: true,
    aluActive: false,
    detail:
      'The Control Unit translates the binary code and realizes: "I need the ALU to add 5 and 3."',
  },
  {
    name: '3. Execute',
    register: 'Result = 8',
    ramActive: false,
    cuActive: false,
    aluActive: true,
    detail:
      'The ALU calculates 5 + 3 = 8 and stores the result safely in a fast CPU register!',
  },
];

const CpuCycleLab: React.FC = () => {
  const [stageIdx, setStageIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % CPU_STAGES.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [playing]);

  const stage = CPU_STAGES[stageIdx];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className={`p-4 rounded-xl border transition-colors ${
            stage.ramActive
              ? 'bg-sky-50 border-sky-400'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <p className="text-xs font-mono text-slate-500">RAM (Memory)</p>
          <p className="text-sm font-semibold text-slate-900 mt-1">
            Instruction Queue
          </p>
          <p className="text-xs font-mono text-sky-700 mt-2">
            0x01: ADD 5, 3
          </p>
        </div>

        <div
          className={`p-4 rounded-xl border transition-colors ${
            stage.cuActive
              ? 'bg-sky-50 border-sky-400'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <p className="text-xs font-mono text-slate-500">CPU · Control Unit</p>
          <p className="text-sm font-semibold text-slate-900 mt-1">
            Decoder
          </p>
          <p className="text-xs font-mono text-slate-700 mt-2">
            {stage.cuActive ? 'Translating binary...' : 'Waiting'}
          </p>
        </div>

        <div
          className={`p-4 rounded-xl border transition-colors ${
            stage.aluActive
              ? 'bg-emerald-50 border-emerald-400'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <p className="text-xs font-mono text-slate-500">CPU · ALU</p>
          <p className="text-sm font-semibold text-slate-900 mt-1">
            Math Engine
          </p>
          <p className="text-xs font-mono text-emerald-700 mt-2 tabular-nums">
            {stage.aluActive ? '5 + 3 = 8 (Done!)' : 'Ready'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Current Stage: {stage.name}{' '}
            <span className="font-mono text-sky-700 ml-2">{stage.register}</span>
          </p>
          <p className="text-xs text-slate-600 mt-0.5">{stage.detail}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Pause' : 'Play Cycle'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStageIdx((prev) => (prev + 1) % CPU_STAGES.length);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <SkipForward className="w-3.5 h-3.5" />
            Step Forward
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStageIdx(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

// ================= 8. LIVE OHM'S LAW CIRCUIT LAB =================
const OhmsLawLab: React.FC = () => {
  const [voltage, setVoltage] = useState<number>(9);
  const [resistance, setResistance] = useState<number>(450);

  const currentAmps = voltage / resistance;
  const currentMa = Math.round(currentAmps * 1000 * 10) / 10;
  const isOverload = currentMa > 30;
  const isDim = currentMa < 5;
  const glowOpacity = Math.min(1, currentMa / 25);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      {/* Live Interactive Circuit Stage */}
      <div className="lg:col-span-7 p-5 bg-slate-50 border border-slate-200 rounded-xl">
        <svg
          viewBox="0 0 420 210"
          className="w-full h-auto"
          role="img"
          aria-label="Live Ohm's Law electronic circuit"
        >
          {/* Main wire loop */}
          <rect
            x="55"
            y="40"
            width="310"
            height="130"
            rx="16"
            fill="none"
            stroke={isOverload ? '#DC2626' : '#0284C7'}
            strokeWidth="4"
          />
          {/* Battery */}
          <rect x="26" y="75" width="58" height="60" rx="8" fill="#0F172A" />
          <text
            x="55"
            y="102"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="13"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            {voltage}V
          </text>
          <text
            x="55"
            y="120"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="10"
            fontFamily="IBM Plex Mono, monospace"
          >
            BATTERY
          </text>

          {/* Resistor on top wire */}
          <rect
            x="160"
            y="24"
            width="100"
            height="32"
            rx="6"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="2"
          />
          <text
            x="210"
            y="45"
            textAnchor="middle"
            fill="#92400E"
            fontSize="13"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            {resistance} Ω
          </text>

          {/* LED on right wire */}
          <circle
            cx="365"
            cy="105"
            r="34"
            fill={isOverload ? '#EF4444' : '#F59E0B'}
            opacity={isOverload ? 0.35 : glowOpacity * 0.4}
          />
          <circle
            cx="365"
            cy="105"
            r="20"
            fill={isOverload ? '#DC2626' : isDim ? '#CBD5E1' : '#F59E0B'}
            stroke="#0F172A"
            strokeWidth="2.5"
          />
          <text
            x="365"
            y="110"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            LED
          </text>

          {/* Current flow label on bottom wire */}
          <rect
            x="145"
            y="154"
            width="130"
            height="32"
            rx="6"
            fill="#FFFFFF"
            stroke="#CBD5E1"
          />
          <text
            x="210"
            y="175"
            textAnchor="middle"
            fill={isOverload ? '#DC2626' : '#0F172A'}
            fontSize="13"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            I = {currentMa} mA
          </text>
        </svg>

        <div className="mt-3 flex items-center justify-between text-xs pt-3 border-t border-slate-200">
          <span className="font-mono text-slate-600 tabular-nums">
            Formula: I = {voltage}V ÷ {resistance}Ω = {currentAmps.toFixed(4)} A
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              isOverload
                ? 'text-red-700'
                : isDim
                  ? 'text-slate-600'
                  : 'text-emerald-700'
            }`}
          >
            {isOverload ? (
              <>
                <AlertTriangle className="w-4 h-4" />
                OVERLOAD (&gt;30 mA)
              </>
            ) : isDim ? (
              <>
                <Lightbulb className="w-4 h-4" />
                DIM (&lt;5 mA)
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                SAFE BRIGHT GLOW
              </>
            )}
          </span>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-5 space-y-5">
        <div>
          <div className="flex items-center justify-between text-sm font-medium text-slate-800 mb-2">
            <label htmlFor="ohm-voltage">Battery Voltage (V)</label>
            <span className="font-mono font-semibold text-sky-700 tabular-nums">
              {voltage} V
            </span>
          </div>
          <input
            id="ohm-voltage"
            type="range"
            min={1}
            max={12}
            step={0.5}
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono text-slate-400 tabular-nums mt-1">
            <span>1V</span>
            <span>5V (USB)</span>
            <span>9V</span>
            <span>12V</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-sm font-medium text-slate-800 mb-2">
            <label htmlFor="ohm-resistance">Resistor Value (Ω)</label>
            <span className="font-mono font-semibold text-amber-700 tabular-nums">
              {resistance} Ω
            </span>
          </div>
          <input
            id="ohm-resistance"
            type="range"
            min={100}
            max={1000}
            step={50}
            value={resistance}
            onChange={(e) => setResistance(Number(e.target.value))}
            className="w-full accent-amber-600 cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono text-slate-400 tabular-nums mt-1">
            <span>100 Ω</span>
            <span>330 Ω</span>
            <span>680 Ω</span>
            <span>1000 Ω</span>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          {isOverload
            ? 'Too much current! Increase the resistor (Ω) or lower the battery voltage so the LED stays under 30 mA.'
            : isDim
              ? 'Very little current is flowing. Lower the resistance or raise the voltage to brighten the LED.'
              : 'Ideal safe operating range (5 mA to 30 mA). The resistor protects the LED smoothly.'}
        </p>
      </div>
    </div>
  );
};

// ================= 9. LED POLARITY & BREADBOARD LAB =================
const LedBreadboardLab: React.FC = () => {
  const [switchClosed, setSwitchClosed] = useState(true);
  const [ledForward, setLedForward] = useState(true);
  const [hasResistor, setHasResistor] = useState(true);

  const isLit = switchClosed && ledForward && hasResistor;
  const isBurned = switchClosed && ledForward && !hasResistor;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-6 p-6 bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center justify-center space-y-4">
        <div
          className={`w-24 h-24 rounded-full border-4 flex items-center justify-center transition-colors ${
            isBurned
              ? 'bg-red-100 border-red-500 text-red-700'
              : isLit
                ? 'bg-amber-300 border-amber-500 text-amber-950 shadow-lg shadow-amber-200'
                : 'bg-slate-200 border-slate-300 text-slate-500'
          }`}
        >
          <Zap className="w-10 h-10" />
        </div>

        <div className="text-center">
          <p className="text-sm font-semibold text-slate-900">
            {isBurned
              ? 'LED Burned Out (Missing Resistor!)'
              : isLit
                ? 'LED Glowing Safely!'
                : !switchClosed
                  ? 'Circuit Open (Switch is OFF)'
                  : 'LED Reversed (Current Blocked)'}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {isBurned
              ? 'Always include a resistor to limit current through an LED.'
              : isLit
                ? 'Long leg (+ Anode) faces Battery +, switch is closed, and 330Ω resistor protects the LED.'
                : !switchClosed
                  ? 'Close the switch to complete the electrical loop.'
                  : 'Flip the LED so its longer positive (+) leg faces the battery positive side.'}
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-3">
        <button
          type="button"
          onClick={() => setSwitchClosed((s) => !s)}
          className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-900"
        >
          <span>1. Power Switch</span>
          <span className="font-mono text-xs font-semibold text-sky-700">
            {switchClosed ? 'CLOSED (ON)' : 'OPEN (OFF)'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setLedForward((f) => !f)}
          className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-900"
        >
          <span>2. LED Polarity Direction</span>
          <span className="font-mono text-xs font-semibold text-sky-700">
            {ledForward ? 'Forward (+ to -)' : 'Reversed (- to +)'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setHasResistor((r) => !r)}
          className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-900"
        >
          <span>3. 330Ω Safety Resistor</span>
          <span className="font-mono text-xs font-semibold text-sky-700">
            {hasResistor ? 'Installed' : 'Removed'}
          </span>
        </button>
      </div>
    </div>
  );
};

// ================= 10. SERIES VS. PARALLEL CIRCUITS LAB =================
const SeriesParallelLab: React.FC = () => {
  const [mode, setMode] = useState<'series' | 'parallel'>('series');
  const [bulb1In, setBulb1In] = useState(true);
  const [bulb2In, setBulb2In] = useState(true);

  const bulb1Lit = mode === 'series' ? bulb1In && bulb2In : bulb1In;
  const bulb2Lit = mode === 'series' ? bulb1In && bulb2In : bulb2In;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('series')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'series'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Series Circuit (1 Path)
          </button>
          <button
            type="button"
            onClick={() => setMode('parallel')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'parallel'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Parallel Circuit (2 Branches)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBulb1In((b) => !b)}
            className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md whitespace-nowrap"
          >
            {bulb1In ? 'Remove Bulb 1' : 'Install Bulb 1'}
          </button>
          <button
            type="button"
            onClick={() => setBulb2In((b) => !b)}
            className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md whitespace-nowrap"
          >
            {bulb2In ? 'Remove Bulb 2' : 'Install Bulb 2'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { num: 1, installed: bulb1In, lit: bulb1Lit },
          { num: 2, installed: bulb2In, lit: bulb2Lit },
        ].map((bulb) => (
          <div
            key={bulb.num}
            className={`p-5 rounded-xl border flex items-center justify-between ${
              bulb.lit
                ? mode === 'parallel'
                  ? 'bg-amber-50 border-amber-300'
                  : 'bg-amber-50/50 border-amber-200'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Bulb {bulb.num}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                {!bulb.installed
                  ? 'Unscrewed (Removed)'
                  : bulb.lit
                    ? mode === 'parallel'
                      ? 'ON · Full 9V Brightness'
                      : 'ON · Shared 4.5V (Dimmer)'
                    : 'OFF · Loop Broken by Other Bulb'}
              </p>
            </div>
            <Lightbulb
              className={`w-8 h-8 ${
                bulb.lit
                  ? mode === 'parallel'
                    ? 'text-amber-500'
                    : 'text-amber-400'
                  : 'text-slate-300'
              }`}
            />
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-600">
        {mode === 'series'
          ? 'Notice: In Series, removing either bulb breaks the single path and turns BOTH bulbs off!'
          : 'Notice: In Parallel, each bulb has its own branch—so removing Bulb 1 leaves Bulb 2 glowing at full 9V brightness!'}
      </p>
    </div>
  );
};
