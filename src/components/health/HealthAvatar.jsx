import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useAnimations, useFBX, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils";

// Separate query string isolates HealthAvatar's useGLTF cache from the Home screen Avatar (which mutates its shared skeleton with Typing.fbx)
const MODEL_PATH = "/models/667dba0aa357b441c20c6776.glb?health=1";
const BACKPACK_PATH = "/models/backpack.glb";
const IDLE_PATH = "/animations/Idle.glb";
const RUN_PATH = "/animations/Run.glb";
const WALK_PATH = "/animations/Walk.glb";
const CLIMB_PATH = "/animations/Climb.fbx";

function normalizeClip(clip, name, { isMixamoFbx = false } = {}) {
  const cloned = clip.clone();
  cloned.name = name;

  const keptTracks = [];
  for (const track of cloned.tracks) {
    // Strip Mixamo prefixes so Mixamo FBX tracks bind cleanly to Ready Player Me bones
    track.name = track.name.replace(/^mixamorig:?/i, "");

    // Drop scale tracks (Mixamo FBX sometimes exports cm-scale keyframes)
    if (track.name.endsWith(".scale")) continue;

    if (track.name === "Hips.position" || track.name === "Armature.position") {
      const vals = track.values;
      if (vals.length >= 3) {
        if (isMixamoFbx) {
          // Convert Mixamo cm -> meters (if values are in cm) and preserve the climb-to-top Y & Z arc
          const unitScale = Math.abs(vals[1]) > 10 ? 0.01 : 1;
          const x0 = vals[0] * unitScale;
          const y0 = vals[1] * unitScale;
          const z0 = vals[2] * unitScale;
          for (let i = 0; i < vals.length; i += 3) {
            vals[i] = (vals[i] * unitScale - x0) * 0.5;
            // Gentle vertical rise while the boulder scrolls down beneath him
            vals[i + 1] = 0.96 + (vals[i + 1] * unitScale - y0) * 0.35;
            // Forward mantle pull onto the summit of the rock
            vals[i + 2] = (vals[i + 2] * unitScale - z0) * 0.6;
          }
        } else {
          // For GLB locomotion loops (Idle/Run/Walk), keep vertical bounce and zero horizontal drift
          const x0 = vals[0];
          const z0 = vals[2];
          for (let i = 0; i < vals.length; i += 3) {
            vals[i] = x0;
            vals[i + 2] = z0;
          }
        }
      }
    }
    keptTracks.push(track);
  }
  cloned.tracks = keptTracks;
  return cloned;
}

const RAMP_YAW = 0.25;
const RAMP_SLOPE = 0.24;

/** Real 3D hiking backpack model attached to the avatar's Spine2 bone */
function HikingBackpack() {
  const { scene } = useGLTF(BACKPACK_PATH);
  const packScene = useMemo(() => {
    const cloned = cloneSkeleton(scene);
    cloned.updateMatrixWorld(true);
    // Compute bounding box ONLY over actual meshes (ignoring hidden rig bones)
    const box = new THREE.Box3();
    cloned.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.geometry.computeBoundingBox();
        const meshBox = child.geometry.boundingBox.clone();
        meshBox.applyMatrix4(child.matrixWorld);
        box.union(meshBox);
      }
    });
    const center = new THREE.Vector3();
    box.getCenter(center);
    cloned.position.sub(center);
    return cloned;
  }, [scene]);

  // -Z in Spine2 local space sits squarely behind his back
  return (
    <group position={[0, -0.05, -0.18]} rotation={[0, Math.PI, 0]} scale={0.72}>
      <primitive object={packScene} />
    </group>
  );
}

