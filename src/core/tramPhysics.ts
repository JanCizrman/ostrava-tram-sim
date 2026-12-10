import type { TrackPath } from './trackGraph.ts';

export interface TramState {
  readonly distance: number;
  readonly speed: number; // m/s (positive = forward)
  readonly throttle: number; // -1..1 indicator (mirrors controller lever)
  readonly controller: number; // -1..1 traction/brake lever position
  readonly acceleration: number; // m/s^2 longitudinal acceleration
  readonly jerk: number; // m/s^3 longitudinal jerk
  readonly passengerCount: number;
  readonly comfort: number; // 0..100 passenger comfort %
  readonly speedLimitKmh: number;
  readonly overspeed: boolean;
  readonly magneticBrakeActive: boolean;
  readonly braking: boolean;
  readonly emergencyBrake: boolean;
}

export interface TramControls {
  readonly accelerate: boolean;
  readonly brakeOrReverse: boolean;
  readonly emergencyBrake: boolean;
  readonly doorsOpen?: boolean;
  readonly passengerCount?: number;
  readonly speedLimitKmh?: number;
  readonly inSwitchOrCurveZone?: boolean;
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
  readonly emptyMassKg: number;
  readonly passengerMassKg: number;
  readonly maxTractionForceN: number;
  readonly maxServiceBrakeForceN: number;
  readonly magneticTrackBrakeForceN: number;
  readonly rollingResistanceCoeff: number;
  readonly aeroDragFactor: number;
  readonly controllerRampUpRate: number;
  readonly controllerBrakeRampRate: number;
  readonly controllerReleaseRate: number;
  readonly standardSpeedLimitKmh: number;
  readonly switchCurveSpeedLimitKmh: number;
  readonly sharpCurveRadiusMeters: number;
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
  emptyMassKg: 33000, // Stadler Tango NF2 tare mass (~33 t)
  passengerMassKg: 75,
  maxTractionForceN: 52000,
  maxServiceBrakeForceN: 68000,
  magneticTrackBrakeForceN: 62000,
  rollingResistanceCoeff: 0.008,
  aeroDragFactor: 2.57,
  controllerRampUpRate: 2.6,
  controllerBrakeRampRate: 4.5,
  controllerReleaseRate: 3.0,
  standardSpeedLimitKmh: 50,
  switchCurveSpeedLimitKmh: 15,
  sharpCurveRadiusMeters: 45,
};

export const DEFAULT_PASSENGER_COUNT = 28;

export function createInitialTramState(
  startDistance: number,
  passengerCount = DEFAULT_PASSENGER_COUNT
): TramState {
  return {
    distance: startDistance,
    speed: 0,
    throttle: 0,
    controller: 0,
    acceleration: 0,
    jerk: 0,
    passengerCount,
    comfort: 100,
    speedLimitKmh: DEFAULT_TRAM_CONFIG.standardSpeedLimitKmh,
    overspeed: false,
    magneticBrakeActive: false,
    braking: false,
    emergencyBrake: false,
  };
}

export interface TramMotionStep {
  readonly speed: number;
  readonly throttle: number;
  readonly controller: number;
  readonly acceleration: number;
  readonly jerk: number;
  readonly passengerCount: number;
  readonly comfort: number;
  readonly speedLimitKmh: number;
  readonly overspeed: boolean;
  readonly magneticBrakeActive: boolean;
  readonly braking: boolean;
  readonly emergencyBrake: boolean;
}

