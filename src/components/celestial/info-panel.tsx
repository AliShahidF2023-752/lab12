"use client";

import { PlanetData } from "@/lib/data/planets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, CornerUpLeft, Sun, Circle, Zap, Thermometer } from "lucide-react";

type InfoPanelProps = {
  planet: PlanetData | null;
  onClose: () => void;
};

const InfoItem = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
    <div className="flex items-start justify-between py-2 border-b border-border/50">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {icon}
            <span>{label}</span>
        </div>
        <span className="text-right font-medium">{value}</span>
    </div>
);


export function InfoPanel({ planet, onClose }: InfoPanelProps) {
  if (!planet) return null;

  return (
    <aside className="absolute top-0 left-0 z-20 h-full w-full md:w-96 p-4">
      <Card className="h-full bg-background/80 backdrop-blur-sm border-accent/20 text-foreground overflow-y-auto w-full animate-in slide-in-from-left-full md:slide-in-from-left-0 duration-500">
        <CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-background/80 backdrop-blur-sm pt-4 pb-2 z-10">
          <CardTitle className="font-headline text-2xl text-accent">{planet.name}</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close panel">
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <p className="text-sm text-muted-foreground mb-4">{planet.description}</p>
          <div className="space-y-2 text-sm">
            <InfoItem icon={<Sun className="w-4 h-4"/>} label="Distance from Sun" value={planet.distanceFromSun} />
            <InfoItem icon={<Circle className="w-4 h-4"/>} label="Diameter" value={planet.diameter} />
            <InfoItem icon={<CornerUpLeft className="w-4 h-4" />} label="Moons" value={planet.moons} />
            <InfoItem icon={<Thermometer className="w-4 h-4" />} label="Atmosphere" value={planet.atmosphere} />
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}
