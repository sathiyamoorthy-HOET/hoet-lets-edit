import React from 'react';
import {z} from 'zod';
import {interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand, brandDefaults, Stage, useLayout, usePop} from '../shared';

export const textHookSchema = z.object({
	lines: z.array(z.string()).min(1).max(5),
	...brand,
});

export const textHookDefaults: z.infer<typeof textHookSchema> = {
	lines: ['90% students', 'make this', 'ONE mistake'],
	...brandDefaults,
};

// One statement at a time, slamming in from the side; the last line is accent-coloured.
export const TextHook: React.FC<z.infer<typeof textHookSchema>> = (p) => {
	const {durationInFrames} = useVideoConfig();
	const per = Math.floor(durationInFrames / p.lines.length);
	return (
		<Stage b={p}>
			{p.lines.map((l, i) => (
				<Sequence key={i} from={i * per} durationInFrames={per} layout="none">
					<Line text={l} dir={i % 2 ? 1 : -1} color={i === p.lines.length - 1 ? p.accent : p.fg} />
				</Sequence>
			))}
		</Stage>
	);
};

const Line: React.FC<{text: string; dir: number; color: string}> = ({text, dir, color}) => {
	const {unit, portrait} = useLayout();
	const frame = useCurrentFrame();
	const s = usePop(0, 11);
	const drift = interpolate(frame, [0, 60], [0, unit * 2]);
	return (
		<div
			style={{
				position: 'absolute',
				width: '88%',
				textAlign: 'center',
				fontSize: unit * (portrait ? 14 : 12),
				fontWeight: 900,
				textTransform: 'uppercase',
				lineHeight: 1,
				color,
				transform: `translateX(${(1 - s) * dir * unit * 60 + drift * dir}px) skewX(${(1 - s) * dir * -12}deg)`,
			}}
		>
			{text}
		</div>
	);
};
