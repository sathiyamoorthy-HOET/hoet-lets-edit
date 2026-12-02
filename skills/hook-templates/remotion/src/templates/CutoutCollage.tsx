import React from 'react';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {AbsoluteFill, Img, interpolate, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {useLayout, usePop} from '../shared';

export const cutoutSchema = z.object({
	stripText: z.string().describe('Scene 1: line on the torn red paper strip'),
	headlineTop: z.string(),
	headlineBig: z.string().describe('Huge word that sits BEHIND the person'),
	footer: z.string(),
	person: z.string().describe('Cut-out PNG (transparent bg) in public/. Empty = placeholder silhouette'),
	cards: z.array(z.string()).max(3).describe('Up to 3 photos in public/ for floating cards. Empty = grey placeholders'),
	paper: zColor(),
	ink: zColor(),
	accent: zColor(),
	font: z.string(),
});

export const cutoutDefaults: z.infer<typeof cutoutSchema> = {
	stripText: 'Learn with House of EduTech',
	headlineTop: 'Make it',
	headlineBig: 'Simple',
	footer: 'Concepts explained in 60 seconds.',
	person: '',
	cards: ['', '', ''],
	paper: '#EEEAE2',
	ink: '#111111',
	accent: '#D7261E',
	font: 'Inter, "Helvetica Neue", Arial, sans-serif',
};

type P = z.infer<typeof cutoutSchema>;

// Scene 1 (0–1.5s): torn paper strip on grid paper. Scene 2: cut-out person collage.
export const CutoutCollage: React.FC<P> = (p) => (
	<AbsoluteFill style={{background: p.paper, fontFamily: p.font, color: p.ink, overflow: 'hidden'}}>
		<PaperTexture />
		<Sequence durationInFrames={45}>
			<StripScene p={p} />
		</Sequence>
		<Sequence from={45}>
			<CollageScene p={p} />
		</Sequence>
	</AbsoluteFill>
);

// Grid paper + grain, all procedural (no texture files needed).
const PaperTexture: React.FC = () => (
	<AbsoluteFill>
		<AbsoluteFill
			style={{
				backgroundImage:
					'linear-gradient(rgba(0,0,0,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.06) 1px, transparent 1px)',
				backgroundSize: '36px 36px',
			}}
		/>
		<svg width="100%" height="100%" style={{position: 'absolute', mixBlendMode: 'multiply', opacity: 0.35}}>
			<filter id="grain">
				<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
				<feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .5 0" />
			</filter>
			<rect width="100%" height="100%" filter="url(#grain)" />
		</svg>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.5), transparent 60%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.25))'}} />
	</AbsoluteFill>
);

// Jagged polygon = torn paper edge. Deterministic so every render matches.
const tornClip = (seed: string, teeth = 40, depth = 6) => {
	const top = [...Array(teeth + 1)].map((_, i) => `${(i / teeth) * 100}% ${random(seed + 't' + i) * depth}%`);
	const bot = [...Array(teeth + 1)].map((_, i) => `${100 - (i / teeth) * 100}% ${100 - random(seed + 'b' + i) * depth}%`);
	return `polygon(${[...top, ...bot].join(',')})`;
};

const StripScene: React.FC<{p: P}> = ({p}) => {
	const {unit} = useLayout();
	const s = usePop(4, 13);
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
			<div
				style={{
					background: p.accent,
					color: '#fff',
					fontWeight: 700,
					fontSize: unit * 6,
					maxWidth: '82%',
					textAlign: 'center',
					padding: `${unit * 4}px ${unit * 6}px`,
					clipPath: tornClip('strip', 50, 12),
					transform: `rotate(${-3 + (1 - s) * -12}deg) scale(${0.6 + s * 0.4})`,
					opacity: s,
					boxShadow: '0 10px 30px rgba(0,0,0,.3)',
				}}
			>
				{p.stripText}
			</div>
		</AbsoluteFill>
	);
};

const sticker = (w: number) =>
	`drop-shadow(${w}px 0 0 #fff) drop-shadow(-${w}px 0 0 #fff) drop-shadow(0 ${w}px 0 #fff) drop-shadow(0 -${w}px 0 #fff) drop-shadow(0 ${w * 4}px ${w * 6}px rgba(0,0,0,.35))`;

