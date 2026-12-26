// Pure geometry helpers for outlines given in geographic coordinates on a
// sphere. No React, no WebGL: everything here is math and is exercised by sphericalPatch.test.js in plain Node.
//
// Outlines are arrays of [longitude, latitude] pairs in degrees, longitude
// growing east and latitude growing north, so the data reads like an atlas.

import * as THREE from 'three'

const DEG = Math.PI / 180

/** Largest angular radius an outline may span, in radians (~75°). */
export const MAX_PATCH_ANGLE = 1.31

/** Unit vector for a geographic coordinate. +Y is north, +Z is longitude 0. */
export function latLonToVector3(longitude, latitude) {
  const lat = latitude * DEG
  const lon = longitude * DEG
  const cosLat = Math.cos(lat)
  return new THREE.Vector3(cosLat * Math.sin(lon), Math.sin(lat), cosLat * Math.cos(lon))
}

export function outlineToVectors(outline) {
  return outline.map(([longitude, latitude]) => latLonToVector3(longitude, latitude))
}

/** Normalized average of unit vectors — the visual centre of a patch. */
export function averageDirection(vectors) {
  const centre = new THREE.Vector3()
  vectors.forEach((vector) => centre.add(vector))
  if (centre.lengthSq() === 0) {
    throw new Error('Cannot average opposing directions')
  }
  return centre.normalize()
}

/** Angle, in radians, between the centre and the farthest vertex. */
export function maxAngularRadius(vectors, centre = averageDirection(vectors)) {
  return vectors.reduce((largest, vector) => Math.max(largest, centre.angleTo(vector)), 0)
}

function tangentBasis(normal) {
  const reference = Math.abs(normal.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)
  const u = reference.clone().cross(normal).normalize()
  const v = normal.clone().cross(u).normalize()
  return { u, v }
}

/** Circular outline around a point — polar caps and round islands. */
export function circleOutline(longitude, latitude, angularRadius, segments = 48) {
  return ellipseOutline(longitude, latitude, angularRadius * 2, angularRadius * 2, 0, segments)
}

/**
 * Elliptical outline around a point, sized by its extent in degrees and turned
 * by `rotation` degrees (0 points north). Good enough for islands, which read
 * as shape and placement long before they read as coastline.
 */
export function ellipseOutline(longitude, latitude, length, width, rotation = 0, segments = 24) {
  const centre = latLonToVector3(longitude, latitude)
  const { u, v } = tangentBasis(centre)
  const halfLength = Math.tan((length / 2) * DEG)
  const halfWidth = Math.tan((width / 2) * DEG)
  const angle = rotation * DEG
  const outline = []

  for (let step = 0; step < segments; step++) {
    const t = (step / segments) * Math.PI * 2
    const along = Math.cos(t) * halfLength
    const across = Math.sin(t) * halfWidth
    const x = across * Math.cos(angle) + along * Math.sin(angle)
    const y = along * Math.cos(angle) - across * Math.sin(angle)
    const point = centre.clone().addScaledVector(u, x).addScaledVector(v, y).normalize()
    const lat = Math.asin(point.y) / DEG
    const lon = Math.atan2(point.x, point.z) / DEG
    outline.push([lon, lat])
  }

  return outline
}
