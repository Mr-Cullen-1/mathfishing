/**
 * The project's original fish silhouette, drawn in a 180 x 100 box: one smooth
 * body, a two-part angular tail, a belly fin and a plain two-circle eye.
 *
 * There is a single shape, so the fish read as one school in different colours.
 * The map is kept rather than inlining the paths, because the pool picks a shape
 * per fish and a second silhouette can be added here without touching anything
 * else.
 *
 * `numberAnchor` is the clear patch of body the fish's number sits on: behind
 * the eye, in front of the tail, clear of the belly fin.
 */
export const FISH_SHAPES = {
  classic: {
    body: "M42 50 C60 16 113 13 145 40 C158 51 158 61 145 69 C113 88 60 84 42 50 Z",
    tailBase: "M42 50 L8 22 L17 50 L8 78 Z",
    tailTip: "M17 50 L-1 31 L3 50 L-1 69 Z",
    sheen: "M78 23 C92 28 103 35 110 48 C101 43 90 40 79 40 Z",
    belly: "M106 69 C118 73 130 73 139 67",
    fin: "M91 78 L82 93 L108 81 Z",
    eye: [126, 42],
    numberAnchor: [95, 52],
  },
};

/** The box every path above is drawn in; the sprite keeps this aspect ratio. */
export const FISH_VIEWBOX = { width: 180, height: 100 };

export const FISH_SHAPE_IDS = Object.keys(FISH_SHAPES);

export const fishShape = (id) => FISH_SHAPES[id] ?? FISH_SHAPES.classic;