export function stepTramSpeed(
  currentSpeed: number,
  controls: TramControls,
  clampedDt: number,
  cfg: TramConfig,
  prevController = 0,
  prevAcceleration = 0,
  prevComfort = 100
): TramMotionStep {
  const passengerCount = Math.max(0, Math.round(controls.passengerCount ?? DEFAULT_PASSENGER_COUNT));
  const totalMassKg = Math.max(10000, cfg.emptyMassKg + passengerCount * cfg.passengerMassKg);
  const speedLimitKmh =
    controls.speedLimitKmh ??
    (controls.inSwitchOrCurveZone ? cfg.switchCurveSpeedLimitKmh : cfg.standardSpeedLimitKmh);

  let speed = currentSpeed;
  let controller = prevController;
  let braking = false;
  const emergency = controls.emergencyBrake;
  let magneticBrakeActive = false;

  // 1. Update tram controller lever (-1..+1)
  if (emergency) {
    controller = -1;
    magneticBrakeActive = true;
    braking = Math.abs(speed) > 0.01;
  } else if (controls.doorsOpen) {
    // Door-open traction interlock: block positive drive, apply service brake if rolling
    if (Math.abs(speed) > 0.01) {
      controller = -0.8;
      braking = true;
    } else {
      controller = 0;
    }
  } else if (controls.accelerate && !controls.brakeOrReverse) {
    if (speed < -0.05) {
      braking = true;
      controller = Math.min(1, Math.max(0.25, controller + cfg.controllerBrakeRampRate * clampedDt));
    } else {
      if (controller < 0) {
        controller = 0;
      }
      controller = Math.min(1, controller + cfg.controllerRampUpRate * clampedDt);
    }
  } else if (controls.brakeOrReverse && !controls.accelerate) {
    if (speed > 0.005) {
      braking = true;
      if (controller > 0) {
        controller = 0;
      }
      controller = Math.max(-1, controller - cfg.controllerBrakeRampRate * clampedDt);
    } else {
      if (controller > 0) {
        controller = 0;
      }
      controller = Math.max(-0.45, controller - cfg.controllerRampUpRate * 0.75 * clampedDt);
    }
  } else {
    // Coasting: smoothly center controller lever back to 0
    const step = cfg.controllerReleaseRate * clampedDt;
    if (Math.abs(controller) <= step) {
      controller = 0;
    } else {
      controller -= Math.sign(controller) * step;
    }
  }

  // 2. Compute longitudinal forces & mass inertia (F = m * a)
  const rollingForce = totalMassKg * 9.81 * cfg.rollingResistanceCoeff;
  const aeroForce = cfg.aeroDragFactor * speed * speed;
  const resistanceForce = rollingForce + aeroForce;

  if (emergency) {
    const totalBrakeForce =
      cfg.maxServiceBrakeForceN + cfg.magneticTrackBrakeForceN + resistanceForce;
    const decel = totalBrakeForce / totalMassKg;
    if (Math.abs(speed) <= decel * clampedDt) {
      speed = 0;
    } else {
      speed -= Math.sign(speed) * decel * clampedDt;
    }
  } else if (controls.doorsOpen) {
    if (Math.abs(speed) > 0.01) {
      const decel = (cfg.maxServiceBrakeForceN * 0.8 + resistanceForce) / totalMassKg;
      if (Math.abs(speed) <= decel * clampedDt) {
        speed = 0;
      } else {
        speed -= Math.sign(speed) * decel * clampedDt;
      }
    } else {
      speed = 0;
    }
  } else if (controls.accelerate && !controls.brakeOrReverse) {
    if (speed < -0.05) {
      const decel = (cfg.maxServiceBrakeForceN * Math.max(0.3, controller) + resistanceForce) / totalMassKg;
      speed = Math.min(0, speed + decel * clampedDt);
    } else {
      const netForce = controller * cfg.maxTractionForceN - resistanceForce;
      const accel = netForce / totalMassKg;
      speed = Math.max(0, Math.min(cfg.maxForwardSpeed, speed + accel * clampedDt));
    }
  } else if (controls.brakeOrReverse && !controls.accelerate) {
    if (speed > 0.005) {
      const brakeLevel = Math.max(0.15, Math.abs(controller));
      const decel = (brakeLevel * cfg.maxServiceBrakeForceN + resistanceForce) / totalMassKg;
      speed = Math.max(0, speed - decel * clampedDt);
    } else {
      const revEffort = Math.max(0.15, Math.abs(controller));
      const revForce = revEffort * cfg.maxTractionForceN * 0.55 - resistanceForce;
      const revAccel = Math.max(0.1, revForce / totalMassKg);
      speed = Math.max(-cfg.maxReverseSpeed, speed - revAccel * clampedDt);
    }
  } else {
    // Coasting resistance deceleration
    if (Math.abs(speed) > 0.001) {
      const decel = resistanceForce / totalMassKg;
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

  // 3. Longitudinal acceleration, jerk, speed limit & passenger comfort (0..100%)
  const actualAccel = (speed - currentSpeed) / clampedDt;
  const jerk = Math.abs(actualAccel - prevAcceleration) / clampedDt;
  const speedKmh = Math.abs(speed) * 3.6;
  const overspeed = speedKmh > speedLimitKmh + 1.0;

  let comfort = prevComfort;
  if (overspeed) {
    const excess = speedKmh - speedLimitKmh;
    const rate = speedLimitKmh <= 15 ? 1.8 + excess * 0.45 : 0.8 + excess * 0.25;
    comfort -= rate * clampedDt;
  }
  if (magneticBrakeActive && Math.abs(currentSpeed) > 1.0) {
    comfort -= 9.0 * clampedDt;
  } else if (jerk > 4.5 && Math.abs(currentSpeed) > 0.5) {
    comfort -= Math.min(4.0, (jerk - 4.5) * 0.6) * clampedDt;
  } else if (!overspeed && !magneticBrakeActive && jerk < 2.0 && Math.abs(speed) > 0.5) {
    comfort += 0.35 * clampedDt;
  }
  comfort = Math.max(0, Math.min(100, comfort));

  return {
    speed,
    throttle: controller,
    controller,
    acceleration: actualAccel,
    jerk,
    passengerCount,
    comfort,
    speedLimitKmh,
    overspeed,
    magneticBrakeActive,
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

  const motion = stepTramSpeed(
    state.speed,
    controls,
    clampedDt,
    cfg,
    state.controller,
    state.acceleration,
    state.comfort
  );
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
    controller: motion.controller,
    acceleration: motion.acceleration,
    jerk: motion.jerk,
    passengerCount: motion.passengerCount,
    comfort: motion.comfort,
    speedLimitKmh: motion.speedLimitKmh,
    overspeed: motion.overspeed,
    magneticBrakeActive: motion.magneticBrakeActive,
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