/** Grassy sloped hillside terrain sized cleanly inside the canvas */
function MountainRamp() {
  return (
    <group position={[0, -1.14, -0.02]} rotation={[0, RAMP_YAW, 0]}>
      {/* Earth/soil hill base */}
      <mesh position={[0, 0.02, 0]} rotation={[0, 0, RAMP_SLOPE]} receiveShadow>
        <boxGeometry args={[1.95, 0.34, 1.15]} />
        <meshStandardMaterial color="#8c7155" roughness={0.96} flatShading />
      </mesh>

      {/* Lush grassy slope top layer */}
      <mesh position={[0, 0.2, 0]} rotation={[0, 0, RAMP_SLOPE]} receiveShadow>
        <boxGeometry args={[1.98, 0.08, 1.18]} />
        <meshStandardMaterial color="#5d874b" roughness={0.95} flatShading />
      </mesh>

      {/* Subtle lighter meadow grass strip */}
      <mesh position={[0, 0.245, 0.02]} rotation={[0, 0, RAMP_SLOPE]}>
        <boxGeometry args={[1.99, 0.015, 0.72]} />
        <meshStandardMaterial color="#6e9959" roughness={0.96} />
      </mesh>

      {/* Worn narrow hiking footpath down the center */}
      <mesh position={[0, 0.255, 0]} rotation={[0, 0, RAMP_SLOPE]}>
        <boxGeometry args={[2.0, 0.012, 0.34]} />
        <meshStandardMaterial color="#b99c79" roughness={0.98} />
      </mesh>
    </group>
  );
}

/** Builds a single unified, organically faceted boulder geometry with a rugged rocky summit */
function createUnifiedBoulderGeometry() {
  const height = 2.6;
  const geom = new THREE.CylinderGeometry(0.58, 0.65, height, 7, 7);
  const pos = geom.attributes.position;
  const halfH = height / 2; // 1.3

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);

    const isTop = y > halfH - 0.05;
    const isBottom = y < -halfH + 0.08;
    const angle = Math.atan2(z, x);

    // Twist rings slightly so vertical cylinder edges break into natural diagonal rock facets
    const twist = isBottom ? 0 : Math.sin(y * 2.7) * 0.18;
    const tx = r > 0.001 ? r * Math.cos(angle + twist) : x;
    const tz = r > 0.001 ? r * Math.sin(angle + twist) : z;

    const noise =
      Math.sin((angle + twist) * 2.9 + y * 3.1) * 0.12 +
      Math.cos((angle + twist) * 4.7 - y * 3.9) * 0.08;

    // Keep the right climbing face (+X) from bulging outward into the climber's shoes
    const clampedNoise = tx > 0.2 ? Math.min(0.01, noise) : noise;
    const radialScale = isTop ? 1 + clampedNoise * 0.45 : 1 + clampedNoise;

    pos.setX(i, tx * radialScale);
    pos.setZ(i, tz * radialScale);

    if (isTop) {
      // Rugged organic rock top (gently bevelled rim, slight rocky undulation instead of a flat table)
      const rimBevel = r > 0.4 ? -0.05 : 0.02;
      const topBump =
        Math.sin(tx * 4.5 + tz * 3.8) * 0.045 +
        Math.cos(tx * 3.2 - tz * 5.1) * 0.03;
      // Slight natural slope down toward the right landing edge so his foot steps naturally onto the rock
      const edgeTaper = tx > 0.2 ? -0.03 : 0.02;
      pos.setY(i, y + rimBevel + topBump + edgeTaper);
    } else if (!isBottom) {
      pos.setY(i, y + Math.sin((angle + twist) * 3.5 + y * 2.8) * 0.1);
    }
  }

  // Shift geometry down so its rugged summit sits around y = +0.68 and base reaches y = -1.92
  geom.translate(0, 0.68 - halfH, 0);
  geom.computeVertexNormals();
  return geom;
}

/** Single-texture outdoor bouldering rock + darker background crag wall synced to the climb */
const BoulderingRock = React.forwardRef(function BoulderingRock(_props, ref) {
  const boulderGeom = useMemo(() => createUnifiedBoulderGeometry(), []);

  return (
    <group ref={ref} position={[-0.56, 0.15, -0.04]} rotation={[0, 0.22, 0]}>
      {/* Taller background crag/cliff face behind the boulder so his high right-hand reach grabs real rock */}
      <mesh position={[-0.08, 0.22, -0.74]} scale={[1.18, 2.2, 0.52]}>
        <dodecahedronGeometry args={[0.88, 1]} />
        <meshStandardMaterial color="#837568" roughness={0.97} flatShading />
      </mesh>
      <mesh position={[0.42, 0.05, -0.78]} scale={[0.72, 1.8, 0.46]}>
        <dodecahedronGeometry args={[0.78, 0]} />
        <meshStandardMaterial color="#8f8072" roughness={0.97} flatShading />
      </mesh>

      {/* Single unified sculpted granite boulder matching the back crag's chunky rock texture */}
      <mesh position={[-0.14, 0, -0.02]} geometry={boulderGeom} receiveShadow>
        <meshStandardMaterial color="#8f8072" roughness={0.97} flatShading />
      </mesh>
    </group>
  );
});

