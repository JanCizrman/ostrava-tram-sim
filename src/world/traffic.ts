import {
  AiTrafficManager,
  type AiCarState,
  type AiTrafficStatsSnapshot,
  type AiTramState,
  type ArticulatedPose,
  type CrossingPedestrianLike,
  type StopPoint,
  type TimeOfDay,
  type TrackNetwork,
  type TrafficDensityMode,
  type TrafficSignalManager,
  type Vec2,
} from '../core/index.ts';
import type { OsmRoad } from './osmTypes.ts';

export const DPO_BUS_LIVERY = {
  lowerBlueHex: 0x0099b8,
  upperWhiteHex: 0xf8fafc,
  stripeYellowHex: 0xfacc15,
  roofWhiteHex: 0xe2e8f0,
  buseAmberHex: 0xfbbf24,
} as const;

export const OSTRAVA_CAR_PALETTE: readonly number[] = [
  0xe2e8f0,
  0x64748b,
  0x1e293b,
  0x2563eb,
  0xb91c1c,
  0x0f766e,
  0xca8a04,
];

const EMPTY_CARS: readonly AiCarState[] = [];

export interface WorldTrafficConfig {
  readonly targetCarCount?: number;
  readonly targetTramCount?: number;
  readonly stops?: readonly StopPoint[];
}

/**
 * Ostrava world road & tram AI traffic facade around `AiTrafficManager`.
 * Manages DPO blue-white buses and cars along OSM lanes, yielding to tramways and traffic signals.
 */
export class WorldRoadTrafficController {
  private readonly manager: AiTrafficManager;
  private enabled = true;

  constructor(
    network: TrackNetwork,
    roads: readonly OsmRoad[],
    initialCenter: Vec2,
    config: WorldTrafficConfig = {}
  ) {
    this.manager = new AiTrafficManager(network, roads, initialCenter, {
      targetCarCount: config.targetCarCount ?? 26,
      targetTramCount: config.targetTramCount ?? 5,
      stops: config.stops,
    });
  }

  getManager(): AiTrafficManager {
    return this.manager;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setActiveRoads(roads: readonly OsmRoad[], center: Vec2): void {
    this.manager.setActiveRoads(roads, center);
  }

  setDensityMode(mode: TrafficDensityMode): void {
    this.manager.setDensityMode(mode);
  }

  getDensityMode(): TrafficDensityMode {
    return this.manager.getDensityMode();
  }

  setTimeContext(timeOfDay: TimeOfDay, dayProgress01: number | null = null): void {
    this.manager.setTimeContext(timeOfDay, dayProgress01);
  }

  getTrafficStats(): AiTrafficStatsSnapshot {
    return this.manager.getTrafficStats();
  }

  notifyPlayerBell(playerPos: Vec2, maxRadiusMeters = 28, playerHeading?: number): number {
    return this.manager.notifyPlayerBell(playerPos, maxRadiusMeters, playerHeading);
  }

  step(
    dt: number,
    playerPose: ArticulatedPose,
    signalManager: TrafficSignalManager,
    pedestrians?: readonly CrossingPedestrianLike[]
  ): void {
    if (!this.enabled) {
      return;
    }
    this.manager.step(dt, playerPose, signalManager, pedestrians);
  }

  getCars(): readonly AiCarState[] {
    if (!this.enabled) {
      return EMPTY_CARS;
    }
    return this.manager.getCars();
  }

  getTrams(): readonly AiTramState[] {
    return this.manager.getTrams();
  }

  clearCarFromAccident(carId: number, playerPos: Vec2): void {
    this.manager.clearCarFromAccident(carId, playerPos);
  }

  clearNearbyTrafficForRecovery(
    playerPos: Vec2,
    radiusMeters = 35,
    pushDistanceMeters = 55
  ): { clearedTrams: number; clearedCars: number } {
    return this.manager.clearNearbyTrafficForRecovery(playerPos, radiusMeters, pushDistanceMeters);
  }
}
