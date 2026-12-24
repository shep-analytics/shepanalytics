// Shared by the persistent renderer and the mounted chapter sequence.
// `turn` counts quarter turns and never wraps; `copy` lists the elements the light must stay off.
// `plate` is the portrait's center in normalized viewport units, origin bottom left, page at rest.
export const optics = { role: 0, turn: 0, copy: [], plate: { x: 0.74, y: 0.51 }, depth: 0, stage: 0, edge: 0, home: false };
