import React from 'react';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {useLayout, usePop} from '../shared';

export const searchBarSchema = z.object({
	number: z.string(),
	numberLabel: z.string(),
	cardLabel: z.string().describe('Short tag on the 3 fanned cards, e.g. PDF'),
	offer: z.string(),
	query: z.string().describe('Text typed into the search bar'),
	brandName: z.string(),
	logoFile: z.string().describe('Optional logo in public/. Empty = no icon'),
	accent: zColor(),
	light: zColor(),
	font: z.string(),
});

export const searchBarDefaults: z.infer<typeof searchBarSchema> = {
	number: '+50',
	numberLabel: 'Revision notes',
	cardLabel: 'PDF',
	offer: 'For free',
	query: 'Comment "NOTES"',
	brandName: 'House of EduTech.',
	logoFile: '',
	accent: '#8B4DF0',
	light: '#F6F0FC',
	font: 'Inter, "Helvetica Neue", Arial, sans-serif',
};

type P = z.infer<typeof searchBarSchema>;

// 0–2.7s sky offer → 2.7–5.3s search bar types + click → 5.3–8s logo end card.
export const SearchBarPromo: React.FC<P> = (p) => (
	<AbsoluteFill style={{background: p.light, fontFamily: p.font}}>
		<Sequence durationInFrames={80}>
			<SkyScene p={p} />
		</Sequence>
		<Sequence from={80} durationInFrames={80}>
			<SearchScene p={p} />
		</Sequence>
		<Sequence from={160}>
			<LogoScene p={p} />
		</Sequence>
	</AbsoluteFill>
);

// Procedural cloud: overlapping soft circles.
const Cloud: React.FC<{x: number; y: number; s: number; drift: number}> = ({x, y, s, drift}) => (
	<div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `translateX(${drift}px) scale(${s})`, filter: 'blur(2px)'}}>
		{[[0, 30, 90], [55, 0, 120], [120, 25, 95], [60, 45, 110]].map(([l, t, d], i) => (
			<div key={i} style={{position: 'absolute', left: l, top: t, width: d, height: d, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #fff, rgba(255,255,255,.85) 60%, rgba(255,255,255,0) 72%)'}} />
		))}
	</div>
);

const SkyScene: React.FC<{p: P}> = ({p}) => {
	const {unit} = useLayout();
	const frame = useCurrentFrame();
	const blob = usePop(0, 15);
	// The blob grows until it floods the frame with the accent colour.
	const flood = interpolate(frame, [12, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const num = usePop(18, 12);
	const swap = interpolate(frame, [42, 50], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cards = usePop(46, 11);
	const radius = interpolate(flood, [0, 1], [unit * 10 * blob, unit * 260]);
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					width: radius * 2,
					height: radius * 2,
					borderRadius: `${48 + Math.sin(frame / 4) * 4}% ${52 - Math.sin(frame / 5) * 4}% 50% 50%`,
					background: `radial-gradient(circle at 50% 30%, color-mix(in srgb, ${p.accent} 45%, white), ${p.accent})`,
				}}
			/>
			<AbsoluteFill
				style={{
					opacity: flood * 0.25,
					backgroundImage: 'linear-gradient(rgba(255,255,255,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.4) 1px, transparent 1px)',
					backgroundSize: `${unit * 6}px ${unit * 6}px`,
					maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 70%)',
				}}
			/>
			<div style={{opacity: flood}}>
				<Cloud x={-8} y={6} s={unit / 7} drift={frame * 0.6} />
				<Cloud x={62} y={80} s={unit / 8} drift={-frame * 0.5} />
			</div>
			{/* +50 Revision notes */}
			<div style={{position: 'absolute', display: 'flex', alignItems: 'center', gap: unit * 2, color: '#fff', opacity: swap, transform: `scale(${0.6 + num * 0.4})`}}>
				<div style={{fontSize: unit * 14, fontWeight: 900}}>{p.number}</div>
				<div style={{fontSize: unit * 5, fontWeight: 700, maxWidth: unit * 30, lineHeight: 1.05, opacity: num}}>{p.numberLabel}</div>
			</div>
			{/* fanned cards + offer */}
			<div style={{position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: cards}}>
				<div style={{position: 'relative', height: unit * 26, width: unit * 40}}>
					{[-14, 0, 14].map((r, i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: unit * 12 + (i - 1) * unit * 9 * cards,
								top: i === 1 ? 0 : unit * 3,
								width: unit * 16,
								height: unit * 20,
								background: '#fff',
								borderRadius: unit * 1.5,
								boxShadow: '0 10px 25px rgba(60,0,120,.3)',
								transform: `rotate(${r * cards}deg)`,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								color: p.accent,
								fontWeight: 900,
								fontStyle: 'italic',
								fontSize: unit * 5,
							}}
						>
							{p.cardLabel}
						</div>
					))}
				</div>
				<div style={{color: '#fff', fontSize: unit * 11, fontWeight: 900, marginTop: -unit * 6, textShadow: '0 6px 20px rgba(60,0,120,.4)', transform: `translateY(${(1 - cards) * 40}px)`}}>
					{p.offer}
				</div>
			</div>
		</AbsoluteFill>
	);
};

