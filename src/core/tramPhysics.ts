import type { TrackPath } from './trackGraph.ts';

export interface TramState {
  readonly distance: number;
  readonly speed: number; // m/s (positive = forward)
  readonly throttle: number; // -1..1 indicator
  readonly braking: boolean;
  readonly emergencyBrake: boolean;
}

export interface TramControls {
  readonly accelerate: boolean;
  readonly brakeOrReverse: boolean;
  readonly emergencyBrake: boolean;
  readonly doorsOpen?: boolean;
}

export interface TramConfig {
  readonly maxForwardSpeed: number;
  readonly maxReverseSpeed: number;
  readonly maxAccel: number;
  readonly serviceBrakeDecel: number;
  readonly emergencyBrakeDecel: number;
  readonly rollingDrag: number;
  readonly aeroDragCoeff: number;
  readonly trackEndMargin: number;
}

export interface Pose2D {
  readonly x: number;
  readonly z: number;
  readonly heading: number;
}

export interface ArticulatedPose {
  readonly frontSection: Pose2D;
  readonly rearSection: Pose2D;
  readonly joint: Pose2D;
  readonly cabEye: Pose2D;
}

export const DEFAULT_TRAM_CONFIG: TramConfig = {
  maxForwardSpeed: 19.44, // 70 km/h
  maxReverseSpeed: 5.56, // 20 km/h
  maxAccel: 1.35, // m/s^2
  serviceBrakeDecel: 1.8, // m/s^2
  emergencyBrakeDecel: 3.0, // m/s^2
  rollingDrag: 0.08, // m/s^2
  aeroDragCoeff: 0.0022,
  trackEndMargin: 14.0,
};

export function createInitialTramState(startDistance: number): TramState {
  return {
    distance: startDistance,
    speed: 0,
    throttle: 0,
    braking: false,
    emergencyBrake: false,
  };
}

export interface TramMotionStep {
  readonly speed: number;
  readonly throttle: number;
  readonly braking: boolean;
  readonly emergencyBrake: boolean;
}

export function stepTramSpeed(
  currentSpeed: number,
  controls: TramControls,
  clampedDt: number,
  cfg: TramConfig
): TramMotionStep {
  let speed = currentSpeed;
  let throttle = 0;
  let braking = false;
  const emergency = controls.emergencyBrake;

  if (emergency) {
    braking = Math.abs(speed) > 0.01;
    throttle = -1;
    if (Math.abs(speed) <= cfg.emergencyBrakeDecel * clampedDt) {
      speed = 0;
    } else {
      speed -= Math.sign(speed) * cfg.emergencyBrakeDecel * clampedDt;
    }
  } else if (controls.doorsOpen) {
    // Door-open traction interlock: hold stationary or gently brake to 0
    throttle = 0;
    if (Math.abs(speed) > 0.01) {
      braking = true;
      const step = cfg.serviceBrakeDecel * clampedDt;
      if (Math.abs(speed) <= step) {
        speed = 0;
      } else {
        speed -= Math.sign(speed) * step;
      }
    } else {
      speed = 0;
    }
  } else if (controls.accelerate && !controls.brakeOrReverse) {
    if (speed < -0.05) {
      // Braking from reverse to forward
      braking = true;
      throttle = 1;
      speed = Math.min(0, speed + cfg.serviceBrakeDecel * clampedDt);
    } else {
      throttle = 1;
      const drag = cfg.rollingDrag + cfg.aeroDragCoeff * speed * speed;
      speed = Math.min(cfg.maxForwardSpeed, speed + Math.max(0.2, cfg.maxAccel - drag) * clampedDt);
    }
  } else if (controls.brakeOrReverse && !controls.accelerate) {
    if (speed > 0.08) {
      // Service braking forward
      braking = true;
      throttle = -0.7;
      speed = Math.max(0, speed - cfg.serviceBrakeDecel * clampedDt);
    } else {
      // Gentle reverse traction
      throttle = -0.5;
      speed = Math.max(-cfg.maxReverseSpeed, speed - cfg.maxAccel * 0.6 * clampedDt);
    }
  } else {
    // Coasting resistance
    if (Math.abs(speed) > 0.001) {
      const decel = cfg.rollingDrag + cfg.aeroDragCoeff * speed * speed;
      const step = decel * clampedDt;
      if (Math.abs(speed) <= step) {
        speed = 0;
      } else {
        speed -= Math.sign(speed) * step;
      }
    } else {
      speed = 0;
    }
  }

  return {
    speed,
    throttle,
    braking,
    emergencyBrake: emergency,
  };
}

export function stepTramPhysics(
  state: TramState,
  controls: TramControls,
  dt: number,
  trackLength: number,
  overrides: Partial<TramConfig> = {}
): TramState {
  const cfg: TramConfig = { ...DEFAULT_TRAM_CONFIG, ...overrides };
  const clampedDt = Math.max(0, Math.min(0.1, dt));
  if (clampedDt === 0) {
    return state;
  }

  const motion = stepTramSpeed(state.speed, controls, clampedDt, cfg);
  let speed = motion.speed;

  const margin = Math.min(cfg.trackEndMargin, trackLength * 0.45);
  const minDist = margin;
  const maxDist = Math.max(margin, trackLength - margin);
  let nextDist = state.distance + speed * clampedDt;

  if (nextDist <= minDist) {
    nextDist = minDist;
    if (speed < 0) {
      speed = 0;
    }
  } else if (nextDist >= maxDist) {
    nextDist = maxDist;
    if (speed > 0) {
      speed = 0;
    }
  }

  return {
    distance: nextDist,
    speed,
    throttle: motion.throttle,
    braking: motion.braking,
    emergencyBrake: motion.emergencyBrake,
  };
}

function poseFromSpan(path: TrackPath, sRear: number, sFront: number): Pose2D {
  const pRear = path.sampleAtDistance(sRear);
  const pFront = path.sampleAtDistance(sFront);
  const dx = pFront.x - pRear.x;
  const dz = pFront.z - pRear.z;
  const len = Math.hypot(dx, dz);
  const heading = len > 1e-5 ? Math.atan2(dx, dz) : pFront.heading;
  return {
    x: (pRear.x + pFront.x) * 0.5,
    z: (pRear.z + pFront.z) * 0.5,
    heading,
  };
}

/**
 * Computes articulated 2-car Stadler Tango NF2 poses (front car, rear car, joint, cab eye).
 */
export function computeArticulatedPose(path: TrackPath, centerDistance: number): ArticulatedPose {
  const jointSample = path.sampleAtDistance(centerDistance);
  const frontSection = poseFromSpan(path, centerDistance + 0.8, centerDistance + 11.6);
  const rearSection = poseFromSpan(path, centerDistance - 11.6, centerDistance - 0.8);
  const cabSample = path.sampleAtDistance(centerDistance + 11.3);

  return {
    frontSection,
    rearSection,
    joint: {
      x: jointSample.x,
      z: jointSample.z,
      heading: jointSample.heading,
    },
    cabEye: {
      x: cabSample.x,
      z: cabSample.z,
      heading: frontSection.heading,
    },
  };
}
