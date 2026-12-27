export interface CapLayer { name: string; fields: [string, string][] }
export interface CapPacket { no: number; time: string; src: string; dst: string; proto: string; len: number; info: string; layers: CapLayer[]; tags: Record<string, string>; data?: Uint8Array }
export interface Capture { id: string; title: string; note: string; packets: CapPacket[] }