const CollageScene: React.FC<{p: P}> = ({p}) => {
	const {unit, portrait, height} = useLayout();
	const frame = useCurrentFrame();
	const top = usePop(0);
	const big = usePop(6, 11);
	const person = usePop(14, 13);
	const foot = usePop(40);
	const bigSize = unit * (portrait ? 26 : 20);
	return (
		<AbsoluteFill>
			{/* Layer 1: headline BEHIND the person */}
			<div style={{position: 'absolute', top: height * (portrait ? 0.1 : 0.06), width: '100%', textAlign: 'center'}}>
				<div style={{fontSize: unit * 9, fontWeight: 600, opacity: top, transform: `translateY(${(1 - top) * -30}px)`}}>{p.headlineTop}</div>
				<div
					style={{
						fontSize: bigSize,
						fontWeight: 900,
						lineHeight: 0.9,
						letterSpacing: -unit * 0.6,
						color: p.accent,
						transform: `scale(${0.7 + big * 0.3})`,
						opacity: big,
					}}
				>
					{p.headlineBig}
				</div>
			</div>

			{/* Layer 2: floating cards */}
			{p.cards.map((src, i) => (
				<Card key={i} i={i} src={src} />
			))}

			{/* Layer 3: the cut-out person, overlapping the headline */}
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center'}}>
				<div
					style={{
						height: portrait ? '68%' : '78%',
						filter: sticker(unit * 0.5),
						transform: `translateY(${(1 - person) * 40}%) translateY(${Math.sin(frame / 20) * unit * 0.6}px)`,
					}}
				>
					{p.person ? <Img src={staticFile(p.person)} style={{height: '100%'}} /> : <Silhouette color={p.ink} />}
				</div>
			</AbsoluteFill>

			{/* Layer 4: footer on a torn strip, in front of everything */}
			<div
				style={{
					position: 'absolute',
					bottom: height * 0.07,
					left: '50%',
					transform: `translateX(-50%) rotate(-2deg) translateY(${(1 - foot) * 200}%)`,
					background: p.ink,
					color: p.paper,
					fontSize: unit * 4.2,
					fontWeight: 700,
					padding: `${unit * 2.5}px ${unit * 5}px`,
					clipPath: tornClip('foot', 40, 10),
					whiteSpace: 'nowrap',
				}}
			>
				{p.footer}
			</div>
		</AbsoluteFill>
	);
};

const CARD_POS = [
	{x: -0.32, y: 0.42, r: -9},
	{x: 0.3, y: 0.5, r: 7},
	{x: -0.28, y: 0.66, r: 4},
];

const Card: React.FC<{i: number; src: string}> = ({i, src}) => {
	const {unit, width, height} = useLayout();
	const frame = useCurrentFrame();
	const s = usePop(22 + i * 6, 12);
	const c = CARD_POS[i];
	const float = Math.sin((frame + i * 25) / 18) * unit * 1.2;
	return (
		<div
			style={{
				position: 'absolute',
				left: width / 2 + c.x * width - unit * 12,
				top: c.y * height + float,
				width: unit * 24,
				aspectRatio: '4 / 5',
				background: '#fff',
				padding: unit * 1.2,
				borderRadius: unit * 1.5,
				boxShadow: '0 20px 40px rgba(0,0,0,.25)',
				transform: `rotate(${c.r + (1 - s) * 20}deg) scale(${s})`,
			}}
		>
			{src ? (
				<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: unit}} />
			) : (
				<div style={{width: '100%', height: '100%', borderRadius: unit, background: 'linear-gradient(160deg,#9bb39a,#4d6b52)'}} />
			)}
		</div>
	);
};

// Placeholder until a real cut-out PNG is dropped in public/.
const Silhouette: React.FC<{color: string}> = ({color}) => (
	<svg viewBox="0 0 200 300" style={{height: '100%'}}>
		<circle cx="100" cy="70" r="42" fill={color} />
		<path d="M20 300 C20 170 60 125 100 125 C140 125 180 170 180 300 Z" fill={color} />
	</svg>
);
