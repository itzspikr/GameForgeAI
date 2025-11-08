export interface Asset {
  name: string;
  description: string;
}

export interface AssetList {
  models: Asset[];
  textures: Asset[];
  sounds: Asset[];
  controls: Asset[];
}

export interface Game {
  id: string;
  title: string;
  prompt: string;
  threeJsCode: string;
  assets: AssetList;
  author: string;
  thumbnailUrl: string;
}
