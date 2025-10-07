import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text, Ring } from '@react-three/drei';

function Marker({ name }) {
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  
  useFrame(() => {
    if (ring1Ref.current && ring2Ref.current) {
      
      ring1Ref.current.scale.x = ring1Ref.current.scale.y = ring1Ref.current.scale.z += 0.012;
      ring1Ref.current.material.opacity -= 0.01;

      
      ring2Ref.current.scale.x = ring2Ref.current.scale.y = ring2Ref.current.scale.z += 0.008;
      ring2Ref.current.material.opacity -= 0.008;

      
      if (ring1Ref.current.material.opacity <= 0) {
        ring1Ref.current.scale.set(0.1, 0.1, 0.1);
        ring1Ref.current.material.opacity = 0.8;
      }
      if (ring2Ref.current.material.opacity <= 0) {
        ring2Ref.current.scale.set(0.1, 0.1, 0.1);
        ring2Ref.current.material.opacity = 0.5;
      }
    }
  });

  return (
    
    <group rotation={[-Math.PI / 2, 0, 0]}>
      
      <Ring args={[0.1, 0.15, 32]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={2} toneMapped={false} />
      </Ring>
      
      
      <mesh>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="white" emissive="white" emissiveIntensity={3} toneMapped={false} />
      </mesh>

      
      <mesh ref={ring1Ref} scale={[0.1, 0.1, 0.1]}>
        <ringGeometry args={[0.2, 0.25, 32]} />
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={2} toneMapped={false} transparent={true} opacity={0.8} />
      </mesh>
      <mesh ref={ring2Ref} scale={[0.1, 0.1, 0.1]}>
        <ringGeometry args={[0.2, 0.25, 32]} />
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={2} toneMapped={false} transparent={true} opacity={0.5} />
      </mesh>

      
      <Billboard position={[0, 0, 0.3]}>
        <Text
          fontSize={0.2}
          color="white"
          anchorY="bottom"
        >
          {name}
        </Text>
      </Billboard>
    </group>
  );
}

export default Marker;

