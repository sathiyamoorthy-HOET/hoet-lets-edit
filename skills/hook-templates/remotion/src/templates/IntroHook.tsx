import React from 'react';
import {z} from 'zod';
import {interpolate} from 'remotion';
import {brand, brandDefaults, Stage, useLayout, usePop} from '../shared';

export const introHookSchema = z.object({
	kicker: z.string(),
	headline: z.string(),
	highlight: z.string().describe('Word in the headline to mark with the accent colour'),
	...brand,
});

export const introHookDefaults: z.infer<typeof introHookSchema> = {
	kicker: 'CLASS 10 • PHYSICS',
	headline: 'Why does the sky look blue?',
	highlight: 'blue?',
	...brandDefaults,
};

// Kicker drops in, headline words pop one by one, highlight word gets an underline sweep.
export const IntroHook: React.FC<z.infer<typeof introHookSchema>> = (p) => {
	const {unit, portrait} = useLayout();
	const words = p.headline.split(' ');
	const kick = usePop(0);
	const lastWord = usePop(10 + words.length * 4);
	return (
		<Stage b={p}>
			<div style={{width: portrait ? '84%' : '70%', textAlign: portrait ? 'left' : 'center'}}>
				<div
					style={{
						fontSize: unit * 4,
						letterSpacing: unit * 0.5,
						fontWeight: 700,
						color: p.accent,
						opacity: kick,
						transform: `translateY(${(1 - kick) * -unit * 4}px)`,
						marginBottom: unit * 3,
					}}
				>
					{p.kicker}
				</div>
				<div style={{fontSize: unit * (portrait ? 12 : 10), fontWeight: 900, lineHeight: 1.05}}>
					{words.map((w, i) => (
						<Word key={i} w={w} i={i} unit={unit} accent={w === p.highlight ? p.accent : null} sweep={lastWord} />
					))}
				</div>
			</div>
		</Stage>
	);
};

const Word: React.FC<{w: string; i: number; unit: number; accent: string | null; sweep: number}> = ({w, i, unit, accent, sweep}) => {
	const s = usePop(10 + i * 4, 12);
	return (
		<span
			style={{
				display: 'inline-block',
				marginRight: unit * 2.5,
				position: 'relative',
				opacity: s,
				transform: `translateY(${(1 - s) * unit * 6}px) scale(${interpolate(s, [0, 1], [0.8, 1])})`,
				color: accent ?? undefined,
			}}
		>
			{w}
			{accent && (
				<span
					style={{
						position: 'absolute',
						left: 0,
						bottom: -unit * 0.8,
						height: unit * 1.2,
						width: `${sweep * 100}%`,
						background: accent,
						borderRadius: unit,
					}}
				/>
			)}
		</span>
	);
};
