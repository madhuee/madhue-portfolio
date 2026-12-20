import React, { useEffect, useRef, useState } from 'react';

interface DraggableSvgGroupProps {
  children: React.ReactNode;
  onClickAction?: () => void;
}

const DraggableSvgGroup: React.FC<DraggableSvgGroupProps> = ({ children, onClickAction }) => {
  const gRef = useRef<SVGGElement>(null);
  const posRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, moved: false, sx: 0, sy: 0, bx: 0, by: 0 });
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (e: React.PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    dragRef.current = {
      active: true,
      moved: false,
      sx: e.clientX,
      sy: e.clientY,
      bx: posRef.current.x,
      by: posRef.current.y,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragRef.current.active || !gRef.current) return;
    e.stopPropagation();
    const dx = e.clientX - dragRef.current.sx;
    const dy = e.clientY - dragRef.current.sy;
    if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
    const svg = gRef.current.ownerSVGElement;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    posRef.current.x = dragRef.current.bx + dx * (600 / Math.max(1, rect.width));
    posRef.current.y = dragRef.current.by + dy * (560 / Math.max(1, rect.height));
    gRef.current.setAttribute(
      'transform',
      `translate(${posRef.current.x.toFixed(1)}, ${posRef.current.y.toFixed(1)})`
    );
  };

  const endDrag = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragRef.current.active) return;
    e.stopPropagation();
    dragRef.current.active = false;
    setDragging(false);
    if (!dragRef.current.moved && onClickAction) {
      onClickAction();
    }
  };

  return (
    <g
      ref={gRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={`pointer-events-auto touch-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      {children}
    </g>
  );
};

interface RigDoodlesProps {
  activeStop: number;
  onOpenBrand: (brandId: string) => void;
}

const HELLOS = ['hey!', 'yo!', 'scroll ↓'];
const CITIES = ['pune, in', 'kothrud!', 'india'];
const HIS = ['say hi!', 'let’s talk!'];
const TAP_CALLS = ['tap tap!', 'psst!', 'hey u!'];
const TOOL_BADGES = ['Ps', 'Ai', 'Ae', 'Fg'];

export const RigDoodles: React.FC<RigDoodlesProps> = React.memo(({ activeStop }) => {
  const [helloIdx, setHelloIdx] = useState(0);
  const [cityIdx, setCityIdx] = useState(0);
  const [hiIdx, setHiIdx] = useState(0);
  const [tapCallIdx, setTapCallIdx] = useState(0);
  const [toolIdx, setToolIdx] = useState(0);

  return (
    <div className="absolute -top-[6%] left-[2%] right-[2%] bottom-[2%] z-30 pointer-events-none overflow-visible scale-[0.9] sm:scale-100 origin-center">
      {/* DOODLE 0: INTRO */}
      <svg
        className={`absolute inset-0 w-full h-full pointer-events-none transition-[opacity,transform] duration-300 ease-out ${
          activeStop === 0 ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible pause-subtree-anims'
        }`}
        viewBox="0 0 600 560"
        fill="none"
      >
        <DraggableSvgGroup onClickAction={() => setHelloIdx((i) => (i + 1) % HELLOS.length)}>
          <path
            className="doodle-float-a"
            d="M238 56 C268 44, 336 42, 366 54 C338 66, 266 66, 238 56 Z"
            fill="#FACC15"
            opacity="0.65"
          />
          <path
            className="doodle-float-a"
            d="M276 42 L285 18 L301 33 L316 16 L323 42"
            stroke="#111111"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className="doodle-float-a"
            d="M262 32 L252 22 M338 30 L349 20"
            stroke="#111111"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </DraggableSvgGroup>

        <DraggableSvgGroup onClickAction={() => setHelloIdx((i) => (i + 1) % HELLOS.length)}>
          <g className="doodle-float-b">
            <path
              d="M98 134 C98 110, 174 108, 180 132 C184 154, 154 166, 130 164 L116 180 L120 162 C104 158, 98 148, 98 134 Z"
              fill="#ffffff"
              stroke="#111111"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M106 136 C116 122, 162 120, 172 134"
              stroke="#FACC15"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.55"
            />
            <text
              x="139"
              y="144"
              textAnchor="middle"
              className="font-hand font-bold fill-[#111111] select-none"
              fontSize="24"
            >
              {HELLOS[helloIdx]}
            </text>
          </g>
        </DraggableSvgGroup>

        <DraggableSvgGroup onClickAction={() => setCityIdx((i) => (i + 1) % CITIES.length)}>
          <g className="doodle-float-a">
            <path
              d="M74 316 C98 306, 122 310, 142 298"
              stroke="#111111"
              strokeWidth="2.3"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
            <circle cx="72" cy="290" r="7" fill="#FACC15" stroke="#111111" strokeWidth="2.2" />
            <text
              x="86"
              y="295"
              className="font-hand font-bold fill-[#111111] select-none"
              fontSize="20"
            >
              {CITIES[cityIdx]}
            </text>
          </g>
        </DraggableSvgGroup>

        <path
          d="M236 336 C268 346, 302 340, 322 328"
          stroke="#FACC15"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.72"
        />
      </svg>

      {/* DOODLE 1: WORK (Hand-drawn creative & design tool doodles — pen tool, Adobe-style icon, sketchbook, cursor) */}
      <svg
        className={`absolute inset-0 w-full h-full pointer-events-none transition-[opacity,transform] duration-300 ease-out ${
          activeStop === 1 ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible pause-subtree-anims'
        }`}
        viewBox="0 0 600 560"
        fill="none"
      >
        {/* 1. Hand-drawn Vector Pen Tool Nib + Bézier Curve (upper left) */}
        <DraggableSvgGroup>
          <g className="doodle-float-b" transform="translate(88 164) rotate(-14 42 42)">
            {/* Dashed Bezier handle + anchor nodes */}
            <path
              d="M6 54 C18 20, 54 14, 78 24"
              stroke="#111111"
              strokeWidth="1.9"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
            <circle cx="6" cy="54" r="3.8" fill="#FACC15" stroke="#111111" strokeWidth="1.8" />
            <circle cx="78" cy="24" r="3.8" fill="#ffffff" stroke="#111111" strokeWidth="1.8" />
            {/* Pen Nib */}
            <path
              d="M42 18 L57 46 L49 58 L35 58 L27 46 Z"
              fill="#ffffff"
              stroke="#111111"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M42 18 L42 39"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="42" cy="41" r="3.2" fill="#FACC15" stroke="#111111" strokeWidth="1.8" />
            <rect
              x="33"
              y="58"
              width="18"
              height="8"
              rx="2.5"
              fill="#FACC15"
              stroke="#111111"
              strokeWidth="2.2"
            />
          </g>
        </DraggableSvgGroup>

        {/* 2. Hand-drawn Adobe-Style Creative App Tile (clicks to cycle Ps / Ai / Ae / Fg) */}
        <DraggableSvgGroup onClickAction={() => setToolIdx((i) => (i + 1) % TOOL_BADGES.length)}>
          <g className="doodle-float-a" transform="translate(86 300) rotate(8 28 28)">
            {/* Subtle yellow doodle shadow offset */}
            <rect
              x="7"
              y="7"
              width="48"
              height="48"
              rx="11"
              fill="#FACC15"
              opacity="0.72"
            />
            <rect
              x="3"
              y="3"
              width="48"
              height="48"
              rx="11"
              fill="#ffffff"
              stroke="#111111"
              strokeWidth="2.5"
            />
            <text
              x="27"
              y="34"
              textAnchor="middle"
              fontWeight="800"
              fontSize="20"
              letterSpacing="-0.03em"
              fill="#111111"
              className="select-none"
            >
              {TOOL_BADGES[toolIdx]}
            </text>
          </g>
        </DraggableSvgGroup>

        {/* 3. Hand-drawn Pointer Cursor + Click Sparkle (upper right near cap) */}
        <DraggableSvgGroup>
          <g className="doodle-float-b" transform="translate(426 116) rotate(8 24 24)">
            {/* Click sparkle lines */}
            <path
              d="M6 12 L1 7 M16 5 L15 -1 M4 22 L-2 23"
              stroke="#FFA800"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Classic chunky doodle cursor arrow */}
            <path
              d="M12 12 L17 44 L25 34 L34 44 L39 39 L30 29 L41 26 Z"
              fill="#ffffff"
              stroke="#111111"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </g>
        </DraggableSvgGroup>

        {/* 4. Little Hand-Drawn Sketchbook / Notebook Doodle (lower right-back margin) */}
        <DraggableSvgGroup>
          <g className="doodle-float-a" transform="translate(432 252) rotate(-9 28 26)">
            <rect
              x="8"
              y="6"
              width="42"
              height="48"
              rx="6"
              fill="#ffffff"
              stroke="#111111"
              strokeWidth="2.4"
            />
            {/* Spine & spiral rings */}
            <path
              d="M4 14 H12 M4 24 H12 M4 34 H12 M4 44 H12"
              stroke="#111111"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            {/* Yellow highlighter doodle & sketch lines on page */}
            <path
              d="M17 18 H42"
              stroke="#FACC15"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.75"
            />
            <path
              d="M18 28 H39 M18 36 H34 M18 44 H40"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </DraggableSvgGroup>
      </svg>

      {/* DOODLE 2 kept clear so 'What backs / the brief.' sits cleanly around the subject */}

      {/* DOODLE 3: CONTACT */}
      <svg
        className={`absolute inset-0 w-full h-full pointer-events-none transition-[opacity,transform] duration-300 ease-out ${
          activeStop === 3 ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible pause-subtree-anims'
        }`}
        viewBox="0 0 600 560"
        fill="none"
      >
        <DraggableSvgGroup onClickAction={() => setHiIdx((i) => (i + 1) % HIS.length)}>
          <g className="doodle-float-a">
            <path
              d="M112 162 C112 134, 204 132, 210 162 C214 188, 180 200, 152 198 L174 214 L140 194 C122 188, 112 176, 112 162 Z"
              fill="#FACC15"
              stroke="#111111"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <text
              x="161"
              y="174"
              textAnchor="middle"
              className="font-hand font-bold fill-[#111111] select-none"
              fontSize="22"
            >
              {HIS[hiIdx]}
            </text>
          </g>
        </DraggableSvgGroup>

        <DraggableSvgGroup onClickAction={() => setHiIdx((i) => (i + 1) % HIS.length)}>
          <g className="doodle-float-b">
            <path
              d="M150 226 C118 286, 174 358, 286 356 C348 355, 386 338, 424 316"
              stroke="#111111"
              strokeWidth="2.5"
              strokeDasharray="7 6"
              strokeLinecap="round"
            />
            <path
              d="M411 312 L426 314 L419 328"
              stroke="#111111"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="278"
              y="386"
              textAnchor="middle"
              className="font-hand font-bold fill-[#111111] select-none"
              fontSize="21"
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeLinejoin="round"
            >
              email&apos;s right there →
            </text>
          </g>
        </DraggableSvgGroup>

        <DraggableSvgGroup onClickAction={() => setHiIdx((i) => (i + 1) % HIS.length)}>
          <g className="doodle-float-a" transform="translate(-18 -64)">
            <path
              d="M334 138 L396 118 L368 164 L356 146 Z"
              fill="#ffffff"
              stroke="#111111"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M396 118 L356 146"
              stroke="#FACC15"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        </DraggableSvgGroup>

        {/* Animated Cartoon Doodle Hand Reaching In & Doing "Tap Tap" on Madhukar's Shoulder */}
        <DraggableSvgGroup onClickAction={() => setTapCallIdx((i) => (i + 1) % TAP_CALLS.length)}>
          <g transform="translate(8 52)" aria-label="Animated cartoon hand tapping shoulder">
            {/* Synced Shoulder Tap Impact Sparkles right on Madhukar's beige shoulder */}
            <g className="hand-tap-ripple">
              <path
                d="M402 214 L392 206 M397 227 L385 227 M402 239 L393 247"
                stroke="#FFA800"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M404 218 L397 212 M400 227 L391 227 M404 236 L397 241"
                stroke="#111111"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </g>

            {/* Playful Handwritten "tap tap!" Callout Above Hand */}
            <text
              x="448"
              y="194"
              textAnchor="middle"
              transform="rotate(-8 448 194)"
              className="font-hand font-bold fill-[#111111] select-none doodle-float-a"
              fontSize="22"
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinejoin="round"
            >
              {TAP_CALLS[tapCallIdx]}
            </text>

            {/* Classic Expressive Cartoon Gloved Hand + Sleeve Cuff Pivoting for Double Tap */}
            <g className="cartoon-tap-hand">
              {/* Soft Yellow Sleeve Cuff */}
              <path
                d="M466 218 L480 216 C484 216, 486 220, 486 227 C486 235, 483 239, 479 239 L465 238 Z"
                fill="#FACC15"
                stroke="#111111"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Chunky White Cartoon Gloved Hand with Extended Pointing Finger */}
              <path
                d="M467 220 C463 212, 453 207, 444 211 C439 213, 437 217, 435 220 L410 220 C404.5 220, 404.5 229.5, 410 229.5 L428 229.5 C425.5 232.5, 427 237.5, 432 238 C430.5 241.5, 433.5 245, 439 245 L455 244 C462 243.5, 467 239, 468 232 Z"
                fill="#ffffff"
                stroke="#111111"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {/* Cute Cartoon Glove Seam Lines & Curled Fingers */}
              <path
                d="M428 229.5 L441 229.5 M432 238 L443 237.5"
                stroke="#111111"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M449 221 C452 223, 455 223, 458 221 M448 227 C452 229, 456 229, 459 227 M449 233 C452 235, 456 235, 459 233"
                stroke="#111111"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          </g>
        </DraggableSvgGroup>
      </svg>
    </div>
  );
});

type BurstTier = 'inner' | 'mid' | 'outer' | 'note';

interface DraggableBagItemProps {
  x: string;
  y: string;
  rot: string;
  stagger: string;
  tier?: BurstTier;
  isHighlight?: boolean;
  hideOnMobile?: boolean;
  disabled: boolean;
  children: React.ReactNode;
}

const DraggableBagItem: React.FC<DraggableBagItemProps> = ({
  x,
  y,
  rot,
  stagger,
  tier = 'mid',
  isHighlight,
  hideOnMobile,
  disabled,
  children,
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, sx: 0, sy: 0, bx: 0, by: 0 });
  const [elevated, setElevated] = useState(false);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.stopPropagation();
    dragRef.current = {
      active: true,
      sx: e.clientX,
      sy: e.clientY,
      bx: offset.x,
      by: offset.y,
    };
    setElevated(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    setOffset({
      x: dragRef.current.bx + (e.clientX - dragRef.current.sx),
      y: dragRef.current.by + (e.clientY - dragRef.current.sy),
    });
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const tierClasses =
    tier === 'outer'
      ? 'text-[13.5px] sm:text-[17px] md:text-[22px] gap-1 sm:gap-2 leading-none text-[#6e737d] hover:text-[#222222]'
      : tier === 'mid'
      ? 'text-[13px] sm:text-[15px] md:text-[18px] gap-1 sm:gap-1.5 leading-none text-[#848992] hover:text-[#222222]'
      : tier === 'inner'
      ? 'text-[12px] sm:text-[13px] md:text-[15px] gap-1 leading-none text-[#9ca1aa] hover:text-[#222222]'
      : 'text-[13px] sm:text-[15px] md:text-[17px] gap-1.5 leading-none text-[#9ca1aa]';

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={
        {
          '--x': x,
          '--y': y,
          '--rot': rot,
          '--stagger': stagger,
          translate: `${offset.x}px ${offset.y}px`,
          zIndex: elevated ? 38 : undefined,
        } as React.CSSProperties
      }
      className={`bag-doodle pointer-events-auto cursor-grab active:cursor-grabbing select-none ${
        hideOnMobile ? 'hidden md:inline-flex' : 'inline-flex'
      } items-center whitespace-nowrap font-hand font-semibold tracking-[0.01em] transition-colors ${tierClasses} ${
        isHighlight ? 'doodle-highlight' : ''
      }`}
    >
      {children}
    </div>
  );
};

type ArrowVariant = 'loop' | 'swoosh' | 'zig' | 'double';

const HandDoodleArrow: React.FC<{
  /** Side of screen the item is on: left-side arrows point right (toward portrait), right-side arrows point left (toward portrait) */
  side: 'left' | 'right';
  variant: ArrowVariant;
  tier?: 'inner' | 'mid' | 'outer';
  delay?: string;
}> = ({ side, variant, tier = 'mid' }) => {
  const pointsLeft = side === 'right';
  const arrowSize =
    tier === 'outer'
      ? 'w-5 h-3 sm:w-8 sm:h-4 md:w-10 md:h-5 opacity-85'
      : tier === 'inner'
      ? 'w-4 h-2.5 md:w-5 md:h-3 opacity-65'
      : 'w-5 h-2.5 sm:w-6 sm:h-3 md:w-7 md:h-4 opacity-75';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 28"
      fill="none"
      className={`${arrowSize} shrink-0 overflow-visible`}
    >
      <g transform={pointsLeft ? 'translate(64 0) scale(-1 1)' : undefined}>
        {variant === 'loop' && (
          <>
            <path
              d="M4 17 C16 20, 26 7, 21 5 C16 3, 15 16, 29 15 C40 14, 48 13, 56 13"
              stroke="#FFA800"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.55"
              transform="translate(0 2)"
            />
            <path
              d="M4 17 C16 20, 26 7, 21 5 C16 3, 15 16, 29 15 C40 14, 48 13, 56 13"
              stroke="#2a2d34"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M48 8 L57 13 L49 19"
              stroke="#2a2d34"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {variant === 'swoosh' && (
          <>
            <path
              d="M4 18 C18 10, 36 9, 55 14"
              stroke="#FFA800"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M47 8 L57 14 L48 20"
              stroke="#FFA800"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9 20 C22 13, 39 12, 55 15"
              stroke="#2a2d34"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="5 4"
            />
            <path
              d="M49 10 L56 15 L49 20"
              stroke="#2a2d34"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {variant === 'zig' && (
          <>
            <path
              d="M5 14 L14 10 L22 18 L31 10 L40 17 L53 13"
              stroke="#2a2d34"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M47 8 L58 13 L48 19 Z"
              fill="#FACC15"
              stroke="#2a2d34"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </>
        )}

        {variant === 'double' && (
          <>
            <path
              d="M5 14 H48"
              stroke="#2a2d34"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M38 8 L47 14 L38 20"
              stroke="#FFA800"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M48 8 L57 14 L48 20"
              stroke="#2a2d34"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </g>
    </svg>
  );
};

interface BehindTheCurtainsProps {
  visible: boolean;
}

const PEN_COLORS = [
  { id: 'ink', label: 'Ink', hex: '#111111' },
  { id: 'purple', label: 'Purple', hex: '#4A0E78' },
  { id: 'yellow', label: 'Gold', hex: '#EAB308' },
];

export const BehindTheCurtainsLayer: React.FC<BehindTheCurtainsProps> = React.memo(({ visible }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sketchMode, setSketchMode] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [penColor, setPenColor] = useState('#111111');
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const canvasActive = sketchMode || hasStrokes;

  useEffect(() => {
    if (!visible && sketchMode) {
      setSketchMode(false);
    }
  }, [visible, sketchMode]);

  useEffect(() => {
    if (!canvasActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [canvasActive]);

  const clearCanvas = (e: React.MouseEvent) => {
    e.stopPropagation();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasStrokes(false);
    }
  };

  const onCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!sketchMode) return;
    e.stopPropagation();
    drawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    lastPtRef.current = { x: e.clientX, y: e.clientY };
    setHasStrokes(true);
  };

  const onCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penColor === '#EAB308' ? 4.5 : 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(e.clientX, e.clientY);
    ctx.stroke();
    lastPtRef.current = { x: e.clientX, y: e.clientY };
  };

  const onCanvasUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  return (
    <div
      aria-label="Behind the curtains — Tools and Craft"
      className={`fixed inset-0 z-[16] pointer-events-none overflow-hidden transition-[opacity,transform] duration-400 ease-out ${
        visible
          ? 'opacity-100 scale-100 visible full-banner-visible'
          : 'opacity-0 scale-[0.96] invisible pause-subtree-anims'
      }`}
    >
      {canvasActive && (
        <canvas
          ref={canvasRef}
          onPointerDown={onCanvasDown}
          onPointerMove={onCanvasMove}
          onPointerUp={onCanvasUp}
          onPointerCancel={onCanvasUp}
          onTouchStart={sketchMode ? (e) => e.stopPropagation() : undefined}
          onTouchEnd={sketchMode ? (e) => e.stopPropagation() : undefined}
          className={`fixed inset-0 w-full h-full z-[26] ${
            sketchMode ? 'pointer-events-auto cursor-crosshair touch-none' : 'pointer-events-none'
          }`}
        />
      )}

      {/* Stop 2 headline + rounded rotating star now render cap-locked behind the transparent portrait in OrbitStage */}

      {/* Interactive Sketch Pencil Controls */}
      <div
        className={`absolute top-3 left-3 sm:top-[clamp(24px,4vh,44px)] sm:left-[clamp(22px,4vw,56px)] z-[28] pointer-events-auto transition-all duration-500 delay-100 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2.5'
        }`}
      >
        <div className="inline-flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSketchMode((prev) => !prev);
            }}
            title="Click to sketch anywhere on screen"
            className="inline-flex items-center gap-1.5 sm:gap-2 font-hand text-[16px] sm:text-[20px] font-bold text-[#6e737d] hover:text-[#111111] relative py-1 px-2.5 rounded-full cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:-rotate-1"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className={`transition-transform duration-200 ${
                sketchMode ? '-rotate-[18deg] scale-110' : ''
              }`}
            >
              <path
                d="M4 20 L8.5 18.8 L19.2 8.1 C20 7.3 20 6 19.2 5.2 L18.8 4.8 C18 4 16.7 4 15.9 4.8 L5.2 15.5 Z"
                fill="#FACC15"
                stroke="#111111"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path d="M14.2 6.5 L17.5 9.8" stroke="#111111" strokeWidth="1.7" />
              <path d="M5.2 15.5 L8.5 18.8" stroke="#111111" strokeWidth="1.4" />
            </svg>
            <span className={sketchMode ? 'doodle-highlight text-[#111111]' : ''}>
              {sketchMode ? 'sketching… (click to stop)' : 'sketch on screen'}
            </span>
          </button>

          {sketchMode && (
            <div className="inline-flex items-center gap-1.5 bg-white/95 border border-black/10 rounded-full px-2.5 py-1">
              {PEN_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-no-hue-hover
                  onClick={(e) => {
                    e.stopPropagation();
                    setPenColor(c.hex);
                  }}
                  aria-label={`Sketch color ${c.label}`}
                  className={`w-4 h-4 rounded-full cursor-pointer transition-transform ${
                    penColor === c.hex ? 'scale-125 ring-2 ring-offset-1 ring-black/40' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}

          {hasStrokes && (
            <button
              type="button"
              onClick={clearCanvas}
              className="font-hand text-[18px] text-[#7a7f88] hover:text-[#111111] underline underline-offset-4 px-2.5 py-0.5 rounded-full cursor-pointer"
            >
              clear
            </button>
          )}
        </div>
      </div>

      {/* Clean Radial Burst of Subtle Grey Handwritten Words: Smaller Near Portrait -> Gradually Bigger Outward, Arrows Pointing Inward */}
      <div className="absolute inset-0 pointer-events-none">
        {/* LEFT SIDE: Softwares pointing INWARD (→) toward Madhukar */}
        {/* Inner tier (closest to portrait, smallest & lightest grey — hidden on narrow phones to prevent portrait overlap) */}
        <DraggableBagItem x="31%" y="56%" rot="-4deg" stagger="0.06s" tier="inner" hideOnMobile disabled={sketchMode}>
          <span>Teams</span>
          <HandDoodleArrow side="left" variant="double" tier="inner" delay="0.1s" />
        </DraggableBagItem>

        <DraggableBagItem x="32%" y="70%" rot="-10deg" stagger="0.09s" tier="inner" hideOnMobile disabled={sketchMode}>
          <span>Notion</span>
          <HandDoodleArrow side="left" variant="swoosh" tier="inner" delay="0.35s" />
        </DraggableBagItem>

        {/* Mid tier (hidden on narrow phones so the 8 outer items breathe cleanly) */}
        <DraggableBagItem x="23%" y="18%" rot="11deg" stagger="0.14s" tier="mid" hideOnMobile disabled={sketchMode}>
          <span>Gemini</span>
          <HandDoodleArrow side="left" variant="loop" tier="mid" delay="0.2s" />
        </DraggableBagItem>

        <DraggableBagItem x="21%" y="62%" rot="-6deg" stagger="0.16s" tier="mid" hideOnMobile disabled={sketchMode}>
          <span>InDesign</span>
          <HandDoodleArrow side="left" variant="zig" tier="mid" delay="0.45s" />
        </DraggableBagItem>

        <DraggableBagItem x="22%" y="77%" rot="-12deg" stagger="0.19s" tier="mid" hideOnMobile disabled={sketchMode}>
          <span>Slack</span>
          <HandDoodleArrow side="left" variant="double" tier="mid" delay="0.6s" />
        </DraggableBagItem>

        {/* Outer tier (visible across all devices) */}
        <DraggableBagItem x="14%" y="25%" rot="9deg" stagger="0.23s" tier="outer" disabled={sketchMode}>
          <span>Photoshop</span>
          <HandDoodleArrow side="left" variant="swoosh" tier="outer" delay="0.15s" />
        </DraggableBagItem>

        <DraggableBagItem x="12%" y="42%" rot="2deg" stagger="0.26s" tier="outer" disabled={sketchMode}>
          <span>Figma</span>
          <HandDoodleArrow side="left" variant="loop" tier="outer" delay="0.3s" />
        </DraggableBagItem>

        <DraggableBagItem x="14%" y="59%" rot="-5deg" stagger="0.29s" tier="outer" disabled={sketchMode}>
          <span>Illustrator</span>
          <HandDoodleArrow side="left" variant="zig" tier="outer" delay="0.5s" />
        </DraggableBagItem>

        <DraggableBagItem x="16%" y="75%" rot="-10deg" stagger="0.32s" tier="outer" disabled={sketchMode}>
          <span>PowerPoint</span>
          <HandDoodleArrow side="left" variant="swoosh" tier="outer" delay="0.25s" />
        </DraggableBagItem>

        {/* RIGHT SIDE: Craft & Direction pointing INWARD (←) toward Madhukar */}
        {/* Inner tier (closest to portrait, smallest & lightest grey) */}
        <DraggableBagItem x="69%" y="56%" rot="4deg" stagger="0.06s" tier="inner" hideOnMobile disabled={sketchMode}>
          <HandDoodleArrow side="right" variant="double" tier="inner" delay="0.15s" />
          <span>Art Direction</span>
        </DraggableBagItem>

        <DraggableBagItem x="68%" y="70%" rot="10deg" stagger="0.09s" tier="inner" hideOnMobile disabled={sketchMode}>
          <HandDoodleArrow side="right" variant="swoosh" tier="inner" delay="0.4s" />
          <span>Packaging</span>
        </DraggableBagItem>

        {/* Mid tier */}
        <DraggableBagItem x="76%" y="18%" rot="-11deg" stagger="0.14s" tier="mid" hideOnMobile disabled={sketchMode}>
          <HandDoodleArrow side="right" variant="swoosh" tier="mid" delay="0.2s" />
          <span>360° brand building</span>
        </DraggableBagItem>

        <DraggableBagItem x="78%" y="63%" rot="6deg" stagger="0.18s" tier="mid" hideOnMobile disabled={sketchMode}>
          <HandDoodleArrow side="right" variant="loop" tier="mid" delay="0.65s" />
          <span>Design Systems</span>
        </DraggableBagItem>

        {/* Outer tier (visible across all devices) */}
        <DraggableBagItem x="85%" y="25%" rot="-9deg" stagger="0.23s" tier="outer" disabled={sketchMode}>
          <HandDoodleArrow side="right" variant="loop" tier="outer" delay="0.25s" />
          <span>Pitch Decks</span>
        </DraggableBagItem>

        <DraggableBagItem x="84%" y="42%" rot="-2deg" stagger="0.26s" tier="outer" disabled={sketchMode}>
          <HandDoodleArrow side="right" variant="zig" tier="outer" delay="0.45s" />
          <span>Creative Strategy</span>
        </DraggableBagItem>

        <DraggableBagItem x="85%" y="59%" rot="5deg" stagger="0.29s" tier="outer" disabled={sketchMode}>
          <HandDoodleArrow side="right" variant="swoosh" tier="outer" delay="0.35s" />
          <span>Websites &amp; UX</span>
        </DraggableBagItem>

        <DraggableBagItem x="83%" y="75%" rot="10deg" stagger="0.32s" tier="outer" disabled={sketchMode}>
          <HandDoodleArrow side="right" variant="zig" tier="outer" delay="0.55s" />
          <span>Team Leadership</span>
        </DraggableBagItem>

        <DraggableBagItem x="50%" y="91%" rot="-1deg" stagger="0.36s" tier="note" disabled={sketchMode}>
          <span className="sm:hidden">drag words · or tap pencil ↑</span>
          <span className="hidden sm:inline">drag anything around · or grab the pencil ↑</span>
        </DraggableBagItem>
      </div>
    </div>
  );
});