/** Subtle ground shadow disc for Overall & Running */
function GroundDisc({ accent = false }) {
  return (
    <mesh position={[0, -0.96, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.62, 32]} />
      <meshStandardMaterial
        color={accent ? "#d8c3b0" : "#ddd3c4"}
        roughness={0.95}
        transparent
        opacity={0.7}
      />
    </mesh>
  );
}

function HealthAvatarModel({ activity }) {
  const { scene } = useGLTF(MODEL_PATH);
  const { animations: idleAnims } = useGLTF(IDLE_PATH);
  const { animations: runAnims } = useGLTF(RUN_PATH);
  const { animations: walkAnims } = useGLTF(WALK_PATH);
  const { animations: climbAnims } = useFBX(CLIMB_PATH);

  const clonedScene = useMemo(() => {
    const clone = cloneSkeleton(scene);

    // Clone materials ONLY (never replace SkinnedMesh geometry, which breaks bone skinning)
    // and reset every skeleton to its pristine bind pose.
    clone.traverse((child) => {
      if (child.isSkinnedMesh && child.skeleton) {
        child.skeleton.pose();
      }
      if (!child.isMesh || !child.material) return;
      const matName = child.material.name || "";

      if (matName === "Wolf3D_Outfit_Top") {
        const mat = child.material.clone();
        mat.map = null;
        mat.color = new THREE.Color("#7ec4ef");
        mat.roughness = 0.78;
        mat.metalness = 0.02;
        mat.needsUpdate = true;
        child.material = mat;
      } else if (matName === "Wolf3D_Outfit_Bottom") {
        const mat = child.material.clone();
        mat.map = null;
        mat.color = new THREE.Color("#1a1d22");
        mat.roughness = 0.85;
        mat.metalness = 0.02;
        mat.needsUpdate = true;
        child.material = mat;
      } else if (matName === "Wolf3D_Outfit_Footwear") {
        const mat = child.material.clone();
        mat.map = null;
        mat.color = new THREE.Color("#f6f7f9");
        mat.roughness = 0.5;
        mat.metalness = 0.04;
        mat.needsUpdate = true;
        child.material = mat;
      }
    });

    return clone;
  }, [scene]);

  const clips = useMemo(() => {
    const list = [];
    if (idleAnims?.[0]) list.push(normalizeClip(idleAnims[0], "Idle"));
    if (runAnims?.[0]) list.push(normalizeClip(runAnims[0], "Run"));
    if (walkAnims?.[0]) list.push(normalizeClip(walkAnims[0], "Walk"));
    if (climbAnims?.[0]) {
      list.push(normalizeClip(climbAnims[0], "Climb", { isMixamoFbx: true }));
    }
    return list;
  }, [idleAnims, runAnims, walkAnims, climbAnims]);

  const groupRef = useRef();
  const backpackAnchorRef = useRef();
  const boulderRef = useRef();
  const spine2Ref = useRef(null);
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);
  const { actions } = useAnimations(clips, clonedScene);

  useEffect(() => {
    spine2Ref.current = clonedScene.getObjectByName("Spine2") || null;
  }, [clonedScene]);

  // Switch mocap animations cleanly when tab changes (instant on first mount to avoid A-pose flash)
  const hasMountedRef = useRef(false);
  useEffect(() => {
    const targetName =
      activity === "Running"
        ? "Run"
        : activity === "Hiking"
          ? "Walk"
          : activity === "Climbing"
            ? "Climb"
            : "Idle";

    const fadeDuration = hasMountedRef.current ? 0.3 : 0;
    hasMountedRef.current = true;

    Object.entries(actions).forEach(([name, action]) => {
      if (!action) return;
      if (name === targetName) {
        action.reset().fadeIn(fadeDuration).play();
        if (name === "Walk" || name === "Climb") {
          action.timeScale = 0.85;
        } else {
          action.timeScale = 1;
        }
      } else {
        action.fadeOut(fadeDuration);
      }
    });
  }, [activity, actions]);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    const smooth = Math.min(1, delta * 7);

    // Use YXZ order so rotation.y faces the avatar uphill and rotation.x pitches cleanly along the slope
    groupRef.current.rotation.order = "YXZ";

    // Position & orient avatar to match each scene prop
    let targetX = 0;
    let targetY = -0.96;
    let targetZ = 0;
    let targetRotX = 0;
    let targetRotY = 0.1;
    let targetRotZ = 0;

    if (activity === "Running") {
      targetRotY = 0.55; // Clean 3/4 profile to showcase the run stride
    } else if (activity === "Hiking") {
      targetX = 0.02;
      targetY = -0.84;
      targetRotY = Math.PI / 2 + RAMP_YAW; // Facing straight up the grassy hillside
      targetRotX = -RAMP_SLOPE; // Negative X pitches local +Z stride uphill along the slope
    } else if (activity === "Climbing") {
      targetX = 0.36;
      targetY = -1.04;
      targetZ = 0.04;
      targetRotY = -1.28; // Facing left into the boulder so his right side & reach face the camera
    }

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      smooth
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      smooth
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      smooth
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      smooth
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      smooth
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      targetRotZ,
      smooth
    );

    // Scroll the outdoor boulder downward in sync with the Climb animation progress
    if (activity === "Climbing" && boulderRef.current && actions.Climb) {
      const clip = actions.Climb.getClip();
      const duration = clip?.duration || 1;
      const progress = (actions.Climb.time % duration) / duration;
      // 0..0.64: climbing up the vertical rock face
      // 0.64..1.0: hold on top of the summit until the clip immediately restarts at progress=0
      let rockY = -1.36;
      let rockX = -0.44;
      let summitShiftX = -0.36;
      if (progress < 0.64) {
        const tClimb = progress / 0.64;
        rockY = THREE.MathUtils.lerp(0.18, -1.36, tClimb);
        rockX = -0.56;
        summitShiftX = 0;
        if (progress > 0.3) {
          const tRockRight = Math.min(1, (progress - 0.3) / 0.24);
          rockX = THREE.MathUtils.lerp(-0.56, -0.44, tRockRight);
        }
        if (progress > 0.46) {
          const tTop = Math.min(1, (progress - 0.46) / 0.16);
          summitShiftX = -0.36 * tTop;
        }
      }
      boulderRef.current.position.x = rockX;
      boulderRef.current.position.y = rockY;
      groupRef.current.position.x = 0.48 + summitShiftX;
    }

    // Sync the hiking backpack directly to his live Spine2 bone every frame
    if (activity === "Hiking" && backpackAnchorRef.current && spine2Ref.current) {
      groupRef.current.updateMatrixWorld(true);
      spine2Ref.current.getWorldPosition(tempPos);
      spine2Ref.current.getWorldQuaternion(tempQuat);
      backpackAnchorRef.current.position.copy(tempPos);
      backpackAnchorRef.current.quaternion.copy(tempQuat);
    }
  });

  return (
    <>
      <group ref={groupRef} position={[0, -0.96, 0]} scale={0.96}>
        <primitive object={clonedScene} />
      </group>

      {activity === "Hiking" && (
        <group ref={backpackAnchorRef}>
          <HikingBackpack />
        </group>
      )}
      {activity === "Hiking" && <MountainRamp />}
      {activity === "Climbing" && <BoulderingRock ref={boulderRef} />}
      {(activity === "Overall" || activity === "Running") && (
        <GroundDisc accent={activity === "Running"} />
      )}
    </>
  );
}

export default function HealthAvatar({ activity = "Overall" }) {
  return (
    <div
      className="health-avatar-stage"
      aria-label={`3D avatar ${activity.toLowerCase()}`}
    >
      <Canvas
        camera={{ position: [0, 0.15, 4.15], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.15} color="#fff7ec" />
        <directionalLight position={[-2.5, 2, -2]} intensity={0.45} color="#e8d8c8" />
        <Suspense fallback={null}>
          <HealthAvatarModel activity={activity} />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_PATH);
useGLTF.preload(BACKPACK_PATH);
useGLTF.preload(IDLE_PATH);
useGLTF.preload(RUN_PATH);
useGLTF.preload(WALK_PATH);
