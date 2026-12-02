import React from 'react';
import {Composition, Folder} from 'remotion';
import {IntroHook, introHookDefaults, introHookSchema} from './templates/IntroHook';
import {TextHook, textHookDefaults, textHookSchema} from './templates/TextHook';
import {Flowchart2Step, flowchartDefaults, flowchartSchema} from './templates/Flowchart2Step';
import {MetricChart, metricDefaults, metricSchema} from './templates/MetricChart';
import {CtaOutro, ctaDefaults, ctaSchema} from './templates/CtaOutro';
import {CutoutCollage, cutoutDefaults, cutoutSchema} from './templates/CutoutCollage';
import {SearchBarPromo, searchBarDefaults, searchBarSchema} from './templates/SearchBarPromo';

// The "library": each template gets a Portrait and a Landscape composition.
// Category lives in the Studio folder name — add a template = add one line here.
const TEMPLATES = [
	{id: 'IntroHook', category: 'Intro-and-Opening', component: IntroHook, schema: introHookSchema, defaults: introHookDefaults, seconds: 4},
	{id: 'TextHook', category: 'Teaser-and-Hook', component: TextHook, schema: textHookSchema, defaults: textHookDefaults, seconds: 4},
	{id: 'Flowchart2Step', category: 'Animated-Flowchart', component: Flowchart2Step, schema: flowchartSchema, defaults: flowchartDefaults, seconds: 4},
	{id: 'MetricChart', category: 'Data-and-Comparison', component: MetricChart, schema: metricSchema, defaults: metricDefaults, seconds: 4},
	{id: 'CtaOutro', category: 'Outro-and-CTA', component: CtaOutro, schema: ctaSchema, defaults: ctaDefaults, seconds: 4},
	{id: 'CutoutCollage', category: 'Character-Collage', component: CutoutCollage, schema: cutoutSchema, defaults: cutoutDefaults, seconds: 7},
	{id: 'SearchBarPromo', category: 'UI-Animation', component: SearchBarPromo, schema: searchBarSchema, defaults: searchBarDefaults, seconds: 8},
] as const;

const SIZES = [
	{suffix: 'Portrait', width: 1080, height: 1920},
	{suffix: 'Landscape', width: 1920, height: 1080},
];

const FPS = 30;

export const Root: React.FC = () => (
	<>
		{TEMPLATES.map((t) => (
			<Folder key={t.id} name={t.category}>
				{SIZES.map((s) => (
					<Composition
						key={s.suffix}
						id={`${t.id}-${s.suffix}`}
						component={t.component as React.FC<any>}
						schema={t.schema}
						defaultProps={t.defaults as any}
						durationInFrames={t.seconds * FPS}
						fps={FPS}
						width={s.width}
						height={s.height}
					/>
				))}
			</Folder>
		))}
	</>
);
