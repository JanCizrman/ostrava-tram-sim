import type { ArticulatedPose, Pose2D } from './tramPhysics.ts';

/**
 * Converts tram-local coordinates `(v, u)` into 2D world `(x, z)` coordinates.
 * `v` runs longitudinally from the articulated joint (`v > 0` toward front cab,
 * `v < 0` toward rear section). `u` runs along local `+X` (`u > 0` = left side
 * when facing forward, `u < 0` = right/curb side).
 */
export function tramLocalToWorld(
  pose: ArticulatedPose,
  v: number,
  u: number
): { readonly x: number; readonly z: number; readonly heading: number } {
  let base: Pose2D;
  let localV: number;

  if (v >= 0.8) {
    base = pose.frontSection;
    localV = v - 6.2;
  } else if (v <= -0.8) {
    base = pose.rearSection;
    localV = v + 6.2;
  } else {
    base = pose.joint;
    localV = v;
  }

  const fwdX = Math.sin(base.heading);
  const fwdZ = Math.cos(base.heading);
  const rightX = Math.cos(base.heading);
  const rightZ = -Math.sin(base.heading);

  return {
    x: base.x + fwdX * localV + rightX * u,
    z: base.z + fwdZ * localV + rightZ * u,
    heading: base.heading,
  };
}
