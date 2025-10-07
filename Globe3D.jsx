import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sphere, Stars, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap'; 
import earthMapTexture from './assets/earth-map.jpg';
import Marker from './Marker.jsx';


function latLngToVector3(lat, lng, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function Globe({ targetLocation, onMarkerClick, zoomToLocation, onZoomComplete }) {
  const { camera } = useThree(); 
  const texture = useTexture(earthMapTexture);
  const groupRef = useRef();
  const globeRadius = 2.5;

  
  const animationData = useRef({
    state: 'IDLE_SPIN',
    startTime: 0,
    duration: 2500,
    startQuat: new THREE.Quaternion(),
    endQuat: new THREE.Quaternion(),
  });

 
  useEffect(() => {
    if (targetLocation && groupRef.current) {
      const data = animationData.current;
      const pinPosition = latLngToVector3(targetLocation.lat, targetLocation.lng, globeRadius);
      const up = new THREE.Vector3(0, 1, 0);
      const matrix = new THREE.Matrix4().lookAt(pinPosition, new THREE.Vector3(0, 0, 0), up);
      data.endQuat.setFromRotationMatrix(matrix).invert();
      data.state = 'FLYING';
      data.startTime = Date.now();
      data.startQuat.copy(groupRef.current.quaternion);
    }
  }, [targetLocation]);


  useEffect(() => {
    
    if (zoomToLocation) {
      animationData.current.state = 'ZOOMING'; 
      gsap.to(camera.position, {
        z: 4, 
        duration: 1.5,
        ease: 'power3.inOut',
        onComplete: () => {
          
          onZoomComplete();
        }
      });
    }
  }, [zoomToLocation, camera, onZoomComplete]);

  const worldAxis = new THREE.Vector3(0, 1, 0); 
  useFrame(() => {
    if (!groupRef.current) return;
    const data = animationData.current;

    switch (data.state) {
      case 'IDLE_SPIN':
        groupRef.current.rotateOnWorldAxis(worldAxis, 0.001);
        break;
      case 'FLYING':
        const elapsed = Date.now() - data.startTime;
        const progress = Math.min(elapsed / data.duration, 1);
        const eased = 1 - Math.pow(1 - progress, 2); 
        groupRef.current.quaternion.slerpQuaternions(data.startQuat, data.endQuat, eased);
        if (progress >= 1) {
          data.state = 'PAUSED';
          data.startTime = Date.now();
        }
        break;
      
      case 'PAUSED':
        
        break;
      
      case 'ZOOMING':
        
        break;
    }
  });

  return (
    <group ref={groupRef}>
      <Sphere args={[globeRadius, 64, 64]}>
        <meshStandardMaterial map={texture} />
      </Sphere>
      {targetLocation && (
        <group 
          position={latLngToVector3(targetLocation.lat, targetLocation.lng, globeRadius)}
          onClick={(e) => { e.stopPropagation(); onMarkerClick(targetLocation); }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <Marker name={targetLocation.name.split(',')[0]} />
        </group>
      )}
    </group>
  );
}


export default function Globe3D({ targetLocation, onMarkerClick, zoomToLocation, onZoomComplete }) {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <Stars radius={150} depth={50} count={7000} factor={5} saturation={0} fade speed={1.5} />
      <Globe 
        targetLocation={targetLocation} 
        onMarkerClick={onMarkerClick}
        zoomToLocation={zoomToLocation}
        onZoomComplete={onZoomComplete}
      />
      <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.4} />
    </Canvas>
  );
}