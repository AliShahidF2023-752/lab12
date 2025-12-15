"use client";

import {
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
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

export const ThreeScene = forwardRef<HTMLDivElement, ThreeSceneProps>(
  (
    {
      selectedPlanet,
      onPlanetSelect,
      timeScale,
      showOrbits,
      showLabels,
      controlsRef,
    },
    _ref
  ) => {
    const mountRef = useRef<HTMLDivElement>(null);

    const stateRef = useRef({
      scene: null as THREE.Scene | null,
      camera: null as THREE.PerspectiveCamera | null,
      renderer: null as THREE.WebGLRenderer | null,
      composer: null as EffectComposer | null,
      controls: null as OrbitControls | null,
      planetMeshes: [] as THREE.Mesh[],
      orbitLines: [] as THREE.Line[],
      labels: [] as HTMLDivElement[],
    });

    useImperativeHandle(controlsRef, () => ({
      resetCamera() {
        const { camera, controls } = stateRef.current;
        if (!camera || !controls) return;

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
      },
    }));

    useEffect(() => {
      const mount = mountRef.current;
      if (!mount) return;

      const state = stateRef.current;

      /* ------------------ SCENE SETUP ------------------ */

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        mount.clientWidth / mount.clientHeight,
        0.1,
        2000
      );
      camera.position.set(0, 150, 350);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
      });
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      renderer.setPixelRatio(window.devicePixelRatio);
      mount.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;

      /* ------------------ TEXTURES (SAFE) ------------------ */

      const loader = new THREE.TextureLoader();

      const sunTexture = loader.load(
        PlaceHolderImages.find((p) => p.id === "sun")?.imageUrl || ""
      );

      const starfieldTexture = loader.load(
        PlaceHolderImages.find((p) => p.id === "starfield")?.imageUrl || ""
      );

      /* ------------------ OBJECTS ------------------ */

      const starfield = new THREE.Mesh(
        new THREE.SphereGeometry(1000, 64, 64),
        new THREE.MeshBasicMaterial({
          map: starfieldTexture,
          side: THREE.BackSide,
        })
      );
      scene.add(starfield);

      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(15, 32, 32),
        new THREE.MeshBasicMaterial({ map: sunTexture })
      );
      sun.name = "sun";
      scene.add(sun);

      scene.add(new THREE.PointLight(0xffffff, 3, 1000));
      scene.add(new THREE.AmbientLight(0xffffff, 0.1));

      /* ------------------ POST PROCESSING ------------------ */

      const composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));

      const bloom = new UnrealBloomPass(
        new THREE.Vector2(mount.clientWidth, mount.clientHeight),
        1.2,
        0.4,
        0.85
      );
      composer.addPass(bloom);

      /* ------------------ PLANETS ------------------ */

      planetsData.forEach((planetInfo) => {
        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(planetInfo.radius, 32, 32),
          new THREE.MeshStandardMaterial({
            map: loader.load(planetInfo.textureUrl),
          })
        );

        planet.name = planetInfo.name;
        planet.userData = planetInfo;
        scene.add(planet);
        state.planetMeshes.push(planet);

        const orbit = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(
            new THREE.Path()
              .absarc(
                0,
                0,
                planetInfo.orbitalRadius,
                0,
                Math.PI * 2,
                false
              )
              .getSpacedPoints(200)
          ),
          new THREE.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.2,
          })
        );
        orbit.rotation.x = Math.PI / 2;
        scene.add(orbit);
        state.orbitLines.push(orbit);

        const label = document.createElement("div");
        label.className =
          "text-white text-xs bg-black/30 px-2 py-1 rounded-md pointer-events-none";
        label.textContent = planetInfo.name;
        mount.appendChild(label);
        state.labels.push(label);
      });

      /* ------------------ ANIMATION ------------------ */

      const clock = new THREE.Clock();

      const animate = () => {
        requestAnimationFrame(animate);
        const delta = clock.getDelta();

        state.planetMeshes.forEach((planet) => {
          planet.rotation.y += planet.userData.rotationSpeed * delta;

          const t = clock.elapsedTime * (timeScale / 10);
          const a = t * planet.userData.orbitalSpeed;

          planet.position.x =
            Math.cos(a) * planet.userData.orbitalRadius;
          planet.position.z =
            Math.sin(a) * planet.userData.orbitalRadius;
        });

        state.orbitLines.forEach(
          (line) => (line.visible = showOrbits)
        );

        state.labels.forEach((label, i) => {
          const planet = state.planetMeshes[i];
          if (!planet) return;

          const v = new THREE.Vector3();
          planet.getWorldPosition(v);
          v.project(camera);

          label.style.transform = `translate(-50%, -50%) translate(
            ${(v.x * 0.5 + 0.5) * mount.clientWidth}px,
            ${(v.y * -0.5 + 0.5) * mount.clientHeight}px
          )`;
          label.style.visibility = showLabels ? "visible" : "hidden";
        });

        controls.update();
        composer.render();
      };

      animate();

      /* ------------------ EVENTS ------------------ */

      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();

      const onClick = (e: MouseEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(state.planetMeshes);
        if (hits.length)
          onPlanetSelect(hits[0].object.userData as PlanetData);
      };

      mount.addEventListener("click", onClick);

      const onResize = () => {
        camera.aspect = mount.clientWidth / mount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(
          mount.clientWidth,
          mount.clientHeight
        );
        composer.setSize(
          mount.clientWidth,
          mount.clientHeight
        );
      };

      window.addEventListener("resize", onResize);

      state.scene = scene;
      state.camera = camera;
      state.renderer = renderer;
      state.composer = composer;
      state.controls = controls;

      return () => {
        window.removeEventListener("resize", onResize);
        mount.removeEventListener("click", onClick);
        renderer.dispose();
        mount.removeChild(renderer.domElement);
        state.labels.forEach((l) => l.remove());
      };
    }, []);

    /* ------------------ PLANET FOCUS ------------------ */

    useEffect(() => {
      const { camera, controls, planetMeshes } = stateRef.current;
      if (!camera || !controls || !selectedPlanet) return;

      const planet = planetMeshes.find(
        (p) => p.name === selectedPlanet.name
      );
      if (!planet) return;

      gsap.to(controls.target, {
        duration: 2,
        ...planet.position,
        ease: "power3.inOut",
      });

      gsap.to(camera.position, {
        duration: 2,
        x: planet.position.x + selectedPlanet.radius * 4,
        y: selectedPlanet.radius * 2,
        z: planet.position.z + selectedPlanet.radius * 4,
        ease: "power3.inOut",
      });
    }, [selectedPlanet]);

    return (
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full"
      />
    );
  }
);

ThreeScene.displayName = "ThreeScene";
