"use client";

import { useState, useRef } from "react";
import type { PlanetData } from "@/lib/data/planets";
import { ThreeScene, type ThreeSceneControls } from "./three-scene";
import { Header } from "./header";
import { InfoPanel } from "./info-panel";
import { ControlsPanel } from "./controls-panel";

export default function CelestialNavigator() {
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [timeScale, setTimeScale] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  
  const sceneControlsRef = useRef<ThreeSceneControls>(null);

  const handlePlanetSelect = (planet: PlanetData | null) => {
    setSelectedPlanet(planet);
  };
  
  const handleResetCamera = () => {
    handlePlanetSelect(null);
    sceneControlsRef.current?.resetCamera();
  };

  return (
    <div className="relative w-full h-full bg-background font-body">
      <Header onTitleClick={handleResetCamera} />
      <ThreeScene
        selectedPlanet={selectedPlanet}
        onPlanetSelect={handlePlanetSelect}
        timeScale={timeScale}
        showOrbits={showOrbits}
        showLabels={showLabels}
        controlsRef={sceneControlsRef}
      />
      {selectedPlanet && (
        <InfoPanel planet={selectedPlanet} onClose={() => handlePlanetSelect(null)} />
      )}
      <ControlsPanel 
        timeScale={timeScale}
        setTimeScale={setTimeScale}
        showOrbits={showOrbits}
        setShowOrbits={setShowOrbits}
        showLabels={showLabels}
        setShowLabels={setShowLabels}
        onResetCamera={handleResetCamera}
      />
    </div>
  );
}
