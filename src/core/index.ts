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
export const EARTH_RADIUS_M = 6_378_137.0;

/**
 * Converts WGS84 coordinates (lat, lon) into local metric XZ coordinates
 * around Ostrava Náměstí Republiky (+X = East, -Z = North), matching tools/fetch_ostrava_osm.py.
 */
export function wgs84ToLocal(lat: number, lon: number): { x: number; z: number } {
  const lat0Rad = (OSTRAVA_ORIGIN.lat * Math.PI) / 180;
  const dLatRad = ((lat - OSTRAVA_ORIGIN.lat) * Math.PI) / 180;
  const dLonRad = ((lon - OSTRAVA_ORIGIN.lon) * Math.PI) / 180;
  const x = Math.round(EARTH_RADIUS_M * dLonRad * Math.cos(lat0Rad) * 1000) / 1000 || 0;
  const z = Math.round(-EARTH_RADIUS_M * dLatRad * 1000) / 1000 || 0;
  return { x, z };
}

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
export * from './passengerSystem.ts';
export * from './interiorPassengers.ts';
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
export * from './loadingState.ts';
export * from './vehicleModelsMath.ts';
export * from './devConsole.ts';
export * from './frameProfiler.ts';
export * from './chunkScheduler.ts';
export * from './cabDynamics.ts';
export * from './audioMixModel.ts';
export * from './dispecer/index.ts';
