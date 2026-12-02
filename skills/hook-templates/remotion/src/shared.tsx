import React from 'react';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Brand fields every template shares — edit them live in Remotion Studio's props panel.
export const brand = {
	bg: zColor(),
	fg: zColor(),
	accent: zColor(),
	font: z.string(),
};

export const brandDefaults = {
	bg: '#0B0B12',
	fg: '#FFFFFF',
	accent: '#FFB800',
	font: 'Inter, "Helvetica Neue", Arial, sans-serif',
};

export type Brand = {bg: string; fg: string; accent: string; font: string};

// Portrait vs landscape: scale type off the short side so both read the same.
export const useLayout = () => {
	const {width, height} = useVideoConfig();
	const portrait = height > width;
	const unit = Math.min(width, height) / 100; // 1 unit = 1% of short side
	return {portrait, unit, width, height};
};

export const usePop = (delay = 0, damping = 14) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping}});
};

// Fades the whole template out over the last 8 frames.
export const Stage: React.FC<{b: Brand; children: React.ReactNode}> = ({b, children}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill
			style={{
				background: b.bg,
				color: b.fg,
				fontFamily: b.font,
				justifyContent: 'center',
				alignItems: 'center',
				opacity: out,
			}}
		>
			{children}
		</AbsoluteFill>
	);
};
