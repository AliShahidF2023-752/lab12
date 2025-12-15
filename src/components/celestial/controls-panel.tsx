"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Orbit, Tag, Timer, RotateCcw } from "lucide-react";

type ControlsPanelProps = {
  timeScale: number;
  setTimeScale: (value: number) => void;
  showOrbits: boolean;
  setShowOrbits: (value: boolean) => void;
  showLabels: boolean;
  setShowLabels: (value: boolean) => void;
  onResetCamera: () => void;
};

export function ControlsPanel({
  timeScale,
  setTimeScale,
  showOrbits,
  setShowOrbits,
  showLabels,
  setShowLabels,
  onResetCamera,
}: ControlsPanelProps) {
  return (
    <div className="absolute bottom-4 right-4 z-10">
      <Card className="bg-background/80 backdrop-blur-sm border-accent/20 p-4 space-y-4 w-64">
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-muted-foreground"><Timer className="w-4 h-4" />Time Speed</Label>
          <div className="flex items-center gap-2">
            <Slider
              value={[timeScale]}
              onValueChange={(value) => setTimeScale(value[0])}
              min={0}
              max={100}
              step={1}
            />
            <span className="text-xs font-mono w-10 text-right">{timeScale.toFixed(0)}x</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="orbits-toggle" className="flex items-center gap-2 text-muted-foreground"><Orbit className="w-4 h-4" />Show Orbits</Label>
          <Switch
            id="orbits-toggle"
            checked={showOrbits}
            onCheckedChange={setShowOrbits}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="labels-toggle" className="flex items-center gap-2 text-muted-foreground"><Tag className="w-4 h-4" />Show Labels</Label>
          <Switch
            id="labels-toggle"
            checked={showLabels}
            onCheckedChange={setShowLabels}
          />
        </div>
        
        <Button onClick={onResetCamera} variant="outline" size="sm" className="w-full">
            <RotateCcw className="mr-2 h-4 w-4" /> Reset Camera
        </Button>
      </Card>
    </div>
  );
}
