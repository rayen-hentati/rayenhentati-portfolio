import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Line } from '@react-three/drei';
import * as THREE from 'three';

/** Procedural micro-grain bump texture for matte fabric, leather, and slate */
export function createMicroGrainTexture(baseGray: number, variance: number, repeat = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.min(255, Math.max(0, baseGray + (Math.random() - 0.5) * variance));
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

/** Yellow & Black Diagonal Hazard Stripe Texture for Robot Workcell Perimeter */
export function createHazardStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#111827';
  for (let x = -64; x < 320; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 16, 0);
    ctx.lineTo(x - 16, 64);
    ctx.lineTo(x - 32, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

/** LED Dot-Matrix OLED Pillar Display Texture */
export function createLedMatrixTexture(color = '#22d3ee') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#07131a';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = color;
  for (let x = 14; x < 246; x += 14) {
    for (let y = 14; y < 118; y += 14) {
      ctx.globalAlpha = 0.45 + ((x + y) % 3) * 0.22;
      ctx.fillRect(x, y, 8, 8);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

/** Animated Live ECG Monitor Texture (flips to steady red flatline on E-STOP) */
export function useAnimatedEcgTexture(eStop: boolean) {
  const { canvas, ctx, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const context = c.getContext('2d')!;
    const texture = new THREE.CanvasTexture(c);
    texture.anisotropy = 8;
    return { canvas: c, ctx: context, tex: texture };
  }, []);

  const phaseRef = useRef(0);

  useFrame((_, delta) => {
    if (!eStop) phaseRef.current += delta * 2.4;

    ctx.fillStyle = '#040d10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = eStop ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.15)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }

    ctx.strokeStyle = eStop ? '#ef4444' : '#10b981';
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (eStop) {
      ctx.moveTo(16, 145);
      ctx.lineTo(496, 145);
    } else {
      for (let x = 16; x < 496; x += 8) {
        const u = ((x / 512) * 2.5 + phaseRef.current) % 1;
        let y = 145;
        if (u > 0.35 && u < 0.4) y = 165;
        else if (u >= 0.4 && u < 0.44) y = 62;
        else if (u >= 0.44 && u < 0.49) y = 195;
        else if (u >= 0.49 && u < 0.56) y = 132;
        if (x === 16) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    ctx.fillStyle = eStop ? '#fca5a5' : '#6ee7b7';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(eStop ? 'ALERT // VITALS PAUSED (E-STOP)' : 'HR: 78 BPM   SpO2: 99%', 20, 36);
    tex.needsUpdate = true;
  });

  return tex;
}

/** Animated SCADA HMI Screen Texture (waveforms + bar charts; flatlines red on E-STOP) */
export function useAnimatedHmiTexture(eStop: boolean) {
  const { ctx, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const context = c.getContext('2d')!;
    const texture = new THREE.CanvasTexture(c);
    texture.anisotropy = 8;
    return { ctx: context, tex: texture };
  }, []);

  const phaseRef = useRef(0);

  useFrame((_, delta) => {
    if (!eStop) phaseRef.current += delta * 2.2;

    ctx.fillStyle = '#07141f';
    ctx.fillRect(0, 0, 512, 384);

    // Header
    ctx.fillStyle = eStop ? '#991b1b' : '#0369a1';
    ctx.fillRect(16, 16, 480, 44);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(eStop ? 'SCADA // E-STOP ENGAGED' : 'SCADA // INDUSTRY 4.0 PLC', 28, 45);

    // Top-left live waveform box
    ctx.strokeStyle = eStop ? '#ef4444' : '#22d3ee';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 76, 260, 140);
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 26; x < 270; x += 6) {
      const y = eStop
        ? 146
        : 146 + Math.sin(x * 0.055 + phaseRef.current) * 32 + Math.cos(x * 0.12 - phaseRef.current) * 12;
      if (x === 26) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Right status boxes + bar chart
    ctx.strokeStyle = eStop ? '#ef4444' : '#22d3ee';
    ctx.strokeRect(292, 76, 202, 140);
    ctx.fillStyle = eStop ? '#fca5a5' : '#67e8f9';
    ctx.font = '15px monospace';
    ctx.fillText(eStop ? 'PLC: HALT' : 'PLC: RUN', 306, 108);
    ctx.fillText('MQTT: 200', 306, 138);
    ctx.fillText(eStop ? 'PWR: 0.0kW' : 'PWR: 2.3kW', 306, 168);

    // Bottom bar graph
    ctx.strokeRect(18, 232, 476, 134);
    const barCount = 10;
    for (let i = 0; i < barCount; i++) {
      const h = eStop ? 8 : 30 + Math.abs(Math.sin(phaseRef.current * 0.8 + i * 0.6)) * 75;
      ctx.fillStyle = eStop ? '#ef4444' : i % 2 === 0 ? '#22d3ee' : '#10b981';
      ctx.fillRect(36 + i * 44, 352 - h, 26, h);
    }

    tex.needsUpdate = true;
  });

  return tex;
}

/** Curved Dark Rubber Conduit Cable along CatmullRomCurve3 with Brushed Metallic Entry Collars */
export function CurvedConduitCable({
  points,
  radius = 0.026,
  pulseTrigger = 0,
  pulseColor = '#22d3ee',
}: {
  points: [number, number, number][];
  radius?: number;
  pulseTrigger?: number;
  pulseColor?: string;
}) {
  const { curve, startQuat, endQuat, startPos, endPos } = useMemo(() => {
    const vecs = points.map((p) => new THREE.Vector3(...p));
    const c = new THREE.CatmullRomCurve3(vecs);
    const up = new THREE.Vector3(0, 1, 0);
    const sTan = c.getTangentAt(0).normalize();
    const eTan = c.getTangentAt(1).normalize();
    return {
      curve: c,
      startPos: vecs[0],
      endPos: vecs[vecs.length - 1],
      startQuat: new THREE.Quaternion().setFromUnitVectors(up, sTan),
      endQuat: new THREE.Quaternion().setFromUnitVectors(up, eTan),
    };
  }, [points]);

  const pulseRef = useRef<THREE.Mesh>(null);
  const pulseActive = useRef(0);
  const lastTrigger = useRef(pulseTrigger);

  useEffect(() => {
    if (pulseTrigger !== lastTrigger.current) {
      lastTrigger.current = pulseTrigger;
      pulseActive.current = 0.001;
    }
  }, [pulseTrigger]);

  useFrame((_, delta) => {
    if (!pulseRef.current) return;
    if (pulseActive.current > 0) {
      pulseActive.current += delta * 1.45;
      if (pulseActive.current >= 1) {
        pulseActive.current = 0;
        pulseRef.current.visible = false;
      } else {
        pulseRef.current.visible = true;
        pulseRef.current.position.copy(curve.getPointAt(pulseActive.current));
      }
    } else {
      pulseRef.current.visible = false;
    }
  });

  return (
    <group>
      <mesh castShadow>
        <tubeGeometry args={[curve, 24, radius, 10, false]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={startPos} quaternion={startQuat}>
        <cylinderGeometry args={[radius * 1.55, radius * 1.55, 0.05, 14]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={endPos} quaternion={endQuat}>
        <cylinderGeometry args={[radius * 1.55, radius * 1.55, 0.05, 14]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh ref={pulseRef} visible={false}>
        <sphereGeometry args={[radius * 2.1, 12, 12]} />
        <meshStandardMaterial color={pulseColor} emissive={pulseColor} emissiveIntensity={3.2} />
      </mesh>
    </group>
  );
}

/** Compact ESP32 Breakout PCB Module Mounted on Station Deck */
export function Esp32BreakoutModule({
  position,
  eStop = false,
}: {
  position: [number, number, number];
  eStop?: boolean;
}) {
  return (
    <group position={position}>
      <RoundedBox args={[0.38, 0.06, 0.34]} radius={0.015} smoothness={3} position={[0, 0.03, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.25} />
      </RoundedBox>
      <mesh position={[0, 0.075, 0]} castShadow>
        <boxGeometry args={[0.16, 0.03, 0.16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0.12, 0.07, 0.1]}>
        <sphereGeometry args={[0.018, 10, 10]} />
        <meshStandardMaterial
          color={eStop ? '#ef4444' : '#22d3ee'}
          emissive={eStop ? '#ef4444' : '#22d3ee'}
          emissiveIntensity={2.4}
        />
      </mesh>
    </group>
  );
}

/** Freestanding LED Dot-Matrix OLED Pillar */
export function FreestandingOledPillar({
  position,
  rotationY = 0,
  color = '#22d3ee',
  flash = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
  color?: string;
  flash?: number;
}) {
  const tex = useMemo(() => createLedMatrixTexture(color), [color]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.22, 0.22].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 0.04, 14]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.42, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[0.64, 0.34, 0.08]} radius={0.025} smoothness={4} position={[0, 0.46, 0]} castShadow>
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0.46, 0.044]}>
        <planeGeometry args={[0.54, 0.25]} />
        <meshStandardMaterial
          map={tex}
          emissiveMap={tex}
          emissive={color}
          emissiveIntensity={1.6 + flash * 1.5}
        />
      </mesh>
    </group>
  );
}

/** Pulsing Amber/Orange Nurse & Status Alert Buzzer Dome */
export function AlertBuzzerDome({
  position,
  active = true,
  flash = 0,
  eStop = false,
}: {
  position: [number, number, number];
  active?: boolean;
  flash?: number;
  eStop?: boolean;
}) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!matRef.current) return;
    const t = state.clock.elapsedTime;
    const base = eStop ? 1.8 + Math.sin(t * 10) * 1.2 : active ? 1.5 + Math.sin(t * 2.5) * 0.45 : 0.3;
    matRef.current.emissiveIntensity = base + flash * 1.8;
  });

  const col = eStop ? '#ef4444' : '#f97316';
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.06, 20]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.1, 0.11, 0.12, 20]} />
        <meshStandardMaterial ref={matRef} color={col} emissive={col} emissiveIntensity={1.6} roughness={0.2} />
      </mesh>
    </group>
  );
}

