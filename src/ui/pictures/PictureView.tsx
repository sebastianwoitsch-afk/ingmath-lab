/** Ein Bild auf der Themenkarte: Überschrift, Zeichnung, ein Satz darunter. */
import type { Drawing, Picture } from '@core/knowledge/picture/types';
import { FunctionPlot } from '../math/FunctionPlot';
import { SheetText } from '../sheets/SheetText';
import { Axis } from './Axis';
import { Circle, Circuit, ScaleView, Tree, Venn } from './Diagrams';
import { Decide, Flow } from './Flow';
import { Area, Cells, Grid, Strips } from './Shapes';

function Draw({ d, label }: { d: Drawing; label: string }) {
  switch (d.kind) {
    case 'strips': return <Strips d={d} label={label} />;
    case 'area': return <Area d={d} label={label} />;
    case 'grid': return <Grid d={d} label={label} />;
    case 'cells': return <Cells d={d} label={label} />;
    case 'scale': return <ScaleView d={d} label={label} />;
    case 'line': return <Axis d={d} label={label} />;
    case 'tree': return <Tree d={d} label={label} />;
    case 'venn': return <Venn d={d} label={label} />;
    case 'circle': return <Circle d={d} label={label} />;
    case 'circuit': return <Circuit d={d} label={label} />;
    case 'flow': return <Flow d={d} label={label} />;
    case 'decide': return <Decide d={d} label={label} />;
    case 'plot': return <FunctionPlot spec={d.plot} label={label} {...(d.height ? { height: d.height } : {})} />;
  }
}

export function PictureView({ picture }: { picture: Picture }) {
  return (
    <figure className="rounded-xl border border-line bg-surface p-3" data-testid="sheet-picture">
      <div className="mb-2 text-sm font-semibold">{picture.title}</div>
      <Draw d={picture.drawing} label={picture.title} />
      <figcaption className="mt-2 text-sm leading-relaxed text-muted">
        <SheetText text={picture.caption} terms={false} />
      </figcaption>
    </figure>
  );
}
