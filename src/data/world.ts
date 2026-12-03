import { worldRevision } from './world-assets';
export type WorldZone = 'repair' | 'reuse' | 'systems';
export type WorldBeat = 'arrival' | WorldZone;
type Vec3 = [number, number, number];
export type WorldPose = { position: Vec3; target: Vec3; fov: number; portraitDistance?: number };

export const worldAsset = `/world/studio.gltf?v=${worldRevision}`;
export const worldZones = [
  { id: 'repair', label: 'Repair', inspect: 'Inspect the repair', caseSlug: 'touch-id-trace-repair', point: [-.82, 1.8, .94] as Vec3 },
  { id: 'reuse', label: 'Reuse', inspect: 'Explore a second life', caseSlug: 'mixed-smart-home', point: [1.4, 1.85, .97] as Vec3 },
  { id: 'systems', label: 'Projects', inspect: 'Look at the work', caseSlug: 'endpoint-transformation', point: [0, 2.1, -1.65] as Vec3 }
] as const;

export const worldPoses: Record<WorldBeat, WorldPose> = {
  arrival: { position: [8.7, 8.4, 11.5], target: [0, 1.05, 0], fov: 36, portraitDistance: .76 },
  repair: { position: [-5.7, 5.3, 7.3], target: [-1.65, 1.35, .82], fov: 35 },
  reuse: { position: [6.6, 5.1, 7.5], target: [1.65, 1.35, .6], fov: 35 },
  systems: { position: [-5, 6, 2.5], target: [0, 1.45, -1.45], fov: 35 }
};
export const worldInspectionPoses: Record<WorldZone, WorldPose> = {
  repair: { position: [-4.7, 4.7, 6.2], target: [-1.55, 1.35, .82], fov: 36 },
  reuse: { position: [6, 4.3, 6.5], target: [1.6, 1.4, .65], fov: 36 },
  systems: { position: [-4.4, 5.4, 2.2], target: [0, 1.45, -1.5], fov: 36 }
};