/** Staggered Explodable Station Wrapper with Vertical Dotted Cyan Alignment Guide Lines */
export function ExplodableStationGroup({
  basePos,
  explodeHeight,
  exploded,
  children,
}: {
  basePos: [number, number, number];
  explodeHeight: number;
  exploded: boolean;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const offsetY = useRef(0);
  const guideOpacity = useRef(0);

  useFrame((state, delta) => {
    const hover = exploded ? Math.sin(state.clock.elapsedTime * 1.8 + explodeHeight * 2) * 0.06 : 0;
    const targetY = exploded ? explodeHeight + hover : 0;
    offsetY.current = THREE.MathUtils.damp(offsetY.current, targetY, 5.2, delta);
    guideOpacity.current = THREE.MathUtils.damp(guideOpacity.current, exploded ? 0.65 : 0, 6, delta);
    if (groupRef.current) {
      groupRef.current.position.set(basePos[0], basePos[1] + offsetY.current, basePos[2]);
    }
  });

  const corners: [number, number][] = [
    [-1.6, -1.6],
    [1.6, -1.6],
    [-1.6, 1.6],
    [1.6, 1.6],
  ];

  return (
    <group>
      {/* Vertical Cyan Dotted Alignment Guides when EXPLODE CAD is active */}
      {exploded &&
        corners.map(([cx, cz], idx) => (
          <Line
            key={idx}
            points={[
              [basePos[0] + cx, basePos[1], basePos[2] + cz],
              [basePos[0] + cx, basePos[1] + explodeHeight, basePos[2] + cz],
            ]}
            color="#22d3ee"
            lineWidth={1.5}
            dashed
            dashSize={0.14}
            gapSize={0.1}
            transparent
            opacity={0.75}
          />
        ))}
      <group ref={groupRef} position={basePos}>
        {children}
      </group>
    </group>
  );
}
