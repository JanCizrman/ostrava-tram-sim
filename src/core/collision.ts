import { AI_VEHICLE_SPECS, type AiCarState, type AiTramState } from './aiTraffic.ts';
import type { TramModelId } from './dispecer/types.ts';
import type { TrackHazard } from './hazards.ts';
import type { ArticulatedPose } from './tramPhysics.ts';

export type RealismMode = 'standard' | 'simulation';

export interface Obb2D {
  readonly cx: number;
  readonly cz: number;
  readonly halfWidth: number;
  readonly halfLength: number;
  readonly heading: number;
  readonly tag?: string;
}

export interface CollisionEvent {
  readonly kind: 'car' | 'ai_tram' | 'hazard';
  readonly targetId: number | string;
  readonly cause: string;
  readonly fineCzk: number;
  readonly x: number;
  readonly z: number;
}

export interface DerailmentEvaluation {
  readonly warning: boolean;
  readonly derailed: boolean;
  readonly reason: string;
}

function obbAxes(obb: Obb2D): {
  readonly fx: number;
  readonly fz: number;
  readonly rx: number;
  readonly rz: number;
} {
  const sinH = Math.sin(obb.heading);
  const cosH = Math.cos(obb.heading);
  return {
    fx: sinH,
    fz: cosH,
    rx: cosH,
    rz: -sinH,
  };
}

function projectObbRadius(obb: Obb2D, axes: ReturnType<typeof obbAxes>, ax: number, az: number): number {
  return (
    Math.abs(ax * axes.rx + az * axes.rz) * obb.halfWidth +
    Math.abs(ax * axes.fx + az * axes.fz) * obb.halfLength
  );
}

/**
 * Exact 2D Oriented Bounding Box intersection using the Separating Axis Theorem (SAT)
 * with a fast broad-phase bounding-radius pre-check.
 */
export function checkObbOverlap(a: Obb2D, b: Obb2D): boolean {
  const dx = b.cx - a.cx;
  const dz = b.cz - a.cz;
  const maxR =
    Math.hypot(a.halfWidth, a.halfLength) + Math.hypot(b.halfWidth, b.halfLength);
  if (dx * dx + dz * dz > maxR * maxR) {
    return false;
  }

  const axesA = obbAxes(a);
  const axesB = obbAxes(b);

  const testAxes: readonly [number, number][] = [
    [axesA.rx, axesA.rz],
    [axesA.fx, axesA.fz],
    [axesB.rx, axesB.rz],
    [axesB.fx, axesB.fz],
  ];

  for (const [ax, az] of testAxes) {
    const centerDist = Math.abs(dx * ax + dz * az);
    const rA = projectObbRadius(a, axesA, ax, az);
    const rB = projectObbRadius(b, axesB, ax, az);
    if (centerDist > rA + rB) {
      return false;
    }
  }
  return true;
}

export function buildTramSectionObbs(pose: ArticulatedPose, modelId: TramModelId): Obb2D[] {
  if (modelId === 't3_solo' || modelId === 'vario_lf') {
    return [
      {
        cx: pose.joint.x,
        cz: pose.joint.z,
        halfWidth: 1.2,
        halfLength: 7.2,
        heading: pose.frontSection.heading,
        tag: 'player_solo',
      },
    ];
  }
  return [
    {
      cx: pose.frontSection.x,
      cz: pose.frontSection.z,
      halfWidth: 1.2,
      halfLength: 5.45,
      heading: pose.frontSection.heading,
      tag: 'player_front',
    },
    {
      cx: pose.rearSection.x,
      cz: pose.rearSection.z,
      halfWidth: 1.2,
      halfLength: 5.45,
      heading: pose.rearSection.heading,
      tag: 'player_rear',
    },
  ];
}

export function buildAiVehicleObb(car: AiCarState): Obb2D {
  const spec = AI_VEHICLE_SPECS[car.kind];
  return {
    cx: car.x,
    cz: car.z,
    halfWidth: spec.width * 0.47,
    halfLength: spec.length * 0.47,
    heading: car.heading,
    tag: `car_${car.id}`,
  };
}

export function buildAiTramObbs(tram: AiTramState): Obb2D[] {
  if (tram.modelId === 't3_solo' || tram.modelId === 'vario_lf') {
    return [
      {
        cx: tram.pose.joint.x,
        cz: tram.pose.joint.z,
        halfWidth: 1.18,
        halfLength: 6.4,
        heading: tram.pose.frontSection.heading,
        tag: `aitram_${tram.id}`,
      },
    ];
  }
  return [
    {
      cx: tram.pose.frontSection.x,
      cz: tram.pose.frontSection.z,
      halfWidth: 1.18,
      halfLength: 5.25,
      heading: tram.pose.frontSection.heading,
      tag: `aitram_${tram.id}_f`,
    },
    {
      cx: tram.pose.rearSection.x,
      cz: tram.pose.rearSection.z,
      halfWidth: 1.18,
      halfLength: 5.25,
      heading: tram.pose.rearSection.heading,
      tag: `aitram_${tram.id}_r`,
    },
  ];
}

