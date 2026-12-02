import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { TexTrackStation } from './stations/TexTrackStation';
import { SignCareStation } from './stations/SignCareStation';
import { RobotCellStation } from './stations/RobotCellStation';
import { ScadaCabinetStation } from './stations/ScadaCabinetStation';
import { CurvedConduitCable, ExplodableStationGroup } from './stations/shared3D';

interface Scene3DProps {
  scrollProgress: number;
  pulseCount: number;
  signPulseCount: number;
  poweredOn: boolean;
  exploded: boolean;
  nightShift: boolean;
  eStop: boolean;
}

/** Procedural micro-grain bump/roughness texture for matte fabric, leather & concrete */
function createMicroGrainTexture(baseGray: number, variance: number, repeat = 4) {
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

/** CAD Wireframe Poster Generator (Spur Gear or 6-Axis Robot Arm Blueprint) */
function createCadBlueprintTexture(variant: 'gear' | 'arm') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f4f6f9';
  ctx.fillRect(0, 0, 512, 360);

  // Blueprint border & title block
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 476, 324);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(320, 286, 174, 56);
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(variant === 'gear' ? 'SOLIDWORKS // SPUR_GEAR' : 'SOLIDWORKS // 6DOF_ARM', 330, 312);
  ctx.font = '10px monospace';
  ctx.fillText('CSWA · RAYEN HENTATI', 330, 330);

  // Fine engineering grid
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 490; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, 336);
    ctx.stroke();
  }
  for (let y = 24; y < 336; y += 24) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(488, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#1e293b';
  if (variant === 'gear') {
    // Gear radial orthographic view + side section
    const cx = 175;
    const cy = 175;
    [34, 62, 92, 108].forEach((r, idx) => {
      ctx.lineWidth = idx === 2 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92);
      ctx.lineTo(cx + Math.cos(a) * 114, cy + Math.sin(a) * 114);
      ctx.stroke();
    }
    // Side section drawing
    ctx.strokeRect(338, 86, 48, 172);
    ctx.strokeRect(322, 132, 80, 80);
  } else {
    // 6-Axis Articulated Robotic Arm CAD Wireframe
    ctx.lineWidth = 2.5;
    ctx.strokeRect(110, 268, 130, 26); // base
    ctx.beginPath();
    ctx.arc(175, 250, 22, 0, Math.PI * 2);
    ctx.stroke();
    // Lower arm
    ctx.beginPath();
    ctx.moveTo(160, 240);
    ctx.lineTo(128, 145);
    ctx.lineTo(156, 135);
    ctx.lineTo(190, 238);
    ctx.stroke();
    // Elbow
    ctx.beginPath();
    ctx.arc(145, 135, 20, 0, Math.PI * 2);
    ctx.stroke();
    // Forearm + gripper
    ctx.beginPath();
    ctx.moveTo(155, 122);
    ctx.lineTo(275, 86);
    ctx.lineTo(284, 110);
    ctx.lineTo(162, 148);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(286, 98, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(298, 88);
    ctx.lineTo(335, 76);
    ctx.moveTo(298, 108);
    ctx.lineTo(335, 120);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

/** Corkboard Texture with Organized Pastel Sticky Notes & Circuit Sketches */
function createCorkboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#b68356';
  ctx.fillRect(0, 0, 512, 360);

  const notes = [
    { x: 36, y: 32, w: 96, h: 92, c: '#fef08a', r: -0.04, t: 'ESP32\nMQTT' },
    { x: 162, y: 26, w: 98, h: 92, c: '#e0f2fe', r: 0.03, t: 'OPENCV\nSCAN' },
    { x: 295, y: 36, w: 92, h: 88, c: '#bbf7d0', r: -0.02, t: 'AI\nMODEL' },
    { x: 405, y: 46, w: 78, h: 80, c: '#fed7aa', r: 0.05, t: 'GII' },
    { x: 44, y: 158, w: 102, h: 96, c: '#fce7f3', r: 0.03, t: 'PID\nCTRL' },
    { x: 184, y: 164, w: 104, h: 98, c: '#fef9c3', r: -0.03, t: 'CSWA\nCAD' },
    { x: 320, y: 152, w: 108, h: 102, c: '#dcfce7', r: 0.02, t: 'IR 4.0\nROBOT' },
  ];
  notes.forEach((n) => {
    ctx.save();
    ctx.translate(n.x + n.w / 2, n.y + n.h / 2);
    ctx.rotate(n.r);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(-n.w / 2 + 4, -n.h / 2 + 4, n.w, n.h);
    ctx.fillStyle = n.c;
    ctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 14px monospace';
    n.t.split('\n').forEach((line, i) => ctx.fillText(line, -n.w / 2 + 12, -n.h / 2 + 32 + i * 22));
    ctx.restore();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

/** Small Circuit Sketch Texture for Right Wall Notes */
function createCircuitSketchTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 160, 180);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 30, 112, 54);
  ctx.beginPath();
  ctx.moveTo(45, 84);
  ctx.lineTo(45, 130);
  ctx.lineTo(115, 130);
  ctx.lineTo(115, 84);
  ctx.stroke();
  ctx.strokeRect(58, 114, 44, 32);
  return new THREE.CanvasTexture(canvas);
}

/** Animated Emerald Screen Texture inside the Retro CRT Monitor (with blinking cursor & MQTT spike) */
function useAnimatedCrtTexture(scrollProgress: number, poweredOn: boolean, pulseCount: number) {
  const { canvas, ctx, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 768;
    const context = c.getContext('2d')!;
    const texture = new THREE.CanvasTexture(c);
    texture.anisotropy = 8;
    return { canvas: c, ctx: context, tex: texture };
  }, []);

  const spikeRef = useRef(0);
  const lastPulse = useRef(pulseCount);
  const accumRef = useRef(1);

  useEffect(() => {
    if (pulseCount !== lastPulse.current) {
      lastPulse.current = pulseCount;
      spikeRef.current = 1;
      accumRef.current = 1;
    }
  }, [pulseCount]);

  useFrame((state, delta) => {
    if (scrollProgress > 0.35 && spikeRef.current <= 0) return;

    const dt = Math.min(delta, 0.05);
    spikeRef.current = Math.max(0, spikeRef.current - dt * 1.25);
    accumRef.current += dt;
    if (accumRef.current < 0.04) return;
    accumRef.current = 0;

    const t = state.clock.elapsedTime;
    const cursorChar = Math.floor(t * 2.2) % 2 === 0 ? '_' : ' ';

    ctx.fillStyle = '#07140e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
    for (let y = 0; y < 768; y += 5) {
      ctx.fillRect(0, y, 1024, 2);
    }

    ctx.fillStyle = '#059669';
    ctx.fillRect(42, 40, 940, 56);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = 'bold 25px monospace';
    ctx.fillText('RAYEN@ENETCOM-GII:~/DIGITAL_TWIN', 64, 77);

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.32)';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 118, 940, 608);

    const cmdProgress = THREE.MathUtils.clamp((scrollProgress - 0.03) / 0.2, 0, 1);
    const fullCmd = './launch_industry4 --mqtt --ai --cad';
    const typedLen = Math.floor(fullCmd.length * Math.min(1, 0.35 + cmdProgress * 0.85));

    ctx.font = 'bold 28px monospace';
    ctx.fillStyle = '#34d399';
    ctx.fillText(`$ ${fullCmd.slice(0, typedLen)}${cursorChar}`, 68, 190);

    if (cmdProgress > 0.18 || poweredOn) {
      ctx.font = '23px monospace';
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('[OK] TEXTRACK IOT : ESP32 + MQTT + OPENCV', 68, 260);
    }
    if (cmdProgress > 0.42) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('[OK] SIGNCARE AI  : SIGN RECOGNITION + ECG', 68, 315);
    }
    if (cmdProgress > 0.65) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('[OK] ROBOTICS     : 6-AXIS KINEMATICS & PLC', 68, 370);
    }
    if (spikeRef.current > 0.05) {
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('[RX] MQTT PACKET TELEMETRY BURST ACK', 68, 415);
    }
    if (cmdProgress > 0.85) {
      ctx.fillStyle = '#00f0ff';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('>> ENTERING 3D INDUSTRY WORKCELL...', 68, 465);
    }

    ctx.strokeStyle = spikeRef.current > 0.15 ? '#22d3ee' : '#34d399';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(68, 605);
    for (let x = 68; x < 940; x += 20) {
      const amp = (cmdProgress > 0.45 ? 54 : 24) + spikeRef.current * 44;
      const y = 605 + Math.sin(x * 0.045 + t * 4.2 + scrollProgress * 20) * amp;
      ctx.lineTo(x, y);
    }
    ctx.stroke();

    tex.needsUpdate = true;
  });

  return tex;
}

