import type { ArticulatedPose, Pose2D } from './tramPhysics.ts';

export interface DerailBody {
  x: number;
  z: number;
  heading: number;
  vx: number;
  vz: number;
  omega: number;
  roll: number;
  pitch: number;
  halfLength: number;
}

export interface DerailmentConfig {
  readonly muLongitudinal: number;
  readonly muLateral: number;
  readonly angularDamping: number;
  readonly couplingGap: number;
  readonly maxJointAngleRad: number;
  readonly stopSpeedMs: number;
  readonly minDurationSec: number;
  readonly frictionRampStartSec: number;
  readonly frictionRampPerSec: number;
  readonly centrifugalGain: number;
  readonly substepSec: number;
}

export const DEFAULT_DERAILMENT_CONFIG: DerailmentConfig = {
  muLongitudinal: 0.42,
  muLateral: 0.85,
  angularDamping: 1.6,
  couplingGap: 0.8,
  maxJointAngleRad: 0.62,
  stopSpeedMs: 0.12,
  minDurationSec: 1.5,
  frictionRampStartSec: 2.2,
  frictionRampPerSec: 1.6,
  centrifugalGain: 0.3,
  substepSec: 1 / 120,
};

export interface DerailmentSimState {
  readonly bodies: DerailBody[];
  elapsedSec: number;
  stopped: boolean;
  derailedDistanceM: number;
  readonly startX: number;
  readonly startZ: number;
  sparkIntensity01: number;
  dustIntensity01: number;
  lateralG: number;
}

const GRAVITY = 9.81;

export function normalizeAngleRad(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a <= -Math.PI) a += Math.PI * 2;
  return a;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function startDerailment(
  sections: readonly Pose2D[],
  halfLengths: readonly number[],
  speedMs: number,
  curveCenterSide: 1 | -1,
  curveRadiusM: number,
  cfg: DerailmentConfig = DEFAULT_DERAILMENT_CONFIG
): DerailmentSimState {
  const absSpeed = Math.max(1.0, Math.abs(speedMs));
  const safeRadius = Math.max(12, Number.isFinite(curveRadiusM) ? curveRadiusM : 25);

  const bodies: DerailBody[] = sections.map((sec, idx) => {
    const fwdX = Math.sin(sec.heading);
    const fwdZ = Math.cos(sec.heading);
    // Local +X vector (cos h, -sin h) points left in travel direction (consistent with u > 0)
    const leftX = Math.cos(sec.heading);
    const leftZ = -Math.sin(sec.heading);

    let vx = fwdX * absSpeed;
    let vz = fwdZ * absSpeed;
    let omega = 0;

    if (idx === 0) {
      const lateralMag = Math.min(
        absSpeed * 0.45,
        ((absSpeed * absSpeed) / safeRadius) * cfg.centrifugalGain
      );
      const outwardSign = -curveCenterSide;
      vx += leftX * outwardSign * lateralMag;
      vz += leftZ * outwardSign * lateralMag;
      omega = outwardSign * Math.min(0.9, (absSpeed / safeRadius) * 0.6);
    }

    return {
      x: sec.x,
      z: sec.z,
      heading: sec.heading,
      vx,
      vz,
      omega,
      roll: 0,
      pitch: 0,
      halfLength: halfLengths[idx] ?? 5.4,
    };
  });

  const lead = bodies[0];
  return {
    bodies,
    elapsedSec: 0,
    stopped: false,
    derailedDistanceM: 0,
    startX: lead ? lead.x : 0,
    startZ: lead ? lead.z : 0,
    sparkIntensity01: clamp(absSpeed / 14, 0, 1),
    dustIntensity01: clamp(absSpeed / 12, 0, 1),
    lateralG: 0,
  };
}

