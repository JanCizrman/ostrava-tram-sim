import * as THREE from 'three';

export type BuildingFacadeStyle = 'historic' | 'panelak' | 'modern' | 'industrial';

export interface FacadeShaderHandle {
  readonly nightUniform: { value: number };
}

/**
 * Attaches a PBR-aware architectural facade shader via `onBeforeCompile` so that
 * real CC0 plaster/brick diffuse, normal, and roughness maps remain active on wall
 * surfaces while crisp reflective windows, mullions, sills, ground-floor stone plinths,
 * shopfront parters, and randomized night apartment lighting render at full resolution
 * in both day and night modes with zero extra draw calls.
 */
export function applyBuildingFacadeShader(
  material: THREE.MeshStandardMaterial,
  style: BuildingFacadeStyle,
  sharedNightUniform: { value: number }
): void {
  const styleId =
    style === 'historic' ? 0 : style === 'panelak' ? 1 : style === 'modern' ? 2 : 3;

  material.customProgramCacheKey = () => `ostrava-facade-v2-${style}`;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNightFactor = sharedNightUniform;
    shader.uniforms.uFacadeStyle = { value: styleId };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec3 aBuildingMeta;
varying vec3 vFacadeMeta;
varying vec2 vFacadeMeters;`
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
vFacadeMeta = aBuildingMeta;
vFacadeMeters = vec2(uv.x * 12.0, uv.y * 12.8);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uNightFactor;
uniform int uFacadeStyle;
varying vec3 vFacadeMeta;
varying vec2 vFacadeMeters;

float facadeHash(vec2 p) {
  // Trig-free hash immune to GPU sin() precision drift at large coordinates
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

struct FacadeSample {
  float isGlass;
  float isFrame;
  float isPlinth;
  float isSill;
  float isLoggia;
  float isJoint;
  float litWeight;
  float tintSeed;
  vec3 glassColor;
  vec3 trimColor;
};

FacadeSample evalFacade(vec2 m, vec3 meta, int styleId) {
  FacadeSample res;
  res.isGlass = 0.0;
  res.isFrame = 0.0;
  res.isPlinth = 0.0;
  res.isSill = 0.0;
  res.isLoggia = 0.0;
  res.isJoint = 0.0;
  res.litWeight = 0.0;
  res.tintSeed = 0.0;
  res.glassColor = vec3(0.032, 0.052, 0.082);
  res.trimColor = vec3(0.55, 0.56, 0.58);

  // Quantize interpolated vertex attributes back to exact per-building values so
  // GPU barycentric ULP jitter never flips window lighting pixels across thresholds.
  float qMetaX = floor(meta.x * 10.0 + 0.5) * 0.1;
  float bHeight = max(3.4, qMetaX);
  float bSeed = floor(meta.y * 1000.0 + 0.5) * 0.001;
  float bVar = floor(meta.z + 0.5);

  float x = m.x;
  float y = max(0.0, m.y);

  // Skip architectural openings on roof parapets/attics/penthouses (negative/flagged or above roofline)
  if (qMetaX <= 0.5) {
    return res;
  }

  // Ground-floor stone/concrete plinth (sokl): 0.0 .. 0.68 m
  float plinthH = styleId == 2 ? 0.42 : 0.68;
  if (y < plinthH) {
    res.isPlinth = 1.0;
    // Ashlar block joints in plinth
    float bx = fract(x / 0.95);
    float by = fract(y / 0.34);
    if (bx < 0.025 || by < 0.06) {
      res.isJoint = 0.65;
    }
    if (y > plinthH - 0.07) {
      res.isSill = 0.7;
    }
    return res;
  }

  // Keep top 0.55 m under roofline solid for cornice/eave
  if (y > bHeight - 0.55) {
    if (y > bHeight - 0.28) {
      res.isSill = 0.55;
    }
    return res;
  }

  // Ground-floor parter (shopfronts & doors) for multi-storey urban buildings
  bool hasParter = (styleId != 3) && (bHeight >= 6.4) && (y < 3.45);
  if (hasParter) {
    float bayW = styleId == 1 ? 3.2 : 3.4;
    float colIdx = floor(x / bayW);
    float u = fract(x / bayW);
    float v = (y - plinthH) / (3.45 - plinthH);

    // Cornice stringcourse separating ground floor from upper stories
    if (y > 3.26) {
      res.isSill = 0.85;
      res.trimColor = styleId == 0 ? vec3(0.70, 0.66, 0.58) : vec3(0.56, 0.58, 0.62);
      return res;
    }

    float bayHash = facadeHash(vec2(colIdx + bSeed * 23.0, 9.0 + bVar * 7.0));
    bool isDoorBay = fract(colIdx * 0.25 + bSeed * 3.0) < 0.26;
    if (isDoorBay) {
      // Recessed residential/shop entrance door + transom
      if (u > 0.30 && u < 0.70 && v < 0.82) {
        if (u < 0.34 || u > 0.66 || v > 0.76) {
          res.isFrame = 1.0;
          res.trimColor = vec3(0.20, 0.22, 0.25);
        } else if (v > 0.54) {
          res.isGlass = 1.0;
          res.glassColor = vec3(0.045, 0.065, 0.090);
          res.litWeight = 0.65;
        } else {
          res.isFrame = 1.0;
          res.trimColor = vec3(0.14, 0.12, 0.11);
        }
      }
      return res;
    }

    // Large shopfront display window (výloha)
    if (u > 0.10 && u < 0.90 && v > 0.06 && v < 0.84) {
      if (u < 0.14 || u > 0.86 || v < 0.11 || v > 0.79 || abs(u - 0.5) < 0.016) {
        res.isFrame = 1.0;
        res.trimColor = styleId == 0 ? vec3(0.22, 0.20, 0.18) : vec3(0.25, 0.28, 0.32);
      } else {
        res.isGlass = 1.0;
        res.glassColor = vec3(0.028, 0.048, 0.078);
        res.litWeight = bayHash > 0.32 ? 0.90 : 0.0;
        res.tintSeed = bayHash;
      }
    }
    return res;
  }

  // Upper floors
  float baseY = (styleId != 3 && bHeight >= 6.4) ? 3.45 : plinthH + 0.2;
  float floorH = styleId == 0 ? 3.20 : styleId == 1 ? 2.85 : styleId == 2 ? 3.35 : 4.20;
  float bayW = styleId == 0 ? 2.65 : styleId == 1 ? 3.00 : styleId == 2 ? 2.90 : 3.60;

  float localY = y - baseY;
  if (localY < 0.0) return res;

  float floorIdx = floor(localY / floorH);
  float colIdx = floor(x / bayW);
  float u = fract(x / bayW);
  float v = fract(localY / floorH);

  // Stop partial top floor windows cleanly before roof
  float floorTopY = baseY + (floorIdx + 1.0) * floorH;
  if (floorTopY > bHeight - 0.35) {
    return res;
  }

  float cellHash = facadeHash(vec2(colIdx + bSeed * 41.0, floorIdx + bSeed * 19.0 + 3.0));
  res.tintSeed = cellHash;

  if (styleId == 2) {
    // MODERN: Glass curtain wall with metallic spandrel bands & mullions
    if (v < 0.18 || v > 0.96) {
      res.isFrame = 1.0;
      res.trimColor = vec3(0.32, 0.36, 0.42);
      return res;
    }
    if (u < 0.045 || u > 0.955 || abs(u - 0.5) < 0.018) {
      res.isFrame = 1.0;
      res.trimColor = vec3(0.42, 0.46, 0.52);
      return res;
    }
    res.isGlass = 1.0;
    res.glassColor = mix(vec3(0.035, 0.070, 0.115), vec3(0.055, 0.095, 0.135), cellHash);
    res.litWeight = cellHash > 0.52 ? (0.55 + 0.45 * fract(cellHash * 13.7)) : 0.0;
    return res;
  }

  if (styleId == 3) {
    // INDUSTRIAL: Brick pilasters + tall steel-framed factory multi-pane windows
    if (mod(colIdx, 2.0) < 0.5 && u < 0.08) {
      res.isJoint = 0.45;
    }
    if (u > 0.14 && u < 0.86 && v > 0.20 && v < 0.84) {
      bool gridBar =
        u < 0.18 || u > 0.82 || v < 0.24 || v > 0.80 ||
        abs(u - 0.38) < 0.016 || abs(u - 0.62) < 0.016 ||
        abs(v - 0.42) < 0.020 || abs(v - 0.62) < 0.020;
      if (gridBar) {
        res.isFrame = 1.0;
        res.trimColor = vec3(0.18, 0.20, 0.23);
      } else {
        res.isGlass = 1.0;
        res.glassColor = vec3(0.030, 0.045, 0.065);
        res.litWeight = cellHash > 0.62 ? 0.75 : 0.0;
      }
    }
    return res;
  }

  if (styleId == 1) {
    // PANELAK: Prefab panel joints, wide horizontal apartment windows & rhythmic loggias
    if (u < 0.022 || v < 0.025) {
      res.isJoint = 0.55;
    }
    bool isLoggiaCol = mod(colIdx + floor(bSeed * 3.0), 3.0) > 1.5;
    if (isLoggiaCol && u > 0.08 && u < 0.92 && v > 0.05 && v < 0.90) {
      // Balcony balustrade in lower half
      if (v < 0.40) {
        res.isLoggia = 1.0;
        res.trimColor = v > 0.36 ? vec3(0.26, 0.29, 0.33) : vec3(0.46, 0.50, 0.55);
        return res;
      }
      // Recessed upper loggia window
      if (u > 0.16 && u < 0.84 && v > 0.43 && v < 0.84) {
        bool bar = u < 0.20 || u > 0.80 || v < 0.47 || v > 0.80 || abs(u - 0.5) < 0.020;
        if (bar) {
          res.isFrame = 1.0;
          res.trimColor = vec3(0.68, 0.71, 0.75);
        } else {
          res.isGlass = 1.0;
          res.glassColor = vec3(0.025, 0.040, 0.065);
          res.litWeight = cellHash > 0.56 ? (0.60 + 0.40 * fract(cellHash * 17.3)) : 0.0;
        }
        return res;
      }
      // Deep loggia recess shadow around window
      res.isJoint = 0.75;
      return res;
    }

    // Standard panelak window
    if (u > 0.17 && u < 0.83 && v > 0.28 && v < 0.78) {
      bool bar = u < 0.21 || u > 0.79 || v < 0.32 || v > 0.74 || abs(u - 0.5) < 0.018;
      if (bar) {
        res.isFrame = 1.0;
        res.trimColor = vec3(0.72, 0.74, 0.77);
      } else {
        res.isGlass = 1.0;
        res.glassColor = vec3(0.030, 0.050, 0.080);
        res.litWeight = cellHash > 0.54 ? (0.55 + 0.45 * fract(cellHash * 11.9)) : 0.0;
      }
    } else if (u > 0.14 && u < 0.86 && v > 0.22 && v <= 0.28) {
      res.isSill = 0.85;
      res.trimColor = vec3(0.54, 0.57, 0.60);
    }
    return res;
  }

  // HISTORIC (styleId == 0): Classical Ostrava street facades with window frames, sills & mullions
  if (u > 0.23 && u < 0.77 && v > 0.22 && v < 0.82) {
    bool bar =
      u < 0.27 || u > 0.73 || v < 0.26 || v > 0.78 ||
      abs(u - 0.50) < 0.018 || abs(v - 0.56) < 0.016;
    if (bar) {
      res.isFrame = 1.0;
      res.trimColor = bVar > 0.5 ? vec3(0.76, 0.74, 0.69) : vec3(0.32, 0.28, 0.25);
    } else {
      res.isGlass = 1.0;
      // Slight interior curtain/depth variation so windows don't look pasted flat
      float curtain = smoothstep(0.3, 0.7, fract(cellHash * 9.7)) * 0.018;
      res.glassColor = vec3(0.028 + curtain, 0.045 + curtain, 0.072 + curtain * 0.8);
      res.litWeight = cellHash > 0.55 ? (0.55 + 0.45 * fract(cellHash * 19.1)) : 0.0;
    }
  } else if (u > 0.19 && u < 0.81 && v > 0.16 && v <= 0.22) {
    // Window sill (parapet)
    res.isSill = 0.95;
    res.trimColor = vec3(0.68, 0.65, 0.60);
  } else if (u > 0.20 && u < 0.80 && v >= 0.82 && v < 0.87) {
    // Subtle window lintel / shadow overhang
    res.isSill = 0.65;
    res.trimColor = vec3(0.62, 0.58, 0.53);
  }
  return res;
}`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
FacadeSample facade = evalFacade(vFacadeMeters, vFacadeMeta, uFacadeStyle);
if (facade.isPlinth > 0.5) {
  diffuseColor.rgb *= vec3(0.42, 0.43, 0.45);
}
if (facade.isJoint > 0.01) {
  diffuseColor.rgb *= (1.0 - 0.34 * facade.isJoint);
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if (facade.isGlass > 0.5) {
  diffuseColor.rgb = facade.glassColor;
} else if (facade.isFrame > 0.5) {
  diffuseColor.rgb = facade.trimColor;
} else if (facade.isLoggia > 0.5) {
  diffuseColor.rgb = mix(diffuseColor.rgb * 0.72, facade.trimColor, 0.75);
} else if (facade.isSill > 0.01) {
  diffuseColor.rgb = mix(diffuseColor.rgb, facade.trimColor, 0.72 * facade.isSill);
}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
if (facade.isGlass > 0.5) {
  roughnessFactor = uFacadeStyle == 2 ? 0.07 : 0.095;
} else if (facade.isFrame > 0.5) {
  roughnessFactor = 0.45;
} else if (facade.isPlinth > 0.5) {
  roughnessFactor = 0.90;
}`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
if (facade.isGlass > 0.5) {
  metalnessFactor = uFacadeStyle == 2 ? 0.38 : 0.28;
} else if (facade.isFrame > 0.5 && uFacadeStyle >= 2) {
  metalnessFactor = 0.42;
}`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `vec3 geometricWallNormal = normal;
#include <normal_fragment_maps>
if (facade.isGlass > 0.5 || facade.isFrame > 0.5) {
  normal = geometricWallNormal;
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (facade.isGlass > 0.5 && facade.litWeight > 0.01 && uNightFactor > 0.01) {
  float warmPick = fract(facade.tintSeed * 7.31);
  vec3 interiorGlow = warmPick < 0.16
    ? vec3(0.50, 0.74, 0.98)
    : mix(vec3(1.00, 0.64, 0.24), vec3(1.00, 0.80, 0.44), warmPick);
  float glowScale = smoothstep(0.06, 0.85, uNightFactor) * 0.96 * facade.litWeight;
  totalEmissiveRadiance = interiorGlow * glowScale;
} else {
  totalEmissiveRadiance = vec3(0.0);
}`
      );
  };
}