/** Photo-Matched Stylized 3D Character (Matte Charcoal Blazer, Sculpted Side-Parted Hair, Relaxed Hands on Keyboard & Mouse) */
function SeatedPhotoMatchedPerson() {
  const headGroupRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Natural calm breathing + subtle CRT glance
    if (headGroupRef.current) {
      headGroupRef.current.rotation.y = -0.32 + Math.sin(t * 0.45) * 0.035;
      headGroupRef.current.rotation.x = Math.sin(t * 0.65) * 0.018;
    }
    if (torsoRef.current) {
      torsoRef.current.position.y = 0.36 + Math.sin(t * 1.55) * 0.005;
    }
  });

  const blazerMat = (
    <meshStandardMaterial color="#323741" roughness={0.86} metalness={0.04} />
  );
  const trousersMat = (
    <meshStandardMaterial color="#181c24" roughness={0.88} metalness={0.04} />
  );
  const skinMat = <meshStandardMaterial color="#e8b494" roughness={0.62} metalness={0.02} />;
  const hairMat = <meshStandardMaterial color="#232022" roughness={0.78} metalness={0.05} />;

  return (
    <group position={[0, 0.45, -0.02]}>
      {/* Seated Pelvis & Thighs in Dark Trousers */}
      <RoundedBox args={[0.38, 0.16, 0.34]} radius={0.06} smoothness={4} position={[0, 0.06, 0]} castShadow>
        {trousersMat}
      </RoundedBox>
      {/* Left & Right Thighs Extending Forward */}
      {[-0.11, 0.11].map((x) => (
        <group key={x} position={[x, 0.06, -0.22]}>
          <mesh rotation={[Math.PI / 2 - 0.08, 0, 0]} castShadow>
            <capsuleGeometry args={[0.082, 0.28, 10, 18]} />
            {trousersMat}
          </mesh>
          {/* Shin Dropping Down to Floor */}
          <mesh position={[0, -0.24, -0.17]} rotation={[-0.08, 0, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.32, 10, 18]} />
            {trousersMat}
          </mesh>
          {/* Dark Dress Shoe */}
          <RoundedBox args={[0.1, 0.065, 0.2]} radius={0.025} smoothness={4} position={[0, -0.43, -0.21]} castShadow>
            <meshStandardMaterial color="#11141a" roughness={0.55} />
          </RoundedBox>
        </group>
      ))}

      {/* Tailored Dark Charcoal Blazer Torso (Slightly Leaning Forward, Relaxed Shoulders) */}
      <group ref={torsoRef} position={[0, 0.36, 0.02]} rotation={[0.14, 0, 0]}>
        <RoundedBox args={[0.46, 0.56, 0.25]} radius={0.095} smoothness={6} castShadow>
          {blazerMat}
        </RoundedBox>
        {/* Crisp White Shirt Collar Peeking at Neck */}
        <mesh position={[0, 0.28, -0.02]} castShadow>
          <cylinderGeometry args={[0.082, 0.092, 0.09, 20]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.55} />
        </mesh>

        {/* Left & Right Arms: Relaxed at Sides, Elbows Bent ~90 deg, Hands Resting Low on Keyboard & Mouse */}
        {/* Left Arm */}
        <group position={[-0.25, 0.19, -0.02]}>
          <mesh position={[0, -0.13, -0.03]} rotation={[0.22, 0, 0.08]} castShadow>
            <capsuleGeometry args={[0.068, 0.22, 10, 18]} />
            {blazerMat}
          </mesh>
          {/* Forearm resting cleanly toward keyboard */}
          <mesh position={[0.06, -0.178, -0.245]} rotation={[Math.PI / 2 + 0.25, 0, -0.18]} castShadow>
            <capsuleGeometry args={[0.054, 0.28, 10, 18]} />
            {blazerMat}
          </mesh>
          {/* Left Hand */}
          <RoundedBox args={[0.07, 0.036, 0.095]} radius={0.015} smoothness={4} position={[0.11, -0.135, -0.43]} castShadow>
            {skinMat}
          </RoundedBox>
        </group>

        {/* Right Arm */}
        <group position={[0.25, 0.19, -0.02]}>
          <mesh position={[0, -0.13, -0.03]} rotation={[0.22, 0, -0.08]} castShadow>
            <capsuleGeometry args={[0.068, 0.22, 10, 18]} />
            {blazerMat}
          </mesh>
          {/* Forearm resting cleanly toward mouse/keyboard */}
          <mesh position={[-0.01, -0.178, -0.245]} rotation={[Math.PI / 2 + 0.25, 0, 0.08]} castShadow>
            <capsuleGeometry args={[0.054, 0.28, 10, 18]} />
            {blazerMat}
          </mesh>
          {/* Right Hand resting on desk mouse */}
          <RoundedBox args={[0.07, 0.036, 0.095]} radius={0.015} smoothness={4} position={[-0.02, -0.135, -0.43]} castShadow>
            {skinMat}
          </RoundedBox>
        </group>

        {/* Neck & Head Turned Slightly Right (3/4 Profile Cheek + Ear + Sculpted Dark Hair matching Reference Photo) */}
        <group position={[0, 0.34, -0.01]} rotation={[-0.08, 0, 0]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.066, 0.11, 20]} />
            {skinMat}
          </mesh>

          <group ref={headGroupRef} position={[0, 0.16, -0.02]} rotation={[0.04, -0.32, 0]}>
            {/* Sculpted Head */}
            <mesh scale={[0.92, 1.06, 0.98]} castShadow>
              <sphereGeometry args={[0.135, 28, 28]} />
              {skinMat}
            </mesh>
            {/* Subtle Nose Bridge & Ears */}
            <mesh position={[0, -0.015, -0.13]} rotation={[0.2, 0, 0]}>
              <capsuleGeometry args={[0.018, 0.032, 6, 12]} />
              {skinMat}
            </mesh>
            <mesh position={[-0.125, -0.01, 0.01]} scale={[0.5, 1.0, 0.7]}>
              <sphereGeometry args={[0.028, 14, 14]} />
              {skinMat}
            </mesh>
            <mesh position={[0.125, -0.01, 0.01]} scale={[0.5, 1.0, 0.7]}>
              <sphereGeometry args={[0.028, 14, 14]} />
              {skinMat}
            </mesh>

            {/* Neat Side-Parted Sculpted Dark Hair (Back, Crown, Swept Top & Side Fades) */}
            <mesh position={[0, 0.035, 0.022]} scale={[0.95, 0.98, 0.96]} castShadow>
              <sphereGeometry args={[0.138, 28, 28]} />
              {hairMat}
            </mesh>
            {/* Swept Front/Top Hair Crest */}
            <mesh position={[0.012, 0.112, -0.035]} rotation={[0.22, 0.15, -0.08]} scale={[0.92, 0.56, 1.15]} castShadow>
              <sphereGeometry args={[0.112, 24, 24]} />
              {hairMat}
            </mesh>
            {/* Tapered Back Neckline Hair */}
            <mesh position={[0, -0.035, 0.065]} scale={[0.88, 0.75, 0.72]} castShadow>
              <sphereGeometry args={[0.115, 20, 20]} />
              {hairMat}
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/** 4-Wheeled Robotics Competition Rover on Left Desk */
function RoboticsRoverProp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0.28, 0]}>
      {/* Dark Anodized Chassis Plate */}
      <RoundedBox args={[0.42, 0.08, 0.62]} radius={0.02} smoothness={4} position={[0, 0.14, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
      </RoundedBox>
      <RoundedBox args={[0.32, 0.06, 0.44]} radius={0.015} smoothness={3} position={[0, 0.2, -0.02]} castShadow>
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
      </RoundedBox>
      {/* Top Sensor / Camera Mast */}
      <mesh position={[0, 0.28, 0.12]} castShadow>
        <cylinderGeometry args={[0.022, 0.026, 0.12, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} />
      </mesh>
      <RoundedBox args={[0.14, 0.08, 0.1]} radius={0.015} smoothness={3} position={[0, 0.35, 0.12]} castShadow>
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
      </RoundedBox>
      <mesh position={[0, 0.35, 0.175]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.02, 12]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
      </mesh>
      {/* 6 Rugged Wheels (3 per side) with Brushed Metal Hubs */}
      {[-0.24, 0.24].map((x) =>
        [-0.22, 0, 0.22].map((z) => (
          <group key={`${x}-${z}`} position={[x, 0.09, z]} rotation={[0, 0, Math.PI / 2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.082, 0.082, 0.065, 20]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.04, 0.04, 0.07, 14]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
}

/** ESP32 & Breadboard Prototyping Setup with Jumper Wires */
function Esp32BreadboardProp({ position }: { position: [number, number, number] }) {
  const wires = [
    { start: [-0.08, 0.04, 0.08], mid: [-0.02, 0.16, 0.02], end: [0.06, 0.04, -0.05], color: '#ef4444' },
    { start: [-0.05, 0.04, 0.1], mid: [0.02, 0.18, 0.04], end: [0.1, 0.04, -0.02], color: '#38bdf8' },
    { start: [0.02, 0.04, 0.12], mid: [0.08, 0.15, 0.05], end: [0.14, 0.04, 0.02], color: '#facc15' },
    { start: [-0.12, 0.04, 0.04], mid: [-0.08, 0.14, -0.04], end: [0.02, 0.04, -0.09], color: '#f97316' },
  ];

  const curves = useMemo(
    () =>
      wires.map((w) => ({
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(...w.start),
          new THREE.Vector3(...w.mid),
          new THREE.Vector3(...w.end),
        ]),
        color: w.color,
      })),
    []
  );

  return (
    <group position={position} rotation={[0, 0.12, 0]}>
      {/* Wooden Prototyping Base */}
      <RoundedBox args={[0.46, 0.025, 0.34]} radius={0.01} smoothness={3} position={[0, 0.012, 0]} castShadow>
        <meshStandardMaterial color="#d4a373" roughness={0.75} />
      </RoundedBox>
      {/* White Solderless Breadboard */}
      <RoundedBox args={[0.38, 0.03, 0.24]} radius={0.008} smoothness={3} position={[0, 0.036, 0]} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </RoundedBox>
      {/* ESP32 PCB Module */}
      <mesh position={[-0.08, 0.06, -0.02]} castShadow>
        <boxGeometry args={[0.14, 0.02, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[-0.11, 0.075, -0.02]}>
        <boxGeometry args={[0.06, 0.012, 0.08]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Power Status LED */}
      <mesh position={[0.12, 0.065, 0.06]}>
        <sphereGeometry args={[0.012, 10, 10]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={2.0} />
      </mesh>
      {/* Arched Jumper Wires */}
      {curves.map((item, idx) => (
        <mesh key={idx}>
          <tubeGeometry args={[item.curve, 16, 0.0045, 6, false]} />
          <meshStandardMaterial color={item.color} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

/** Small White Scale Airplane Model on Stand (Airbus Internship Tribute) */
function ScaleAirplaneProp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0.65, 0]}>
      {/* Display Stand */}
      <mesh position={[0, 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.03, 24]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.13, -0.02]} rotation={[-0.25, 0, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.018, 0.22, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Sleek Airplane Fuselage & Swept Wings */}
      <group position={[0, 0.24, 0]} rotation={[-0.18, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.042, 0.42, 12, 20]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.2} clearcoat={0.7} />
        </mesh>
        {/* Main Swept Wings */}
        <mesh position={[0, -0.01, -0.02]} rotation={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.52, 0.014, 0.1]} />
          <meshPhysicalMaterial color="#e2e8f0" roughness={0.22} clearcoat={0.6} />
        </mesh>
        {/* Tail Stabilizer */}
        <mesh position={[0, 0.06, -0.22]} rotation={[-0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.016, 0.12, 0.08]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.22} clearcoat={0.6} />
        </mesh>
        <mesh position={[0, 0.01, -0.22]} castShadow>
          <boxGeometry args={[0.2, 0.012, 0.06]} />
          <meshPhysicalMaterial color="#e2e8f0" roughness={0.22} clearcoat={0.6} />
        </mesh>
      </group>
    </group>
  );
}

/** Miniature Orange & White 6-Axis Robotic Arm on Right Desk */
function MiniSixAxisRobotArm({
  position,
  poweredOn,
  eStop,
}: {
  position: [number, number, number];
  poweredOn: boolean;
  eStop: boolean;
}) {
  const turretRef = useRef<THREE.Group>(null);
  const shoulderRef = useRef<THREE.Group>(null);
  const elbowRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0);

  useFrame((_, delta) => {
    if (poweredOn && !eStop) {
      phaseRef.current += Math.min(delta, 0.05) * 0.72;
    }
    // Smooth pick-and-place easing loop across 4 phases (0..1)
    const u = phaseRef.current % 1;
    const smoothCycle = (a: number, b: number) => THREE.MathUtils.smoothstep(u, a, b);
    const swing =
      u < 0.5 ? smoothCycle(0.05, 0.45) : 1 - smoothCycle(0.55, 0.95);
    const dip =
      u < 0.25
        ? Math.sin(smoothCycle(0.0, 0.25) * Math.PI)
        : u >= 0.45 && u < 0.7
          ? Math.sin(smoothCycle(0.45, 0.7) * Math.PI)
          : 0;

    if (turretRef.current) turretRef.current.rotation.y = -0.88 + swing * 0.62;
    if (shoulderRef.current) shoulderRef.current.rotation.z = 0.24 + dip * 0.22;
    if (elbowRef.current) elbowRef.current.rotation.z = -0.92 - dip * 0.24;
  });

  return (
    <group position={position}>
      {/* Circular Base Ring */}
      <mesh position={[0, 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.23, 0.05, 28]} />
        <meshPhysicalMaterial color="#f97316" roughness={0.28} clearcoat={0.65} />
      </mesh>
      <mesh position={[0, 0.065, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.04, 24]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.25} clearcoat={0.5} />
      </mesh>
      <group ref={turretRef} position={[0, 0.09, 0]}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.12, 0.14, 20]} />
          <meshPhysicalMaterial color="#f97316" roughness={0.28} clearcoat={0.7} />
        </mesh>
        <group ref={shoulderRef} position={[0, 0.15, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 0.16, 20]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
          </mesh>
          <RoundedBox args={[0.09, 0.34, 0.09]} radius={0.03} smoothness={4} position={[0, 0.18, 0]} castShadow>
            <meshPhysicalMaterial color="#f8fafc" roughness={0.22} clearcoat={0.6} />
          </RoundedBox>
          <group ref={elbowRef} position={[0, 0.34, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 0.14, 20]} />
              <meshPhysicalMaterial color="#f97316" roughness={0.28} clearcoat={0.7} />
            </mesh>
            <RoundedBox args={[0.07, 0.28, 0.07]} radius={0.025} smoothness={4} position={[0, 0.14, 0]} castShadow>
              <meshPhysicalMaterial color="#f97316" roughness={0.25} clearcoat={0.7} />
            </RoundedBox>
            {/* Precision Gripper */}
            <group position={[0, 0.3, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.045, 0.04, 0.06, 16]} />
                <meshStandardMaterial color="#0f172a" metalness={0.85} />
              </mesh>
              <mesh position={[-0.035, 0.05, 0]}>
                <boxGeometry args={[0.015, 0.07, 0.025]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
              </mesh>
              <mesh position={[0.035, 0.05, 0]}>
                <boxGeometry args={[0.015, 0.07, 0.025]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

/** Act 1 & 2: Reference-Matched L-Shaped / Cross Charcoal Cubicle Diorama */
function ReferenceCharcoalCubicle({
  scrollProgress,
  poweredOn,
  eStop,
  pulseCount,
}: {
  scrollProgress: number;
  poweredOn: boolean;
  eStop: boolean;
  pulseCount: number;
}) {
  const crtTex = useAnimatedCrtTexture(scrollProgress, poweredOn, pulseCount);
  const gearPosterTex = useMemo(() => createCadBlueprintTexture('gear'), []);
  const armPosterTex = useMemo(() => createCadBlueprintTexture('arm'), []);
  const corkTex = useMemo(() => createCorkboardTexture(), []);
  const sketchTex = useMemo(() => createCircuitSketchTexture(), []);
  const fabricBump = useMemo(() => createMicroGrainTexture(128, 55, 14), []);
  const leatherBump = useMemo(() => createMicroGrainTexture(128, 42, 6), []);
  const groupRef = useRef<THREE.Group>(null);
  const sitterRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.visible = scrollProgress < 0.285;
    }
    if (sitterRef.current) {
      // Slide chair + avatar smoothly back and down with easeOutCubic before TERMINAL lock
      // (avoids runtime material.transparent shader recompilation spikes)
      sitterRef.current.visible = scrollProgress < 0.13;
      const outT = THREE.MathUtils.clamp((scrollProgress - 0.04) / 0.09, 0, 1);
      const easedOut = 1 - Math.pow(1 - outT, 3);
      sitterRef.current.position.z = 1.54 + easedOut * 2.15;
      sitterRef.current.position.y = 0.08 - easedOut * 0.48;
      sitterRef.current.scale.setScalar(Math.max(0.35, 1 - easedOut * 0.65));
    }
  });

  return (
    <group ref={groupRef}>
      {/* Ground Plane Matching #151d2e for Soft Cast Shadows */}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#151d2e" roughness={0.94} metalness={0.05} />
      </mesh>

      {/* Cross-Shaped Charcoal Fabric Partition Walls (Rounded Bevels) */}
      {/* Main Wall along X (-2.2 -> +3.85 at z = 0) */}
      <RoundedBox args={[6.05, 2.7, 0.16]} radius={0.04} smoothness={5} position={[0.82, 1.35, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2a3342" roughness={0.9} bumpMap={fabricBump} bumpScale={0.014} />
      </RoundedBox>
      {/* Cross Wall along Z (-1.8 -> +2.95 at x = 0) */}
      <RoundedBox args={[0.16, 2.7, 4.75]} radius={0.04} smoothness={5} position={[0, 1.35, 0.58]} castShadow receiveShadow>
        <meshStandardMaterial color="#283140" roughness={0.9} bumpMap={fabricBump} bumpScale={0.014} />
      </RoundedBox>

      {/* Matte White L-Shaped Desk Surface */}
      {/* Right Desk Wing (in front of CRT & 6-Axis Arm) */}
      <RoundedBox args={[3.7, 0.11, 1.15]} radius={0.035} smoothness={5} position={[1.9, 0.94, 0.62]} castShadow receiveShadow>
        <meshStandardMaterial color="#f1f5f9" roughness={0.42} metalness={0.05} />
      </RoundedBox>
      {/* Left Desk Wing (narrowed cleanly to leave ample ergonomic clearance for the burnt-orange chair) */}
      <RoundedBox args={[0.92, 0.11, 2.85]} radius={0.035} smoothness={5} position={[0.52, 0.94, 1.48]} castShadow receiveShadow>
        <meshStandardMaterial color="#f1f5f9" roughness={0.42} metalness={0.05} />
      </RoundedBox>

      {/* Adjacent Back-Left Desk Wing Holding the Scale White Airplane Model (Peeking around left wall edge) */}
      <RoundedBox args={[1.1, 0.11, 1.85]} radius={0.035} smoothness={5} position={[-0.68, 0.76, 2.25]} castShadow receiveShadow>
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[0.88, 0.7, 0.95]} radius={0.03} smoothness={4} position={[-0.68, 0.35, 2.55]} castShadow receiveShadow>
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </RoundedBox>
      <ScaleAirplaneProp position={[-0.68, 0.82, 2.72]} />

      {/* Right Desk 3-Drawer Pedestal */}
      <RoundedBox args={[0.95, 0.88, 1.02]} radius={0.035} smoothness={4} position={[3.05, 0.44, 0.62]} castShadow receiveShadow>
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </RoundedBox>
      {[0.24, 0.56, 0.78].map((y) => (
        <RoundedBox key={y} args={[0.24, 0.035, 0.04]} radius={0.01} smoothness={3} position={[3.05, y, 1.14]}>
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
        </RoundedBox>
      ))}

      {/* Left Desk Small 4-Drawer Filing Cabinet Underneath */}
      <RoundedBox args={[0.72, 0.66, 0.86]} radius={0.03} smoothness={4} position={[0.54, 0.33, 2.35]} castShadow receiveShadow>
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </RoundedBox>
      {[0.16, 0.31, 0.46, 0.59].map((y) => (
        <RoundedBox key={y} args={[0.035, 0.028, 0.2]} radius={0.008} smoothness={3} position={[0.91, y, 2.35]}>
          <meshStandardMaterial color="#64748b" metalness={0.7} />
        </RoundedBox>
      ))}

      {/* Left Wall: 2 Framed CAD Wireframe Blueprint Posters */}
      <group position={[0.09, 1.72, 2.35]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.38, 0.96, 0.04]} radius={0.015} smoothness={3} castShadow>
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.28, 0.86]} />
          <meshStandardMaterial map={gearPosterTex} roughness={0.65} />
        </mesh>
      </group>
      <group position={[0.09, 1.72, 0.82]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.38, 0.96, 0.04]} radius={0.015} smoothness={3} castShadow>
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.28, 0.86]} />
          <meshStandardMaterial map={armPosterTex} roughness={0.65} />
        </mesh>
      </group>

      {/* Left Desk Props: 4-Wheeled Robotics Rover + ESP32 Breadboard Setup */}
      <RoboticsRoverProp position={[0.56, 1.0, 2.45]} />
      <Esp32BreadboardProp position={[0.56, 1.0, 1.55]} />

      {/* Right Wall: Neat Corkboard + Two Mini Circuit Sketches */}
      <group position={[2.45, 1.82, 0.09]}>
        <RoundedBox args={[1.55, 1.08, 0.05]} radius={0.02} smoothness={4} castShadow>
          <meshStandardMaterial color="#855836" roughness={0.65} />
        </RoundedBox>
        <mesh position={[0, 0, 0.028]}>
          <planeGeometry args={[1.44, 0.96]} />
          <meshStandardMaterial map={corkTex} roughness={0.9} bumpMap={fabricBump} bumpScale={0.01} />
        </mesh>
      </group>
      {[2.12, 1.62].map((y, idx) => (
        <mesh key={idx} position={[3.45, y, 0.095]}>
          <planeGeometry args={[0.3, 0.34]} />
          <meshStandardMaterial map={sketchTex} roughness={0.7} />
        </mesh>
      ))}

      {/* Right Desk Centerpiece: Retro Cream/White CRT Monitor with Subtle Emerald Screen Glow */}
      <group position={[1.56, 1.0, 0.45]}>
        <RoundedBox args={[0.98, 0.16, 0.72]} radius={0.035} smoothness={5} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#e8e2d5" roughness={0.38} />
        </RoundedBox>
        <RoundedBox args={[1.08, 0.84, 0.7]} radius={0.08} smoothness={6} position={[0, 0.58, -0.02]} castShadow receiveShadow>
          <meshStandardMaterial color="#ede8dc" roughness={0.34} />
        </RoundedBox>
        <RoundedBox args={[0.78, 0.64, 0.04]} radius={0.03} smoothness={4} position={[-0.08, 0.58, 0.33]}>
          <meshStandardMaterial color="#0b1311" roughness={0.25} />
        </RoundedBox>
        <mesh position={[-0.08, 0.58, 0.354]}>
          <planeGeometry args={[0.7, 0.56]} />
          <meshStandardMaterial
            map={crtTex}
            emissiveMap={crtTex}
            emissive="#10b981"
            emissiveIntensity={poweredOn ? 1.15 : 0.15}
          />
        </mesh>
        {/* Subtle Emerald Screen Glow Light */}
        <pointLight position={[-0.08, 0.58, 0.65]} color="#10b981" intensity={1.15} distance={2.2} />
        {/* Purple indicator + green LED + knobs */}
        <RoundedBox args={[0.11, 0.1, 0.02]} radius={0.015} smoothness={3} position={[0.41, 0.82, 0.34]}>
          <meshStandardMaterial color="#6366f1" emissive="#6366f1" emissiveIntensity={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.04, 0.02]} radius={0.01} smoothness={3} position={[0.41, 0.64, 0.34]}>
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.6} />
        </RoundedBox>
        {[0.5, 0.4, 0.3].map((ky) => (
          <mesh key={ky} position={[0.41, ky, 0.355]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.03, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Keyboard, Mouse, Ceramic Mug, Mini 6-Axis Arm, Warm Desk Lamp & Potted Succulent */}
      <RoundedBox args={[0.48, 0.022, 0.17]} radius={0.008} smoothness={3} position={[1.52, 1.0, 1.0]} castShadow>
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.065, 0.022, 0.1]} radius={0.01} smoothness={3} position={[1.84, 1.0, 1.0]} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </RoundedBox>
      {/* Matte Tan/Ceramic Mug */}
      <group position={[2.14, 1.0, 0.84]}>
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.05, 0.12, 20]} />
          <meshStandardMaterial color="#a88872" roughness={0.45} />
        </mesh>
        <mesh position={[0.058, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.032, 0.009, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#a88872" roughness={0.45} />
        </mesh>
      </group>

      {/* Miniature Orange/White 6-Axis Robotic Arm on Right Desk */}
      <MiniSixAxisRobotArm position={[2.54, 1.0, 0.62]} poweredOn={poweredOn} eStop={eStop} />

      {/* Sleek Modern Brushed-Brass Desk Lamp Casting Warm Key Light */}
      <group position={[2.95, 1.0, 0.56]}>
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.12, 0.03, 24]} />
          <meshStandardMaterial color="#c2a383" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.54, 12]} />
          <meshStandardMaterial color="#d4b898" metalness={0.7} roughness={0.25} />
        </mesh>
        <RoundedBox args={[0.38, 0.03, 0.06]} radius={0.01} smoothness={3} position={[-0.12, 0.55, 0]} castShadow>
          <meshStandardMaterial color="#d4b898" metalness={0.7} roughness={0.25} />
        </RoundedBox>
        {/* Warm Key Light from Desk Lamp */}
        <pointLight position={[-0.14, 0.45, 0.08]} color="#ffd599" intensity={3.2} distance={4.5} decay={2} />
      </group>

      {/* Small Potted Succulent Plant */}
      <group position={[3.38, 1.0, 0.58]}>
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.068, 0.12, 20]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.14, 0]} castShadow>
          <dodecahedronGeometry args={[0.095, 1]} />
          <meshStandardMaterial color="#4d7c0f" roughness={0.72} />
        </mesh>
      </group>

      {/* Burnt-Orange Ergonomic Leather Chair with 5-Star Chrome Base + Dark-Blazer Rayen Avatar */}
      <group ref={sitterRef} position={[1.56, 0.08, 1.54]} rotation={[0, -0.05, 0]}>
        {/* Chrome Base & 5 Legs */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.035, 0.04, 0.4, 14]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[0, 0.05, 0.19]} rotation={[0.12, 0, 0]}>
                <boxGeometry args={[0.04, 0.03, 0.36]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.015, 0.35]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.032, 0.032, 0.03, 12]} />
                <meshStandardMaterial color="#0f172a" roughness={0.7} />
              </mesh>
            </group>
          );
        })}
        {/* Burnt-Orange Seat Cushion */}
        <RoundedBox args={[0.74, 0.12, 0.68]} radius={0.05} smoothness={5} position={[0, 0.44, 0]} castShadow>
          <meshPhysicalMaterial
            color="#c2410c"
            roughness={0.48}
            bumpMap={leatherBump}
            bumpScale={0.012}
            clearcoat={0.18}
          />
        </RoundedBox>
        {/* Two-Segment Burnt-Orange Backrest (Matches Photo Stitch Seam!) */}
        <RoundedBox args={[0.7, 0.34, 0.12]} radius={0.055} smoothness={5} position={[0, 0.65, 0.31]} rotation={[-0.08, 0, 0]} castShadow>
          <meshPhysicalMaterial
            color="#c2410c"
            roughness={0.48}
            bumpMap={leatherBump}
            bumpScale={0.012}
            clearcoat={0.18}
          />
        </RoundedBox>
        <RoundedBox args={[0.68, 0.36, 0.12]} radius={0.055} smoothness={5} position={[0, 1.0, 0.28]} rotation={[-0.08, 0, 0]} castShadow>
          <meshPhysicalMaterial
            color="#c2410c"
            roughness={0.48}
            bumpMap={leatherBump}
            bumpScale={0.012}
            clearcoat={0.18}
          />
        </RoundedBox>
        {/* Chrome Tubular Armrests with Burnt-Orange Top Pads */}
        {[-0.38, 0.38].map((ax) => (
          <group key={ax}>
            <mesh position={[ax, 0.56, 0.04]} castShadow>
              <boxGeometry args={[0.03, 0.22, 0.03]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
            <RoundedBox args={[0.055, 0.04, 0.4]} radius={0.018} smoothness={4} position={[ax, 0.68, 0.04]} castShadow>
              <meshStandardMaterial color="#c2410c" roughness={0.48} />
            </RoundedBox>
          </group>
        ))}

        <SeatedPhotoMatchedPerson />
      </group>
    </group>
  );
}

