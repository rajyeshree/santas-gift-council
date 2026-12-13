import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type RevealAnimationPhase = "intro" | "reaching" | "opening" | "revealed";

interface SantaGiftOpening3DProps {
  replayToken: number;
  onPhaseChange: (phase: RevealAnimationPhase) => void;
}

function checkWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export const SantaGiftOpening3D: React.FC<SantaGiftOpening3DProps> = ({
  replayToken,
  onPhaseChange,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported] = useState<boolean>(() => checkWebGLAvailable());
  const phaseRef = useRef<RevealAnimationPhase>("intro");

  const updatePhase = (next: RevealAnimationPhase) => {
    if (phaseRef.current !== next) {
      phaseRef.current = next;
      onPhaseChange(next);
    }
  };

  useEffect(() => {
    if (!webglSupported || !mountRef.current) {
      // Graceful fallback timeline for non-WebGL devices
      updatePhase("intro");
      const t1 = window.setTimeout(() => updatePhase("reaching"), 800);
      const t2 = window.setTimeout(() => updatePhase("opening"), 1800);
      const t3 = window.setTimeout(() => updatePhase("revealed"), 3100);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        window.clearTimeout(t3);
      };
    }

    const container = mountRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x10172b, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 2.35, 6.4);
    camera.lookAt(0, 1.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting: cozy workshop warmth + golden backlight behind Santa
    const hemi = new THREE.HemisphereLight(0x9bb8ff, 0x241711, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe4b5, 1.35);
    keyLight.position.set(3.5, 5.5, 4.5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimHaloLight = new THREE.PointLight(0xffc857, 4.5, 12);
    rimHaloLight.position.set(0, 2.4, -2.0);
    scene.add(rimHaloLight);

    const boxMagicLight = new THREE.PointLight(0xffc857, 0.0, 6);
    boxMagicLight.position.set(0, 0.75, 1.25);
    scene.add(boxMagicLight);

    // Snowy workshop floor
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x1c2540,
      roughness: 0.78,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Helper: 3D Decorated Christmas Tree
    const buildTree = (x: number, z: number, scale: number) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 0.7, 10),
        new THREE.MeshStandardMaterial({ color: 0x4a2b18, roughness: 0.9 })
      );
      trunk.position.y = 0.35;
      tree.add(trunk);

      const pineMat = new THREE.MeshStandardMaterial({ color: 0x194d3b, roughness: 0.85 });
      const tiers = [
        { r: 1.05, h: 1.35, y: 1.15 },
        { r: 0.82, h: 1.15, y: 1.9 },
        { r: 0.56, h: 0.95, y: 2.55 },
      ];
      tiers.forEach((t) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 14), pineMat);
        cone.position.y = t.y;
        cone.castShadow = true;
        tree.add(cone);
      });

      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffc857,
          emissive: 0xffb84d,
          emissiveIntensity: 0.9,
        })
      );
      star.position.y = 3.12;
      tree.add(star);

      const orbColors = [0xe63946, 0xffc857, 0xf28baa, 0x75a9ff];
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const radius = i < 4 ? 0.72 : 0.48;
        const yPos = i < 4 ? 1.15 : 1.95;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 10, 10),
          new THREE.MeshStandardMaterial({
            color: orbColors[i % orbColors.length],
            emissive: orbColors[i % orbColors.length],
            emissiveIntensity: 0.45,
          })
        );
        orb.position.set(Math.cos(angle) * radius, yPos, Math.sin(angle) * radius);
        tree.add(orb);
      }

      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale);
      scene.add(tree);
      return tree;
    };

    buildTree(-2.7, -1.7, 1.08);
    buildTree(2.7, -1.7, 1.05);
    buildTree(-4.1, -0.5, 0.85);
    buildTree(4.1, -0.5, 0.85);

    // =========================================================================
    // ARTICULATED 3D SANTA CLAUS CHARACTER
    // =========================================================================
    const santaRoot = new THREE.Group();
    santaRoot.position.set(0, 0, -0.35);
    scene.add(santaRoot);

    const redCoatMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.6 });
    const whiteFurMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7cbb2, roughness: 0.65 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x1a1a22, roughness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffc857,
      metalness: 0.65,
      roughness: 0.25,
      emissive: 0x332200,
    });

    // Boots & legs
    [-0.28, 0.28].forEach((xPos) => {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.48, 12), beltMat);
      boot.position.set(xPos, 0.24, 0.05);
      boot.castShadow = true;
      santaRoot.add(boot);
    });

    // Articulated Torso Group (bends forward to reach the gift)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.5, 0);
    santaRoot.add(torsoGroup);

    const coatBody = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.68, 1.15, 20), redCoatMat);
    coatBody.position.y = 0.58;
    coatBody.castShadow = true;
    torsoGroup.add(coatBody);

    const coatTrim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.08, 10, 24), whiteFurMat);
    coatTrim.rotation.x = Math.PI / 2;
    coatTrim.position.y = 0.06;
    torsoGroup.add(coatTrim);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.14, 20), beltMat);
    belt.position.y = 0.42;
    torsoGroup.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.06), goldMat);
    buckle.position.set(0, 0.42, 0.6);
    torsoGroup.add(buckle);

    // Articulated Head Group (looks down at gift, then happily up)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.28, 0.02);
    torsoGroup.add(headGroup);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 20), skinMat);
    headSphere.position.y = 0.28;
    headSphere.castShadow = true;
    headGroup.add(headSphere);

    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xe87a7a, roughness: 0.5 })
    );
    nose.position.set(0, 0.27, 0.37);
    headGroup.add(nose);

    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x10172b });
    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), eyeMat);
      eye.position.set(ex, 0.34, 0.34);
      headGroup.add(eye);
    });

    // Fluffy Beard & Mustache
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.5, 16), whiteFurMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, 0.02, 0.24);
    headGroup.add(beard);

    // Santa Hat
    const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.08, 10, 20), whiteFurMat);
    hatRim.rotation.x = Math.PI / 2;
    hatRim.position.set(0, 0.54, 0);
    headGroup.add(hatRim);

    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.62, 16), redCoatMat);
    hatCone.position.set(0.06, 0.82, -0.05);
    hatCone.rotation.z = -0.22;
    headGroup.add(hatCone);

    const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), whiteFurMat);
    pomPom.position.set(0.18, 1.12, -0.08);
    headGroup.add(pomPom);

    // Articulated Arms & Hands (Left and Right)
    const buildArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.56, 1.0, 0.05);
      torsoGroup.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.52, 12), redCoatMat);
      upperArm.position.y = -0.24;
      upperArm.castShadow = true;
      shoulder.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.5, 0);
      shoulder.add(elbow);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.44, 12), redCoatMat);
      forearm.position.y = -0.2;
      elbow.add(forearm);

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.09, 12), whiteFurMat);
      cuff.position.y = -0.4;
      elbow.add(cuff);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), whiteFurMat);
      hand.position.y = -0.5;
      elbow.add(hand);

      return { shoulder, elbow };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);

    // =========================================================================
    // 3D WRAPPED GIFT BOX WITH HINGED LID IN FRONT OF SANTA
    // =========================================================================
    const giftGroup = new THREE.Group();
    giftGroup.position.set(0, 0, 1.25);
    scene.add(giftGroup);

    const boxBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.76, 1.18), redCoatMat);
    boxBase.position.y = 0.38;
    boxBase.castShadow = true;
    boxBase.receiveShadow = true;
    giftGroup.add(boxBase);

    // Gold Ribbons on Base
    const ribbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.77, 1.2), goldMat);
    ribbonZ.position.y = 0.385;
    giftGroup.add(ribbonZ);
    const ribbonX = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.77, 0.22), goldMat);
    ribbonX.position.y = 0.385;
    giftGroup.add(ribbonX);

    // Hinged Lid Pivot at rear top edge (y=0.76, z=-0.6)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.76, -0.6);
    giftGroup.add(lidPivot);

    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.2, 1.26), redCoatMat);
    lidMesh.position.set(0, 0.1, 0.6);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);

    const lidRibZ = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 1.28), goldMat);
    lidRibZ.position.set(0, 0.1, 0.6);
    lidPivot.add(lidRibZ);
    const lidRibX = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.22, 0.24), goldMat);
    lidRibX.position.set(0, 0.1, 0.6);
    lidPivot.add(lidRibX);

    // 3D Bow Loops on Lid
    [-0.14, 0.14].forEach((bx) => {
      const bowLoop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), goldMat);
      bowLoop.position.set(bx, 0.28, 0.6);
      bowLoop.rotation.y = bx > 0 ? -0.4 : 0.4;
      lidPivot.add(bowLoop);
    });

    // =========================================================================
    // 3D MAGICAL SPARKLES & GENTLE SNOWFALL PARTICLES
    // =========================================================================
    const sparkleCount = 90;
    const sparklePos = new Float32Array(sparkleCount * 3);
    for (let i = 0; i < sparkleCount; i++) {
      sparklePos[i * 3] = (Math.random() - 0.5) * 1.1;
      sparklePos[i * 3 + 1] = 0.5 + Math.random() * 1.4;
      sparklePos[i * 3 + 2] = 1.25 + (Math.random() - 0.5) * 1.1;
    }
    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute("position", new THREE.BufferAttribute(sparklePos, 3));
    const sparkleMat = new THREE.PointsMaterial({
      color: 0xffc857,
      size: 0.09,
      transparent: true,
      opacity: 0,
    });
    const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
    scene.add(sparklePoints);

    // Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // =========================================================================
    // ANIMATION LOOP (Tied cleanly to replayToken)
    // =========================================================================
    const startTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const elapsed = (now - startTime) / 1000;

      // Determine phase & animate articulated bones
      if (elapsed < 0.9) {
        updatePhase("intro");
        // Subtle idle stance looking warmly forward
        torsoGroup.rotation.x = THREE.MathUtils.lerp(torsoGroup.rotation.x, 0.04, 0.1);
        headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, 0.08, 0.1);
        leftArm.shoulder.rotation.set(-0.2, 0, 0.25);
        leftArm.elbow.rotation.set(-0.4, 0, 0);
        rightArm.shoulder.rotation.set(-0.2, 0, -0.25);
        rightArm.elbow.rotation.set(-0.4, 0, 0);
        lidPivot.rotation.x = 0;
        boxMagicLight.intensity = 0;
        sparkleMat.opacity = 0;
      } else if (elapsed < 2.2) {
        updatePhase("reaching");
        const p = Math.min(1, (elapsed - 0.9) / 1.1);
        // Santa bends toward box & physically extends arms/hands to grip the lid sides
        torsoGroup.rotation.x = THREE.MathUtils.lerp(0.04, 0.28, p);
        headGroup.rotation.x = THREE.MathUtils.lerp(0.08, 0.35, p);

        leftArm.shoulder.rotation.x = THREE.MathUtils.lerp(-0.2, -1.05, p);
        leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(0.25, -0.14, p);
        leftArm.elbow.rotation.x = THREE.MathUtils.lerp(-0.4, -0.35, p);

        rightArm.shoulder.rotation.x = THREE.MathUtils.lerp(-0.2, -1.05, p);
        rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(-0.25, 0.14, p);
        rightArm.elbow.rotation.x = THREE.MathUtils.lerp(-0.4, -0.35, p);
      } else if (elapsed < 3.7) {
        updatePhase("opening");
        const p = Math.min(1, (elapsed - 2.2) / 1.3);
        const eased = 1 - Math.pow(1 - p, 3);

        // Santa's hands lift the 3D lid backward as it swings open!
        lidPivot.rotation.x = THREE.MathUtils.lerp(0, -1.88, eased);
        torsoGroup.rotation.x = THREE.MathUtils.lerp(0.28, 0.08, eased);
        headGroup.rotation.x = THREE.MathUtils.lerp(0.35, 0.05, eased);

        leftArm.shoulder.rotation.x = THREE.MathUtils.lerp(-1.05, -2.05, eased);
        leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(-0.14, 0.38, eased);
        leftArm.elbow.rotation.x = THREE.MathUtils.lerp(-0.35, -0.2, eased);

        rightArm.shoulder.rotation.x = THREE.MathUtils.lerp(-1.05, -2.05, eased);
        rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(0.14, -0.38, eased);
        rightArm.elbow.rotation.x = THREE.MathUtils.lerp(-0.35, -0.2, eased);

        boxMagicLight.intensity = eased * 5.2;
        sparkleMat.opacity = Math.sin(p * Math.PI) * 0.95;

        // Rising golden sparkles from inside the box
        const posArr = sparkleGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < sparkleCount; i++) {
          posArr[i * 3 + 1] += 0.025;
          if (posArr[i * 3 + 1] > 2.8) posArr[i * 3 + 1] = 0.65;
        }
        sparkleGeo.attributes.position.needsUpdate = true;
      } else {
        updatePhase("revealed");
        // Camera smoothly zooms closer toward the opened present & gift
        camera.position.lerp(new THREE.Vector3(0, 2.05, 5.25), 0.04);
        camera.lookAt(0, 1.25, 0.6);

        // Santa reacts happily with gentle joyful wave
        const wave = Math.sin((elapsed - 3.7) * 3.0) * 0.12;
        torsoGroup.rotation.x = THREE.MathUtils.lerp(torsoGroup.rotation.x, 0.0, 0.06);
        headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, -0.04, 0.06);
        headGroup.rotation.y = Math.sin((elapsed - 3.7) * 1.6) * 0.08;

        leftArm.shoulder.rotation.x = -2.1 + wave;
        leftArm.shoulder.rotation.z = 0.45;
        rightArm.shoulder.rotation.x = -2.1 - wave;
        rightArm.shoulder.rotation.z = -0.45;

        lidPivot.rotation.x = -1.88;
        boxMagicLight.intensity = 3.8 + Math.sin(elapsed * 3) * 0.6;
        sparkleMat.opacity = 0.45;

        const posArr = sparkleGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < sparkleCount; i++) {
          posArr[i * 3 + 1] += 0.012;
          if (posArr[i * 3 + 1] > 3.1) posArr[i * 3 + 1] = 0.7;
        }
        sparkleGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [replayToken, webglSupported]);

  if (!webglSupported) {
    return (
      <div className="flex h-[340px] w-full flex-col items-center justify-center rounded-3xl border border-[#FFC857]/30 bg-[#10172B]/80 p-6 text-center sm:h-[420px]">
        <img
          src="/images/santa-village.jpg"
          alt="Santa Claus presenting the winning gift"
          className="h-44 w-44 rounded-full border-2 border-[#FFC857] object-cover shadow-2xl"
        />
        <p className="mt-3 text-xs text-[#FFC857]">
          Santa&apos;s Workshop Reveal (2D fallback mode)
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Santa opening the selected Christmas gift"
      className="h-[340px] w-full overflow-hidden rounded-3xl sm:h-[430px]"
    />
  );
};
