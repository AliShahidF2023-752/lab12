"use client";

import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import gsap from "gsap";
import { PlanetData, planetsData } from "@/lib/data/planets";
import { PlaceHolderImages } from "@/lib/placeholder-images";

type ThreeSceneProps = {
  selectedPlanet: PlanetData | null;
  onPlanetSelect: (planet: PlanetData | null) => void;
  timeScale: number;
  showOrbits: boolean;
  showLabels: boolean;
  controlsRef: React.Ref<ThreeSceneControls>;
};

export interface ThreeSceneControls {
  resetCamera: () => void;
}

const textureLoader = new THREE.TextureLoader();
const sunTexture = textureLoader.load(PlaceHolderImages.find(p => p.id === 'sun')?.imageUrl || '');
const starfieldTexture = textureLoader.load(PlaceHolderImages.find(p => p.id === 'starfield')?.imageUrl || '');

export const ThreeScene = forwardRef<HTMLDivElement, ThreeSceneProps>(({
  selectedPlanet,
  onPlanetSelect,
  timeScale,
  showOrbits,
  showLabels,
  controlsRef,
}, ref) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    renderer: null as THREE.WebGLRenderer | null,
    composer: null as EffectComposer | null,
    camera: null as THREE.PerspectiveCamera | null,
    scene: null as THREE.Scene | null,
    controls: null as OrbitControls | null,
    planetMeshes: [] as THREE.Mesh[],
    orbitLines: [] as THREE.Line[],
    labels: [] as HTMLDivElement[],
  });

  useImperativeHandle(controlsRef, () => ({
    resetCamera: () => {
        const { camera, controls } = stateRef.current;
        if (camera && controls) {
            gsap.to(camera.position, {
                duration: 2,
                x: 0,
                y: 150,
                z: 350,
                ease: "power3.inOut",
            });
            gsap.to(controls.target, {
                duration: 2,
                x: 0,
                y: 0,
                z: 0,
                ease: "power3.inOut",
            });
        }
    },
  }));

  useEffect(() => {
    const { current: state } = stateRef;
    const { current: mount } = mountRef;
    if (!mount) return;

    // Basic setup
    state.scene = new THREE.Scene();
    state.camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 2000);
    state.camera.position.set(0, 150, 350);
    
    state.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    state.renderer.setSize(mount.clientWidth, mount.clientHeight);
    state.renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(state.renderer.domElement);

    // Controls
    state.controls = new OrbitControls(state.camera, state.renderer.domElement);
    state.controls.enableDamping = true;
    state.controls.dampingFactor = 0.05;

    // Starfield
    const starfield = new THREE.Mesh(
        new THREE.SphereGeometry(1000, 64, 64),
        new THREE.MeshBasicMaterial({ map: starfieldTexture, side: THREE.BackSide })
    );
    state.scene.add(starfield);

    // Sun
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(15, 32, 32),
      new THREE.MeshBasicMaterial({ map: sunTexture })
    );
    sun.name = "sun";
    state.scene.add(sun);
    const pointLight = new THREE.PointLight(0xffffff, 3, 1000);
    state.scene.add(pointLight);
    state.scene.add(new THREE.AmbientLight(0xffffff, 0.1));

    // Post-processing for Sun bloom
    const renderPass = new RenderPass(state.scene, state.camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(mount.clientWidth, mount.clientHeight), 1.5, 0.4, 0.85);
    bloomPass.threshold = 0;
    bloomPass.strength = 1.2;
    bloomPass.radius = 0.5;
    
    state.composer = new EffectComposer(state.renderer);
    state.composer.addPass(renderPass);
    state.composer.addPass(bloomPass);

    // Planets
    planetsData.forEach(planetInfo => {
        const planet = new THREE.Mesh(
            new THREE.SphereGeometry(planetInfo.radius, 32, 32),
            new THREE.MeshStandardMaterial({ map: textureLoader.load(planetInfo.textureUrl) })
        );
        planet.name = planetInfo.name;
        planet.userData = planetInfo;
        state.scene?.add(planet);
        state.planetMeshes.push(planet);

        const orbit = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(
                new THREE.Path().absarc(0, 0, planetInfo.orbitalRadius, 0, Math.PI * 2, false).getSpacedPoints(200)
            ),
            new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 })
        );
        orbit.rotation.x = Math.PI / 2;
        state.scene?.add(orbit);
        state.orbitLines.push(orbit);

        const label = document.createElement('div');
        label.className = 'text-white text-xs bg-black/30 px-2 py-1 rounded-md pointer-events-none';
        label.textContent = planetInfo.name;
        mount.appendChild(label);
        state.labels.push(label);
    });

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
        requestAnimationFrame(animate);
        const delta = clock.getDelta();

        state.planetMeshes.forEach(planet => {
            planet.rotation.y += planet.userData.rotationSpeed * delta;
            const time = clock.elapsedTime * (timeScale / 10);
            const angle = time * planet.userData.orbitalSpeed;
            planet.position.x = Math.cos(angle) * planet.userData.orbitalRadius;
            planet.position.z = Math.sin(angle) * planet.userData.orbitalRadius;
        });

        state.controls?.update();
        state.composer?.render();

        // Update labels
        state.planetMeshes.forEach((planet, index) => {
            const label = state.labels[index];
            if (!label || !state.camera || !state.renderer) return;

            const vector = new THREE.Vector3();
            planet.getWorldPosition(vector);
            vector.project(state.camera);

            const x = (vector.x * 0.5 + 0.5) * mount.clientWidth;
            const y = (vector.y * -0.5 + 0.5) * mount.clientHeight;

            label.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
            label.style.visibility = showLabels ? 'visible' : 'hidden';
        });
        
        state.orbitLines.forEach(line => {
            line.visible = showOrbits;
        });
    };
    animate();

    // Raycasting for clicks
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const onClick = (event: MouseEvent) => {
        const rect = state.renderer!.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, state.camera!);
        const intersects = raycaster.intersectObjects(state.planetMeshes);

        if (intersects.length > 0) {
            const clickedPlanet = intersects[0].object as THREE.Mesh;
            onPlanetSelect(clickedPlanet.userData as PlanetData);
        }
    };
    mount.addEventListener('click', onClick);

    // Resize handler
    const onResize = () => {
        if (!state.camera || !state.renderer || !state.composer) return;
        state.camera.aspect = mount.clientWidth / mount.clientHeight;
        state.camera.updateProjectionMatrix();
        state.renderer.setSize(mount.clientWidth, mount.clientHeight);
        state.composer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Cleanup
    return () => {
        window.removeEventListener('resize', onResize);
        mount.removeEventListener('click', onClick);
        state.renderer?.dispose();
        mount.removeChild(state.renderer!.domElement);
        state.labels.forEach(label => label.remove());
    };
  }, []);

  useEffect(() => {
    const { camera, controls } = stateRef.current;
    if (!camera || !controls) return;
    
    if (selectedPlanet) {
      const targetPlanet = stateRef.current.planetMeshes.find(p => p.name === selectedPlanet.name);
      if (targetPlanet) {
        gsap.to(controls.target, {
          duration: 2,
          x: targetPlanet.position.x,
          y: targetPlanet.position.y,
          z: targetPlanet.position.z,
          ease: 'power3.inOut',
        });
        gsap.to(camera.position, {
          duration: 2,
          x: targetPlanet.position.x + selectedPlanet.radius * 4,
          y: selectedPlanet.radius * 2,
          z: targetPlanet.position.z + selectedPlanet.radius * 4,
          ease: 'power3.inOut',
        });
      }
    }
  }, [selectedPlanet]);

  return <div ref={mountRef} className="w-full h-full absolute top-0 left-0" />;
});

ThreeScene.displayName = 'ThreeScene';