/** Act 3: Full 3D Industry 4.0 Smart Factory World */
function Industry3DWorld({
  scrollProgress,
  poweredOn,
  exploded,
  eStop,
  pulseCount,
  signPulseCount,
}: {
  scrollProgress: number;
  poweredOn: boolean;
  exploded: boolean;
  eStop: boolean;
  pulseCount: number;
  signPulseCount: number;
}) {
  const worldRef = useRef<THREE.Group>(null);
  const deckMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const emerge = THREE.MathUtils.clamp((scrollProgress - 0.275) / 0.065, 0, 1);
    const easedEmerge = 1 - Math.pow(1 - emerge, 3);

    if (worldRef.current) {
      worldRef.current.visible = scrollProgress >= 0.275;
      const targetY = -0.45 + easedEmerge * 0.45;
      const targetScale = 0.94 + easedEmerge * 0.06;
      worldRef.current.position.y = THREE.MathUtils.damp(worldRef.current.position.y, targetY, 8, dt);
      const nextScale = THREE.MathUtils.damp(worldRef.current.scale.x, targetScale, 8, dt);
      worldRef.current.scale.setScalar(nextScale);
    }

    if (deckMatRef.current) {
      deckMatRef.current.emissiveIntensity = eStop ? 0.55 : poweredOn ? 1.55 : 0.25;
    }
  });

  return (
    <group ref={worldRef} position={[0, -1.2, -14]} scale={0.85}>
      {/* Reference 6: 11.6 x 11.6 Rounded Dark Slate Platform + Brushed-Silver Lip + Burnt-Orange Trim + Cyan Underglow */}
      <RoundedBox args={[11.6, 0.36, 11.6]} radius={0.12} smoothness={5} position={[0, 0.02, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#1f2735" roughness={0.86} metalness={0.1} />
      </RoundedBox>
      <RoundedBox args={[11.95, 0.16, 11.95]} radius={0.06} smoothness={4} position={[0, 0.0, 0]} receiveShadow>
        <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.38} />
      </RoundedBox>
      <RoundedBox args={[11.82, 0.1, 11.82]} radius={0.04} smoothness={4} position={[0, -0.1, 0]}>
        <meshStandardMaterial color="#EA580C" roughness={0.42} metalness={0.22} />
      </RoundedBox>
      <RoundedBox args={[11.54, 0.08, 11.54]} radius={0.03} smoothness={4} position={[0, -0.18, 0]}>
        <meshStandardMaterial
          ref={deckMatRef}
          color={eStop ? '#ef4444' : '#22D3EE'}
          emissive={eStop ? '#ef4444' : '#22D3EE'}
          emissiveIntensity={1.55}
        />
      </RoundedBox>

      {/* Recessed Dark Floor Cable Channels Partitioning the 4 Station Quadrants */}
      <mesh position={[0, 0.203, 0]} receiveShadow>
        <boxGeometry args={[10.4, 0.008, 0.28]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.203, 0]} receiveShadow>
        <boxGeometry args={[0.28, 0.008, 10.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} metalness={0.2} />
      </mesh>
      {/* Central Industrial Junction Hub */}
      <RoundedBox args={[0.72, 0.06, 0.72]} radius={0.025} smoothness={4} position={[0, 0.22, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
      </RoundedBox>
      {/* Inter-Quadrant Conduit Harness Trunks */}
      <CurvedConduitCable
        points={[
          [0.34, 0.22, 0.25],
          [1.05, 0.21, 0.95],
          [1.6, 0.22, 1.45],
        ]}
        radius={0.024}
        pulseTrigger={pulseCount}
        pulseColor="#22d3ee"
      />
      <CurvedConduitCable
        points={[
          [0.34, 0.22, -0.25],
          [1.15, 0.21, -1.1],
          [1.85, 0.22, -1.85],
        ]}
        radius={0.024}
        pulseTrigger={signPulseCount}
        pulseColor="#10b981"
      />
      <CurvedConduitCable
        points={[
          [-0.34, 0.22, -0.25],
          [-1.15, 0.21, -1.1],
          [-1.75, 0.22, -1.7],
        ]}
        radius={0.024}
      />
      <CurvedConduitCable
        points={[
          [-0.34, 0.22, 0.25],
          [-1.15, 0.21, 1.05],
          [-1.95, 0.22, 1.7],
        ]}
        radius={0.024}
        pulseTrigger={pulseCount}
        pulseColor="#22d3ee"
      />

      {/* Quadrant 1: PFE · TexTrack Conveyor & Orange Vision Gantry */}
      <ExplodableStationGroup basePos={[2.2, 0.2, 2.2]} explodeHeight={1.2} exploded={exploded}>
        <TexTrackStation poweredOn={poweredOn} eStop={eStop} pulseCount={pulseCount} />
      </ExplodableStationGroup>

      {/* Quadrant 2: SignCare Medical IoT & AI Hand Station */}
      <ExplodableStationGroup basePos={[2.8, 0.2, -2.6]} explodeHeight={1.4} exploded={exploded}>
        <SignCareStation poweredOn={poweredOn} eStop={eStop} signPulseCount={signPulseCount} />
      </ExplodableStationGroup>

      {/* Quadrant 3: 6-Axis Industrial Robot Workcell */}
      <ExplodableStationGroup basePos={[-2.6, 0.2, -2.6]} explodeHeight={1.5} exploded={exploded}>
        <RobotCellStation poweredOn={poweredOn} eStop={eStop} />
      </ExplodableStationGroup>

      {/* Quadrant 4: SCADA Control Cabinet & HMI Station */}
      <ExplodableStationGroup basePos={[-2.8, 0.2, 2.4]} explodeHeight={1.1} exploded={exploded}>
        <ScadaCabinetStation poweredOn={poweredOn} eStop={eStop} pulseCount={pulseCount} />
      </ExplodableStationGroup>
    </group>
  );
}

/** Smooth Inertia-Damped 3-Act Camera Rig with Hero Pointer Parallax & Curved Uplink Overview Sweep */
function ThreeActCameraRig({ scrollProgress }: { scrollProgress: number }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const smoothP = useRef(0);
  const userInteracting = useRef(false);
  const parallaxOffset = useRef({ x: 0, y: 0 });
  const desiredPosVec = useMemo(() => new THREE.Vector3(), []);
  const desiredTargetVec = useMemo(() => new THREE.Vector3(), []);

  const waypoints = useMemo(
    () => [
      // 0 (0.00): WORK — Three-quarter rear isometric angle matching reference photo
      { pos: new THREE.Vector3(3.95, 2.75, 6.85), target: new THREE.Vector3(1.05, 1.05, 1.05) },
      // 1 (0.20): TERMINAL — Full retro CRT monitor & bezel cleanly framed without avatar occlusion
      { pos: new THREE.Vector3(1.48, 1.58, 1.9), target: new THREE.Vector3(1.48, 1.58, 0.45) },
      // 2 (0.40): PFE · TEXTRACK — Framed cleanly in open right viewport clear of left card
      { pos: new THREE.Vector3(6.8, 4.05, -5.8), target: new THREE.Vector3(0.85, 1.0, -10.9) },
      // 3 (0.60): SIGNCARE — Dedicated view of SignCare Medical IoT & AI Station on right
      { pos: new THREE.Vector3(6.85, 3.6, -10.6), target: new THREE.Vector3(1.65, 1.0, -15.8) },
      // 4 (0.80): STACK — 6-Axis Industrial Robot Cell cleanly shifted right of NODE_04 card
      { pos: new THREE.Vector3(-7.4, 4.15, -10.2), target: new THREE.Vector3(-4.35, 1.05, -17.8) },
      // 5 (1.00): UPLINK — Full Reference 6 Isometric Factory Overview with all 4 quadrants clear of NODE_05
      { pos: new THREE.Vector3(15.4, 12.8, 2.8), target: new THREE.Vector3(-5.2, 0.4, -9.8) },
    ],
    []
  );

  // Curved aerial CatmullRomCurve3 trajectory from STACK (80%) to UPLINK (100%)
  const { overviewPosCurve, overviewTargetCurve } = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.4, 4.15, -10.2),
      new THREE.Vector3(-3.2, 8.4, -3.5),
      new THREE.Vector3(6.2, 11.4, 1.2),
      new THREE.Vector3(15.4, 12.8, 2.8),
    ]);
    const targetCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.35, 1.05, -17.8),
      new THREE.Vector3(-4.8, 0.7, -13.6),
      new THREE.Vector3(-5.2, 0.4, -9.8),
    ]);
    return { overviewPosCurve: posCurve, overviewTargetCurve: targetCurve };
  }, []);

  // Straight-into-CRT endpoint before portal cut (0.285) and elevated TexTrack arrival after cut
  const crtDeepPos = useMemo(() => new THREE.Vector3(1.48, 1.58, 0.88), []);
  const industryEntryPos = useMemo(() => new THREE.Vector3(8.4, 5.2, -3.6), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const prevInIndustry = smoothP.current >= 0.285;
    smoothP.current = THREE.MathUtils.damp(smoothP.current, scrollProgress, 7.0, dt);
    const nowInIndustry = smoothP.current >= 0.285;

    if (userInteracting.current || !controlsRef.current) return;

    const scaled = smoothP.current * (waypoints.length - 1);
    const idx = Math.min(Math.floor(scaled), waypoints.length - 2);
    const frac = Math.min(1, Math.max(0, scaled - idx));

    if (idx === 1) {
      // Act 2 -> Act 3 portal: push straight into CRT green glass (no sideways pan through walls/corkboard),
      // then switch cleanly behind the portal overlay to the Industry 3D entry view.
      if (!nowInIndustry) {
        const crtFrac = Math.min(1, Math.max(0, (smoothP.current - 0.2) / 0.085));
        desiredPosVec.lerpVectors(waypoints[1].pos, crtDeepPos, crtFrac);
        desiredTargetVec.copy(waypoints[1].target);
      } else {
        const entryFrac = Math.min(1, Math.max(0, (smoothP.current - 0.285) / 0.115));
        desiredPosVec.lerpVectors(industryEntryPos, waypoints[2].pos, entryFrac);
        desiredTargetVec.copy(waypoints[2].target);
      }
    } else if (idx === 4) {
      // Smooth curved arc sweep from Robot Cell (80%) to Factory Overview (100%)
      overviewPosCurve.getPointAt(frac, desiredPosVec);
      overviewTargetCurve.getPointAt(frac, desiredTargetVec);
    } else {
      desiredPosVec.lerpVectors(waypoints[idx].pos, waypoints[idx + 1].pos, frac);
      desiredTargetVec.lerpVectors(waypoints[idx].target, waypoints[idx + 1].target, frac);
    }

    // Subtle pointer parallax (±0.18 X, ±0.10 Y) during Hero Cubicle (0% - 13%)
    const parallaxFade = 1 - THREE.MathUtils.smoothstep(smoothP.current, 0.0, 0.13);
    const targetPx = state.pointer.x * 0.18 * parallaxFade;
    const targetPy = state.pointer.y * 0.1 * parallaxFade;
    parallaxOffset.current.x = THREE.MathUtils.damp(parallaxOffset.current.x, targetPx, 5.2, dt);
    parallaxOffset.current.y = THREE.MathUtils.damp(parallaxOffset.current.y, targetPy, 5.2, dt);

    desiredPosVec.x += parallaxOffset.current.x;
    desiredPosVec.y += parallaxOffset.current.y;

    if (prevInIndustry !== nowInIndustry) {
      // Teleport cleanly behind the dark CAD portal overlay instead of flying through cubicle walls
      camera.position.copy(desiredPosVec);
      controlsRef.current.target.copy(desiredTargetVec);
    } else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPosVec.x, 7.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPosVec.y, 7.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPosVec.z, 7.2, dt);

      controlsRef.current.target.x = THREE.MathUtils.damp(controlsRef.current.target.x, desiredTargetVec.x, 7.2, dt);
      controlsRef.current.target.y = THREE.MathUtils.damp(controlsRef.current.target.y, desiredTargetVec.y, 7.2, dt);
      controlsRef.current.target.z = THREE.MathUtils.damp(controlsRef.current.target.z, desiredTargetVec.z, 7.2, dt);
    }
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.05}
      maxPolarAngle={Math.PI / 2 - 0.05}
      minPolarAngle={0.2}
      onStart={() => {
        userInteracting.current = true;
      }}
      onEnd={() => {
        setTimeout(() => {
          userInteracting.current = false;
        }, 1200);
      }}
    />
  );
}

