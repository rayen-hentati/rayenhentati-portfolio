import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  AlertBuzzerDome,
  CurvedConduitCable,
  Esp32BreakoutModule,
  FreestandingOledPillar,
  createMicroGrainTexture,
  useAnimatedHmiTexture,
} from './shared3D';

/**
 * Reference 5: SCADA Control Cabinet Station.
 * Beveled dark-steel PLC/SCADA enclosure with recessed side vent louvers, animated
 * cyan HMI touchscreen (flatlines red on E-STOP), slanted operator control ledge
 * with E-STOP mushroom button and rotary switches, top tri-color stack-light
 * tower, routed floor conduit harnesses, AI inspection camera, OLED pillar, and buzzer.
 */
export function ScadaCabinetStation({
  poweredOn,
  eStop,
  pulseCount,
}: {
  poweredOn: boolean;
  eStop: boolean;
  pulseCount: number;
}) {
  const hmiTex = useAnimatedHmiTexture(eStop);
  const powderBump = useMemo(() => createMicroGrainTexture(120, 26, 4), []);

  const greenLampRef = useRef<THREE.MeshStandardMaterial>(null);
  const amberLampRef = useRef<THREE.MeshStandardMaterial>(null);
  const redLampRef = useRef<THREE.MeshStandardMaterial>(null);
  const camLedRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (redLampRef.current) {
      redLampRef.current.emissiveIntensity = eStop ? (Math.sin(t * 11) > 0 ? 3.2 : 0.45) : 0.12;
    }
    if (amberLampRef.current) {
      amberLampRef.current.emissiveIntensity = !eStop && poweredOn ? 0.55 + Math.sin(t * 2.5) * 0.2 : 0.1;
    }
    if (greenLampRef.current) {
      greenLampRef.current.emissiveIntensity = !eStop && poweredOn ? 2.1 : 0.12;
    }
    if (camLedRef.current) {
      camLedRef.current.emissiveIntensity = eStop ? 0.25 : 1.7 + Math.sin(t * 4) * 0.4;
    }
  });

  return (
    <group>
      {/* Heavy Steel Mounting Plinth */}
      <RoundedBox args={[1.52, 0.14, 1.06]} radius={0.025} smoothness={4} position={[0, 0.07, -0.15]} castShadow receiveShadow>
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.4} />
      </RoundedBox>

      {/* Main Beveled Dark-Steel Cabinet Enclosure */}
      <RoundedBox
        args={[1.42, 1.88, 0.96]}
        radius={0.05}
        smoothness={4}
        position={[0, 1.08, -0.15]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.55}
          roughness={0.42}
          bumpMap={powderBump}
          bumpScale={0.004}
        />
      </RoundedBox>

      {/* Recessed Lower Cabinet Service Door Panel + Chrome Handle */}
      <RoundedBox args={[1.18, 0.72, 0.04]} radius={0.02} smoothness={3} position={[0, 0.58, 0.34]} castShadow>
        <meshStandardMaterial color="#273549" metalness={0.5} roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[0.04, 0.22, 0.03]} radius={0.01} smoothness={2} position={[0.46, 0.6, 0.37]}>
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </RoundedBox>

      {/* Recessed Side Ventilation Louvers (Left & Right) */}
      {[-0.715, 0.715].map((xPos, sideIdx) => (
        <group key={sideIdx} position={[xPos, 0.72, -0.15]}>
          {[-0.22, -0.11, 0, 0.11, 0.22].map((yOff, slatIdx) => (
            <mesh key={slatIdx} position={[0, yOff, 0]} castShadow>
              <boxGeometry args={[0.024, 0.045, 0.52]} />
              <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Upper Illuminated HMI Touchscreen Bezel + Screen */}
      <RoundedBox args={[1.16, 0.74, 0.06]} radius={0.025} smoothness={4} position={[0, 1.54, 0.33]} castShadow>
        <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.28} />
      </RoundedBox>
      <mesh position={[0, 1.54, 0.364]}>
        <planeGeometry args={[1.02, 0.62]} />
        <meshStandardMaterial
          map={hmiTex}
          emissiveMap={hmiTex}
          emissive={eStop ? '#ef4444' : '#22d3ee'}
          emissiveIntensity={poweredOn ? 1.55 : 0.2}
          roughness={0.22}
        />
      </mesh>

      {/* Slanted Operator Control Ledge with Red E-STOP Mushroom & Rotary Switches */}
      <group position={[0, 1.06, 0.42]} rotation={[0.42, 0, 0]}>
        <RoundedBox args={[1.28, 0.14, 0.34]} radius={0.025} smoothness={4} castShadow>
          <meshStandardMaterial color="#334155" metalness={0.72} roughness={0.32} />
        </RoundedBox>

        {/* E-STOP Yellow Collar + Red Mushroom Pushbutton */}
        <group position={[-0.38, 0.08, 0.02]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.09, 0.095, 0.03, 20]} />
            <meshStandardMaterial color="#eab308" roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.05, 14]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.065, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.064, 0.04, 20]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={eStop ? 2.2 : 0.35}
              roughness={0.28}
            />
          </mesh>
        </group>

        {/* Rotary Selector Switches */}
        {[-0.08, 0.14].map((xPos, idx) => (
          <group key={idx} position={[xPos, 0.08, 0.02]}>
            <mesh>
              <cylinderGeometry args={[0.048, 0.052, 0.02, 16]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.03, 0]} rotation={[0, idx === 0 ? 0.5 : -0.45, 0]}>
              <boxGeometry args={[0.022, 0.045, 0.07]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
            </mesh>
          </group>
        ))}

        {/* Illuminated Cycle Pushbuttons */}
        {[
          { x: 0.34, col: '#10b981' },
          { x: 0.48, col: '#22d3ee' },
        ].map((btn, idx) => (
          <mesh key={idx} position={[btn.x, 0.085, 0.02]}>
            <cylinderGeometry args={[0.036, 0.038, 0.03, 16]} />
            <meshStandardMaterial
              color={btn.col}
              emissive={btn.col}
              emissiveIntensity={eStop ? 0.2 : 1.75}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Top Tri-Color Industrial Stack-Light Tower */}
      <group position={[-0.46, 2.02, -0.22]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.032, 0.32, 14]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.1, 18]} />
          <meshStandardMaterial
            ref={greenLampRef}
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={2.0}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.1, 18]} />
          <meshStandardMaterial
            ref={amberLampRef}
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={0.5}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.1, 18]} />
          <meshStandardMaterial
            ref={redLampRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.15}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.63, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.035, 18]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Articulated Cabinet-Top AI Inspection Camera */}
      <group position={[0.48, 2.02, 0.06]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.035, 0.24, 14]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
        </mesh>
        <group position={[0, 0.26, 0.04]} rotation={[0.22, 0, 0]}>
          <RoundedBox args={[0.16, 0.12, 0.24]} radius={0.025} smoothness={3} castShadow>
            <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.048, 0.04, 16]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.152]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial ref={camLedRef} color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.7} />
          </mesh>
        </group>
      </group>

      {/* Floor Junction Box + Freestanding OLED Pillar + Alert Buzzer + ESP32 */}
      <RoundedBox args={[0.42, 0.14, 0.34]} radius={0.02} smoothness={3} position={[0.98, 0.07, 0.46]} castShadow receiveShadow>
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
      </RoundedBox>
      <Esp32BreakoutModule position={[0.98, 0.14, 0.46]} eStop={eStop} />

      <FreestandingOledPillar position={[-0.98, 0, 0.72]} rotationY={0.42} color="#22d3ee" />
      <AlertBuzzerDome position={[0.95, 0, -0.52]} active={poweredOn} eStop={eStop} />

      {/* Routed Curved Dark Conduit Harnesses into Floor Junction Box */}
      <CurvedConduitCable
        points={[
          [0.68, 0.25, 0.15],
          [0.84, 0.06, 0.28],
          [0.92, 0.1, 0.38],
        ]}
        radius={0.028}
        pulseTrigger={pulseCount}
        pulseColor="#22d3ee"
      />
      <CurvedConduitCable
        points={[
          [-0.68, 0.22, 0.2],
          [-0.86, 0.05, 0.42],
          [-0.95, 0.05, 0.65],
        ]}
        radius={0.024}
        pulseTrigger={pulseCount}
        pulseColor="#22d3ee"
      />
      <CurvedConduitCable
        points={[
          [0.68, 0.22, -0.36],
          [0.82, 0.05, -0.45],
          [0.9, 0.06, -0.5],
        ]}
        radius={0.022}
      />
    </group>
  );
}
