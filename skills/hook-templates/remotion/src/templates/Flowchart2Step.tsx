import React from 'react';
import {z} from 'zod';
import {brand, brandDefaults, Stage, useLayout, usePop} from '../shared';

export const flowchartSchema = z.object({
	title: z.string(),
	from: z.string(),
	to: z.string(),
	via: z.string().describe('Label on the arrow'),
	...brand,
});

export const flowchartDefaults: z.infer<typeof flowchartSchema> = {
	title: 'Photosynthesis in one step',
	from: 'Sunlight + CO₂',
	to: 'Glucose + O₂',
	via: 'chlorophyll',
	...brandDefaults,
};

// Box A pops, arrow draws, label fades, box B pops. Stacks vertically in portrait.
export const Flowchart2Step: React.FC<z.infer<typeof flowchartSchema>> = (p) => {
	const {unit, portrait} = useLayout();
	const t = usePop(0);
	const a = usePop(8);
	const arrow = usePop(22, 20);
	const b = usePop(40);
	const len = unit * (portrait ? 22 : 18);
	return (
		<Stage b={p}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: unit * 6}}>
				<div style={{fontSize: unit * 5.5, fontWeight: 800, opacity: t}}>{p.title}</div>
				<div style={{display: 'flex', flexDirection: portrait ? 'column' : 'row', alignItems: 'center', gap: unit * 3}}>
					<Box label={p.from} s={a} unit={unit} border={p.fg} />
					<div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<svg
							width={portrait ? unit * 8 : len}
							height={portrait ? len : unit * 8}
							viewBox={portrait ? `0 0 ${unit * 8} ${len}` : `0 0 ${len} ${unit * 8}`}
						>
							<path
								d={portrait ? `M${unit * 4} 0 V${len - unit * 2} m${-unit * 2} ${-unit * 2} l${unit * 2} ${unit * 2} l${unit * 2} ${-unit * 2}` : `M0 ${unit * 4} H${len - unit * 2} m${-unit * 2} ${-unit * 2} l${unit * 2} ${unit * 2} l${-unit * 2} ${unit * 2}`}
								stroke={p.accent}
								strokeWidth={unit * 0.9}
								strokeLinecap="round"
								strokeLinejoin="round"
								fill="none"
								pathLength={1}
								strokeDasharray={1}
								strokeDashoffset={1 - arrow}
							/>
						</svg>
						<div
							style={{
								position: 'absolute',
								[portrait ? 'left' : 'top']: portrait ? unit * 10 : -unit * 5,
								fontSize: unit * 3.5,
								fontStyle: 'italic',
								color: p.accent,
								opacity: arrow,
								whiteSpace: 'nowrap',
							}}
						>
							{p.via}
						</div>
					</div>
					<Box label={p.to} s={b} unit={unit} border={p.accent} />
				</div>
			</div>
		</Stage>
	);
};

const Box: React.FC<{label: string; s: number; unit: number; border: string}> = ({label, s, unit, border}) => (
	<div
		style={{
			padding: `${unit * 3}px ${unit * 5}px`,
			border: `${unit * 0.6}px solid ${border}`,
			borderRadius: unit * 2.5,
			fontSize: unit * 5,
			fontWeight: 700,
			transform: `scale(${s})`,
			opacity: s,
			minWidth: unit * 30,
			textAlign: 'center',
		}}
	>
		{label}
	</div>
);