function stepSubstep(state: DerailmentSimState, dt: number, cfg: DerailmentConfig): void {
  if (state.stopped || state.bodies.length === 0) return;

  state.elapsedSec += dt;
  const ramp =
    1 + Math.max(0, state.elapsedSec - cfg.frictionRampStartSec) * cfg.frictionRampPerSec;
  const muLong = cfg.muLongitudinal * ramp;
  const muLat = cfg.muLateral * ramp;
  const angDecay = Math.exp(-cfg.angularDamping * dt);

  let leadLateralAccel = 0;
  let leadLongDecel = 0;

  for (let i = 0; i < state.bodies.length; i++) {
    const b = state.bodies[i];
    const fwdX = Math.sin(b.heading);
    const fwdZ = Math.cos(b.heading);
    const rightX = Math.cos(b.heading);
    const rightZ = -Math.sin(b.heading);

    const vLong = b.vx * fwdX + b.vz * fwdZ;
    const vLat = b.vx * rightX + b.vz * rightZ;

    const dLong = Math.min(Math.abs(vLong), muLong * GRAVITY * dt);
    const dLat = Math.min(Math.abs(vLat), muLat * GRAVITY * dt);

    const newVLong = vLong - Math.sign(vLong) * dLong;
    const newVLat = vLat - Math.sign(vLat) * dLat;

    if (i === 0) {
      leadLongDecel = (vLong - newVLong) / Math.max(1e-5, dt);
      leadLateralAccel = (vLat - newVLat) / Math.max(1e-5, dt);
    }

    b.vx = fwdX * newVLong + rightX * newVLat;
    b.vz = fwdZ * newVLong + rightZ * newVLat;
    b.omega *= angDecay;
    b.heading = normalizeAngleRad(b.heading + b.omega * dt);

    const prevX = b.x;
    const prevZ = b.z;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    if (i === 0) {
      state.derailedDistanceM += Math.hypot(b.x - prevX, b.z - prevZ);
    }
  }

  // Articulated joint PBD distance + angle constraints
  for (let i = 0; i < state.bodies.length - 1; i++) {
    const a = state.bodies[i];
    const b = state.bodies[i + 1];

    const aFwdX = Math.sin(a.heading);
    const aFwdZ = Math.cos(a.heading);
    const bFwdX = Math.sin(b.heading);
    const bFwdZ = Math.cos(b.heading);

    const aConnX = a.x - aFwdX * a.halfLength;
    const aConnZ = a.z - aFwdZ * a.halfLength;
    const bConnX = b.x + bFwdX * b.halfLength;
    const bConnZ = b.z + bFwdZ * b.halfLength;

    const dx = bConnX - aConnX;
    const dz = bConnZ - aConnZ;
    const dist = Math.hypot(dx, dz);

    if (dist > 1e-5) {
      const diff = dist - cfg.couplingGap;
      const nx = dx / dist;
      const nz = dz / dist;
      const corrX = nx * diff * 0.5;
      const corrZ = nz * diff * 0.5;

      // Move a toward b, and b toward a
      a.x += corrX;
      a.z += corrZ;
      b.x -= corrX;
      b.z -= corrZ;

      const velScale = 0.5 / Math.max(1e-5, dt);
      a.vx += corrX * velScale;
      a.vz += corrZ * velScale;
      b.vx -= corrX * velScale;
      b.vz -= corrZ * velScale;

      // Angular impulse from coupler offset r (heading = atan2(dx, dz))
      const raX = -aFwdX * a.halfLength;
      const raZ = -aFwdZ * a.halfLength;
      const rbX = bFwdX * b.halfLength;
      const rbZ = bFwdZ * b.halfLength;
      const invIa = 3 / Math.max(1, a.halfLength * a.halfLength);
      const invIb = 3 / Math.max(1, b.halfLength * b.halfLength);

      const dHa = (raZ * corrX - raX * corrZ) * invIa * 0.35;
      const dHb = (rbZ * -corrX - rbX * -corrZ) * invIb * 0.35;
      a.heading = normalizeAngleRad(a.heading + clamp(dHa, -0.05, 0.05));
      b.heading = normalizeAngleRad(b.heading + clamp(dHb, -0.05, 0.05));
    }

    // Joint jackknife angle limit
    const relAngle = normalizeAngleRad(a.heading - b.heading);
    if (Math.abs(relAngle) > cfg.maxJointAngleRad) {
      const clampedRel = Math.sign(relAngle) * cfg.maxJointAngleRad;
      b.heading = normalizeAngleRad(a.heading - clampedRel);
      b.omega = (b.omega + a.omega) * 0.5;
    }

    // Re-project coupler positions after angular adjustments so the joint gap stays tight
    const aFwd2X = Math.sin(a.heading);
    const aFwd2Z = Math.cos(a.heading);
    const bFwd2X = Math.sin(b.heading);
    const bFwd2Z = Math.cos(b.heading);
    const aConn2X = a.x - aFwd2X * a.halfLength;
    const aConn2Z = a.z - aFwd2Z * a.halfLength;
    const bConn2X = b.x + bFwd2X * b.halfLength;
    const bConn2Z = b.z + bFwd2Z * b.halfLength;
    const dx2 = bConn2X - aConn2X;
    const dz2 = bConn2Z - aConn2Z;
    const dist2 = Math.hypot(dx2, dz2);
    if (dist2 > 1e-5) {
      const diff2 = dist2 - cfg.couplingGap;
      const corr2X = (dx2 / dist2) * diff2 * 0.5;
      const corr2Z = (dz2 / dist2) * diff2 * 0.5;
      a.x += corr2X;
      a.z += corr2Z;
      b.x -= corr2X;
      b.z -= corr2Z;
    }
  }

  // Chassis roll / pitch tilt & effects
  const smoothFactor = Math.min(1, dt * 10);
  for (let i = 0; i < state.bodies.length; i++) {
    const b = state.bodies[i];
    const speed = Math.hypot(b.vx, b.vz);
    const terrainNoise = speed > 0.2 ? Math.sin(state.derailedDistanceM * 1.7 + i * 1.3) * 0.015 : 0;
    const targetRoll =
      i === 0
        ? clamp((leadLateralAccel / GRAVITY) * 0.35, -0.14, 0.14) + terrainNoise
        : clamp(computeJointAngle(state, i - 1) * 0.16, -0.11, 0.11) + terrainNoise;
    const targetPitch = clamp(-(leadLongDecel / GRAVITY) * 0.09, -0.06, 0.06);
    b.roll += (targetRoll - b.roll) * smoothFactor;
    b.pitch += (targetPitch - b.pitch) * smoothFactor;
  }

  const leadSpeed = state.bodies[0] ? Math.hypot(state.bodies[0].vx, state.bodies[0].vz) : 0;
  state.lateralG = leadLateralAccel / GRAVITY;
  state.sparkIntensity01 = clamp(leadSpeed / 14, 0, 1);
  const targetDust = clamp(leadSpeed / 10, 0, 1);
  state.dustIntensity01 = Math.max(targetDust, state.dustIntensity01 * Math.exp(-dt * 1.5));

  // Check stopping condition
  if (state.elapsedSec >= cfg.minDurationSec) {
    let allSlow = true;
    for (const b of state.bodies) {
      if (Math.hypot(b.vx, b.vz) >= cfg.stopSpeedMs) {
        allSlow = false;
        break;
      }
    }
    if (allSlow) {
      state.stopped = true;
      state.sparkIntensity01 = 0;
      for (const b of state.bodies) {
        b.vx = 0;
        b.vz = 0;
        b.omega = 0;
      }
    }
  }
}

