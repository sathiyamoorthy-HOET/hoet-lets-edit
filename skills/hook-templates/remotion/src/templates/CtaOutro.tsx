import React from 'react';
import {z} from 'zod';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {brand, brandDefaults, Stage, useLayout, usePop} from '../shared';

export const ctaSchema = z.object({
	brandName: z.string(),
	logoFile: z.string().describe('Optional: file name inside public/, e.g. logo.png. Empty = show brand name only'),
	message: z.string(),
	button: z.string(),
	...brand,
});

export const ctaDefaults: z.infer<typeof ctaSchema> = {
	brandName: 'House of EduTech',
	logoFile: '',
	message: 'Learn it once. Remember it forever.',
	button: 'Enroll now →',
	...brandDefaults,
};

// Logo/name rises, message fades, button pops then pulses.
export const CtaOutro: React.FC<z.infer<typeof ctaSchema>> = (p) => {
	const {unit} = useLayout();
	const frame = useCurrentFrame();
	const logo = usePop(0);
	const msg = usePop(12);
	const btn = usePop(24, 10);
	const pulse = 1 + Math.max(0, Math.sin((frame - 45) / 6)) * 0.04 * (frame > 45 ? 1 : 0);
	return (
		<Stage b={p}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: unit * 5, width: '84%', textAlign: 'center'}}>
				<div style={{opacity: logo, transform: `translateY(${(1 - logo) * unit * 8}px)`}}>
					{p.logoFile ? (
						<Img src={staticFile(p.logoFile)} style={{height: unit * 18}} />
					) : (
						<div style={{fontSize: unit * 8, fontWeight: 900}}>{p.brandName}</div>
					)}
				</div>
				<div style={{fontSize: unit * 5, opacity: msg * 0.85}}>{p.message}</div>
				<div
					style={{
						background: p.accent,
						color: p.bg,
						fontSize: unit * 5,
						fontWeight: 800,
						padding: `${unit * 2.5}px ${unit * 7}px`,
						borderRadius: unit * 10,
						transform: `scale(${btn * pulse})`,
					}}
				>
					{p.button}
				</div>
			</div>
		</Stage>
	);
};
