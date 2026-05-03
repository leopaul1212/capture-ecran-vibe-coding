export type Tool = 'pen' | 'arrow' | 'rectangle' | 'circle' | 'text';

export type Point = {
  x: number;
  y: number;
};

export type BaseShape = {
  id: string;
  color: string;
  strokeWidth: number;
};

export type PenShape = BaseShape & {
  kind: 'pen';
  points: number[];
};

export type ArrowShape = BaseShape & {
  kind: 'arrow';
  points: number[];
};

export type RectangleShape = BaseShape & {
  kind: 'rectangle';
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CircleShape = BaseShape & {
  kind: 'circle';
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
};

export type TextShape = BaseShape & {
  kind: 'text';
  x: number;
  y: number;
  text: string;
  fontSize: number;
};

export type EditorShape = PenShape | ArrowShape | RectangleShape | CircleShape | TextShape;

export type CapturedImage = {
  dataUrl: string;
  width: number;
  height: number;
};
