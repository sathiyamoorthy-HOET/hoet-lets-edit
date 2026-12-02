import React from 'react';
import {z} from 'zod';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {brand, brandDefaults, Stage, useLayout, usePop} from '../shared';

export const metricSchema = z.object({
	label: z.string(),
	value: z.number(),
	suffix: z.string(),
	bars: z.array(z.number().min(0)).min(2).max(8).describe('Relative bar heights; last bar is highlighted'),
	...brand,
});

export const metricDefaults: z.infer<typeof metricSchema> = {
	label: 'Average score after 30 days',
	value: 92,
	suffix: '%',
	bars: [38, 51, 60, 74, 92],
	...brandDefaults,
};

// Number counts up while bars grow left to right.
export const MetricChart: React.FC<z.infer<typeof metricSchema>> = (p) => {
	const {unit, portrait} = useLayout();
	const frame = useCurrentFrame();
	const head = usePop(0);
	const count = interpolate(frame, [10, 70], [0, p.value], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	const max = Math.max(...p.bars) || 1;
	const chartH = unit * (portrait ? 60 : 40);
	return (
		<Stage b={p}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: unit * 4}}>
				<div style={{fontSize: unit * 18, fontWeight: 900, color: p.accent, opacity: head, fontVariantNumeric: 'tabular-nums'}}>
					{Number.isInteger(p.value) ? Math.round(count) : count.toFixed(1)}
					{p.suffix}
				</div>
				<div style={{fontSize: unit * 4.5, opacity: head}}>{p.label}</div>
				<div style={{display: 'flex', alignItems: 'flex-end', gap: unit * 2.5, height: chartH, marginTop: unit * 2}}>
					{p.bars.map((v, i) => (
						<Bar key={i} i={i} h={(v / max) * chartH} unit={unit} color={i === p.bars.length - 1 ? p.accent : p.fg} />
					))}
				</div>
			</div>
		</Stage>
	);
};

const Bar: React.FC<{i: number; h: number; unit: number; color: string}> = ({i, h, unit, color}) => {
	const s = usePop(12 + i * 6, 16);
	return (
		<div
			style={{
				width: unit * 9,
				height: h * s,
				background: color,
				opacity: color === '#FFFFFF' || color.toLowerCase() === '#ffffff' ? 0.35 : 1,
				borderRadius: `${unit * 1.5}px ${unit * 1.5}px 0 0`,
			}}
		/>
	);
};