/** Smooth ~0.8s DAY / NIGHT Lighting, Rim & Atmospheric Fog Controller */
function LightingAndAtmosphere({
  nightShift,
  inIndustry,
}: {
  nightShift: boolean;
  inIndustry: boolean;
}) {
  const { scene } = useThree();
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const nightMix = useRef(nightShift ? 1 : 0);

  const dayColor = useMemo(() => new THREE.Color('#151d2e'), []);
  const nightColor = useMemo(() => new THREE.Color('#090e17'), []);
  const workColor = useMemo(() => new THREE.Color(), []);

  // Synchronous local studio IBL map (zero remote HDR fetches or CubeCamera FBO contention)
  const studioEnvMap = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#cbd5e1');
    grad.addColorStop(0.45, '#475569');
    grad.addColorStop(0.55, '#1e293b');
    grad.addColorStop(1, '#090d16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Warm key softbox
    const warmGrad = ctx.createRadialGradient(350, 72, 6, 350, 72, 72);
    warmGrad.addColorStop(0, 'rgba(255, 224, 178, 0.95)');
    warmGrad.addColorStop(1, 'rgba(255, 224, 178, 0)');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(260, 0, 180, 150);

    // Cool rim & cyan floor bounce
    const coolGrad = ctx.createRadialGradient(130, 84, 8, 130, 84, 80);
    coolGrad.addColorStop(0, 'rgba(148, 197, 255, 0.75)');
    coolGrad.addColorStop(1, 'rgba(148, 197, 255, 0)');
    ctx.fillStyle = coolGrad;
    ctx.fillRect(40, 0, 180, 165);

    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    scene.environment = studioEnvMap;
    scene.environmentIntensity = 0.4;
    return () => {
      if (scene.environment === studioEnvMap) scene.environment = null;
      studioEnvMap.dispose();
    };
  }, [scene, studioEnvMap]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    // Lambda 5.2 settles ~98.4% in 0.8s
    nightMix.current = THREE.MathUtils.damp(nightMix.current, nightShift ? 1 : 0, 5.2, dt);
    const n = nightMix.current;

    workColor.copy(dayColor).lerp(nightColor, n);
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(workColor);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(workColor);
    }

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.72, 0.28, n);
    }
    if (keyLightRef.current) {
      const targetDayKey = inIndustry ? 1.32 : 1.25;
      const targetNightKey = inIndustry ? 0.68 : 0.72;
      keyLightRef.current.intensity = THREE.MathUtils.damp(
        keyLightRef.current.intensity,
        THREE.MathUtils.lerp(targetDayKey, targetNightKey, n),
        5.2,
        dt
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.lerp(0.55, 1.05, n);
    }
  });

  return (
    <>
      <color attach="background" args={['#151d2e']} />
      <fog attach="fog" args={['#151d2e', 16, 38]} />
      <hemisphereLight ref={hemiRef} args={['#94a3b8', '#0f172a', 0.72]} />
      {/* Warm Key Studio Light */}
      <directionalLight
        ref={keyLightRef}
        position={[5.5, 8.5, 6.5]}
        intensity={1.25}
        color="#ffd599"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-radius={4}
        shadow-bias={-0.0004}
      />
      {/* Cool Slate Back/Rim Light */}
      <directionalLight
        ref={rimLightRef}
        position={[-7.5, 6.5, -18.5]}
        intensity={0.55}
        color="#64748b"
      />
    </>
  );
}

export function Scene3D({
  scrollProgress,
  pulseCount,
  signPulseCount,
  poweredOn,
  exploded,
  nightShift,
  eStop,
}: Scene3DProps) {
  const inIndustry = scrollProgress >= 0.3;

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        camera={{ position: [3.95, 2.75, 6.85], fov: 40, near: 0.1, far: 80 }}
      >
        <LightingAndAtmosphere nightShift={nightShift} inIndustry={inIndustry} />

        <ReferenceCharcoalCubicle
          scrollProgress={scrollProgress}
          poweredOn={poweredOn}
          eStop={eStop}
          pulseCount={pulseCount}
        />
        <Industry3DWorld
          scrollProgress={scrollProgress}
          poweredOn={poweredOn}
          exploded={exploded}
          eStop={eStop}
          pulseCount={pulseCount}
          signPulseCount={signPulseCount}
        />

        <ThreeActCameraRig scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  );
}