const SearchScene: React.FC<{p: P}> = ({p}) => {
	const {unit} = useLayout();
	const frame = useCurrentFrame();
	const open = usePop(0, 16);
	const typed = Math.floor(interpolate(frame, [12, 45], [0, p.query.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	const barW = unit * 80;
	// Cursor glides in to the send button, then clicks at frame 60.
	const cur = usePop(40, 18);
	const click = frame >= 60 && frame < 66 ? 0.85 : 1;
	const sent = frame >= 62;
	const caret = typed < p.query.length || Math.floor(frame / 8) % 2 === 0;
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
			<div
				style={{
					position: 'relative',
					width: interpolate(open, [0, 1], [unit * 12, barW]),
					height: unit * 12,
					borderRadius: unit * 6,
					background: '#fff',
					boxShadow: '0 12px 40px rgba(80,30,140,.15)',
					display: 'flex',
					alignItems: 'center',
					padding: `0 ${unit * 3}px`,
					gap: unit * 2,
					overflow: 'hidden',
					transform: `scale(${sent ? 1 + interpolate(frame, [62, 70], [0.04, 0], {extrapolateRight: 'clamp'}) : 1})`,
				}}
			>
				<svg width={unit * 5} height={unit * 5} viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.5" strokeLinecap="round">
					<circle cx="10.5" cy="10.5" r="6.5" />
					<path d="M15.5 15.5 L21 21" />
				</svg>
				<div style={{fontSize: unit * 4.5, color: '#333', whiteSpace: 'nowrap', flex: 1}}>
					{p.query.slice(0, typed)}
					<span style={{opacity: caret ? 1 : 0, color: p.accent}}>|</span>
				</div>
				<div
					style={{
						width: unit * 8,
						height: unit * 8,
						borderRadius: unit * 2,
						background: p.accent,
						color: '#fff',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: unit * 5,
						fontWeight: 900,
						opacity: interpolate(typed, [p.query.length - 2, p.query.length], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
						transform: `scale(${click})`,
					}}
				>
					↑
				</div>
			</div>
			{/* hand cursor */}
			<div
				style={{
					position: 'absolute',
					left: `calc(50% + ${barW / 2 - unit * 6}px)`,
					top: `calc(50% + ${unit * 2}px)`,
					fontSize: unit * 7,
					opacity: cur,
					transform: `translate(${(1 - cur) * unit * 25}px, ${(1 - cur) * unit * 20}px) scale(${click})`,
				}}
			>
				👆
			</div>
		</AbsoluteFill>
	);
};

const LogoScene: React.FC<{p: P}> = ({p}) => {
	const {unit} = useLayout();
	const dot = usePop(0, 14);
	const word = usePop(8, 13);
	const icon = usePop(22, 9);
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', color: p.accent}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: unit * 3}}>
				{p.logoFile && (
					<Img src={staticFile(p.logoFile)} style={{height: unit * 16, opacity: icon, transform: `translateY(${(1 - icon) * -unit * 15}px)`}} />
				)}
				<div style={{position: 'relative', fontSize: unit * 10, fontWeight: 800, letterSpacing: -unit * 0.3}}>
					<span style={{opacity: word, display: 'inline-block', transform: `scale(${0.5 + word * 0.5})`, filter: `blur(${(1 - word) * 8}px)`}}>{p.brandName}</span>
					<div
						style={{
							position: 'absolute',
							left: '50%',
							top: '50%',
							width: unit * 3,
							height: unit * 3,
							borderRadius: '50%',
							background: p.accent,
							transform: `translate(-50%,-50%) scale(${dot * (1 - word)})`,
						}}
					/>
				</div>
			</div>
		</AbsoluteFill>
	);
};
