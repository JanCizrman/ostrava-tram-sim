export interface GeoOrigin {
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
}

export const OSTRAVA_ORIGIN: GeoOrigin = {
  name: 'Náměstí Republiky',
  lat: 49.8308,
  lon: 18.2848,
};

export const CHUNK_SIZE_METERS = 512;

export * from './trackGraph.ts';
export * from './tramPhysics.ts';
export * from './trackNetwork.ts';
export * from './timetable.ts';
export * from './trafficSignals.ts';
export * from './aiTraffic.ts';
export * from './dpoLines.ts';
export * from './minimapMath.ts';
export * from './lightingPresets.ts';
export * from './graphicsPresets.ts';
export * from './keybindings.ts';
export * from './articulatedKinematics.ts';
export * from './pedestrians.ts';
export * from './tramProfiles.ts';
export * from './platformSpawn.ts';
export * from './saveManager.ts';
export * from './announcements.ts';
export * from './dispatchRadio.ts';
export * from './audio.ts';
export * from './hazards.ts';
export * from './driverReport.ts';
export * from './collision.ts';
export * from './wipers.ts';
export * from './playerController.ts';
export * from './onFootTasks.ts';
export * from './derailmentPhysics.ts';
export * from './career.ts';
export * from './missions.ts';
export * from './dispecer/index.ts';
