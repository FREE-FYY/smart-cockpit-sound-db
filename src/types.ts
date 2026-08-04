export type SoundItem = {
  id: string;
  name: string;
  brand: string;
  model: string;
  primaryCategory: string;
  secondaryCategory: string;
  tertiaryCategory: string;
  spaceAttribute: string;
  dynamicAttribute: string;
  source: string;
  audioUrl: string;
  scene?: string;
  emotion?: string;
  duration?: string;
  frequencyRange?: string;
  loudness?: string;
  designerNote?: string;
};

export type Filters = {
  primaryCategory: string;
  secondaryCategory: string;
  spaceAttribute: string;
  dynamicAttribute: string;
  brand: string;
  model: string;
  source: string;
};