export function detectTramCollisions(
  tramObbs: readonly Obb2D[],
  cars: readonly AiCarState[],
  aiTrams: readonly AiTramState[],
  hazards: readonly TrackHazard[],
  immunityActive: boolean
): CollisionEvent | null {
  if (immunityActive || tramObbs.length === 0) {
    return null;
  }

  const ref = tramObbs[0];
  const broadRadiusSq = 32 * 32;

  for (const car of cars) {
    const dx = car.x - ref.cx;
    const dz = car.z - ref.cz;
    if (dx * dx + dz * dz > broadRadiusSq) continue;

    const carObb = buildAiVehicleObb(car);
    for (const seg of tramObbs) {
      if (checkObbOverlap(seg, carObb)) {
        return {
          kind: 'car',
          targetId: car.id,
          cause: car.isEmergency
            ? 'Srážka s vozidlem IZS'
            : car.kind === 'bus'
              ? 'Srážka s autobusem DPO'
              : 'Srážka s osobním vozidlem',
          fineCzk: car.isEmergency ? 18000 : 8500,
          x: car.x,
          z: car.z,
        };
      }
    }
  }

  for (const aiTram of aiTrams) {
    const dx = aiTram.pose.joint.x - ref.cx;
    const dz = aiTram.pose.joint.z - ref.cz;
    if (dx * dx + dz * dz > broadRadiusSq) continue;

    const otherObbs = buildAiTramObbs(aiTram);
    for (const seg of tramObbs) {
      for (const other of otherObbs) {
        if (checkObbOverlap(seg, other)) {
          return {
            kind: 'ai_tram',
            targetId: aiTram.id,
            cause: `Srážka s protijedoucí/souběžnou tramvají linky ${aiTram.lineNumber}`,
            fineCzk: 15000,
            x: aiTram.pose.joint.x,
            z: aiTram.pose.joint.z,
          };
        }
      }
    }
  }

  for (const h of hazards) {
    if (h.state !== 'active' && h.state !== 'clearing') continue;
    const dx = h.x - ref.cx;
    const dz = h.z - ref.cz;
    if (dx * dx + dz * dz > broadRadiusSq) continue;

    const hObb: Obb2D =
      h.kind === 'car_on_track'
        ? {
            cx: h.x,
            cz: h.z,
            halfWidth: 0.85,
            halfLength: 1.95,
            heading: h.heading + 0.32,
          }
        : {
            cx: h.x,
            cz: h.z,
            halfWidth: 0.35,
            halfLength: 0.35,
            heading: h.heading,
          };
    for (const seg of tramObbs) {
      if (checkObbOverlap(seg, hObb)) {
        return {
          kind: 'hazard',
          targetId: h.id,
          cause:
            h.kind === 'car_on_track'
              ? 'Náraz do vozidla zasahujícího do průjezdného profilu'
              : 'Srážka s chodcem na kolejovém přejezdu',
          fineCzk: 12000,
          x: h.x,
          z: h.z,
        };
      }
    }
  }

  return null;
}

export function shouldShowCollisionAvertedHint(params: {
  readonly candidate: boolean;
  readonly alreadyShown: boolean;
  readonly collided: boolean;
  readonly speedMs: number;
}): boolean {
  if (!params.candidate || params.alreadyShown || params.collided) {
    return false;
  }
  return Math.abs(params.speedMs) <= 0.35;
}

export function evaluateDerailment(
  speedKmh: number,
  speedLimitKmh: number,
  inSwitchZone: boolean,
  curveRadiusMeters: number,
  realismMode: RealismMode
): DerailmentEvaluation {
  const absKmh = Math.abs(speedKmh);
  const inCriticalZone = inSwitchZone || (Number.isFinite(curveRadiusMeters) && curveRadiusMeters < 28);
  if (!inCriticalZone) {
    return { warning: false, derailed: false, reason: '' };
  }

  const excess = absKmh - speedLimitKmh;
  const warnThreshold = realismMode === 'simulation' ? 11 : 17;
  const derailThreshold = realismMode === 'simulation' ? 19 : 27;

  if (excess >= derailThreshold) {
    return {
      warning: true,
      derailed: true,
      reason: inSwitchZone
        ? `Vykolejení na výhybce při rychlosti ${Math.round(absKmh)} km/h (limit ${speedLimitKmh} km/h)`
        : `Vykolejení v ostrém oblouku smyčky při ${Math.round(absKmh)} km/h`,
    };
  }
  if (excess >= warnThreshold) {
    return {
      warning: true,
      derailed: false,
      reason: 'Nebezpečně vysoká rychlost ve výhybce / oblouku!',
    };
  }
  return { warning: false, derailed: false, reason: '' };
}