export function stepDerailment(
  state: DerailmentSimState,
  dt: number,
  cfg: DerailmentConfig = DEFAULT_DERAILMENT_CONFIG
): void {
  if (state.stopped) return;
  const clampedDt = clamp(dt, 0, 0.1);
  if (clampedDt <= 0) return;

  const steps = Math.max(1, Math.ceil(clampedDt / cfg.substepSec));
  const subDt = clampedDt / steps;
  for (let s = 0; s < steps; s++) {
    stepSubstep(state, subDt, cfg);
    if (state.stopped) break;
  }
}

export function computeJointAngle(state: DerailmentSimState, index: number): number {
  const a = state.bodies[index];
  const b = state.bodies[index + 1];
  if (!a || !b) return 0;
  return normalizeAngleRad(a.heading - b.heading);
}

export interface MutablePose2D {
  x: number;
  z: number;
  heading: number;
}

export interface MutableArticulatedPose {
  frontSection: MutablePose2D;
  rearSection: MutablePose2D;
  joint: MutablePose2D;
  cabEye: MutablePose2D;
}

export function derailmentToArticulatedPose(
  state: DerailmentSimState,
  out?: MutableArticulatedPose
): ArticulatedPose {
  const front = state.bodies[0];
  const rear = state.bodies[1] ?? front;

  const frontFwdX = Math.sin(front.heading);
  const frontFwdZ = Math.cos(front.heading);
  const rearFwdX = Math.sin(rear.heading);
  const rearFwdZ = Math.cos(rear.heading);

  const frontConnX = front.x - frontFwdX * front.halfLength;
  const frontConnZ = front.z - frontFwdZ * front.halfLength;
  const rearConnX = rear.x + rearFwdX * rear.halfLength;
  const rearConnZ = rear.z + rearFwdZ * rear.halfLength;

  const jointX = (frontConnX + rearConnX) * 0.5;
  const jointZ = (frontConnZ + rearConnZ) * 0.5;
  const jointHeading = normalizeAngleRad(
    rear.heading + normalizeAngleRad(front.heading - rear.heading) * 0.5
  );

  const cabForwardOffset = Math.max(0, front.halfLength - 0.6);
  const cabX = front.x + frontFwdX * cabForwardOffset;
  const cabZ = front.z + frontFwdZ * cabForwardOffset;

  if (out) {
    out.frontSection.x = front.x;
    out.frontSection.z = front.z;
    out.frontSection.heading = front.heading;
    out.rearSection.x = rear.x;
    out.rearSection.z = rear.z;
    out.rearSection.heading = rear.heading;
    out.joint.x = jointX;
    out.joint.z = jointZ;
    out.joint.heading = jointHeading;
    out.cabEye.x = cabX;
    out.cabEye.z = cabZ;
    out.cabEye.heading = front.heading;
    return out;
  }

  return {
    frontSection: { x: front.x, z: front.z, heading: front.heading },
    rearSection: { x: rear.x, z: rear.z, heading: rear.heading },
    joint: { x: jointX, z: jointZ, heading: jointHeading },
    cabEye: { x: cabX, z: cabZ, heading: front.heading },
  };
}

/**
 * Searches along track offsets `0, -step, +step, -2*step, +2*step ...`
 * for the nearest straight section away from switches to rerail onto.
 */
export function findRerailOffset(
  sample: (offsetM: number) => { readonly curveRadiusM: number; readonly nearSwitch: boolean },
  maxSearchM = 400,
  stepM = 10,
  minStraightRadiusM = 180
): number | null {
  const isValid = (offset: number): boolean => {
    const res = sample(offset);
    return !res.nearSwitch && (!Number.isFinite(res.curveRadiusM) || res.curveRadiusM >= minStraightRadiusM);
  };

  if (isValid(0)) return 0;

  const steps = Math.floor(maxSearchM / Math.max(1, stepM));
  for (let k = 1; k <= steps; k++) {
    const neg = -k * stepM;
    if (isValid(neg)) return neg;
    const pos = k * stepM;
    if (isValid(pos)) return pos;
  }

  return null;
}
