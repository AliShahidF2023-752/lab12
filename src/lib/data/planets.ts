import { PlaceHolderImages } from "@/lib/placeholder-images";

export interface PlanetData {
  id: string;
  name: string;
  description: string;
  distanceFromSun: string;
  diameter: string;
  moons: string;
  atmosphere: string;
  textureUrl: string;
  radius: number;
  orbitalRadius: number;
  orbitalSpeed: number;
  rotationSpeed: number;
  tilt: number;
  ring?: {
    innerRadius: number;
    outerRadius: number;
    textureUrl: string;
  };
  satellites?: {
    name: string;
    radius: number;
    orbitalRadius: number;
    orbitalSpeed: number;
    textureUrl: string;
  }[];
}

const getImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export const planetsData: PlanetData[] = [
  {
    id: "mercury",
    name: "Mercury",
    description: "The smallest planet in our solar system and nearest to the Sun, Mercury is only slightly larger than Earth's Moon.",
    distanceFromSun: "57.9 million km",
    diameter: "4,879 km",
    moons: "0",
    atmosphere: "Thin, exosphere of oxygen, sodium, hydrogen",
    textureUrl: getImage('mercury'),
    radius: 0.38,
    orbitalRadius: 40,
    orbitalSpeed: 0.04,
    rotationSpeed: 0.01,
    tilt: 0.03,
  },
  {
    id: "venus",
    name: "Venus",
    description: "Venus spins slowly in the opposite direction from most planets. A thick atmosphere traps heat in a runaway greenhouse effect, making it the hottest planet in our solar system.",
    distanceFromSun: "108.2 million km",
    diameter: "12,104 km",
    moons: "0",
    atmosphere: "Carbon dioxide, nitrogen",
    textureUrl: getImage('venus'),
    radius: 0.95,
    orbitalRadius: 60,
    orbitalSpeed: 0.035,
    rotationSpeed: 0.008,
    tilt: 177,
  },
  {
    id: "earth",
    name: "Earth",
    description: "Our home planet is the only place we know of so far that’s inhabited by living things. It's also the only planet in our solar system with liquid water on the surface.",
    distanceFromSun: "149.6 million km",
    diameter: "12,742 km",
    moons: "1",
    atmosphere: "Nitrogen, oxygen",
    textureUrl: getImage('earth'),
    radius: 1,
    orbitalRadius: 80,
    orbitalSpeed: 0.029,
    rotationSpeed: 0.05,
    tilt: 23.4,
    satellites: [
      {
        name: "Moon",
        radius: 0.27,
        orbitalRadius: 4,
        orbitalSpeed: 0.1,
        textureUrl: getImage('moon'),
      },
    ],
  },
  {
    id: "mars",
    name: "Mars",
    description: "Mars is a dusty, cold, desert world with a very thin atmosphere. There is strong evidence Mars was—billions of years ago—wetter and warmer, with a thicker atmosphere.",
    distanceFromSun: "227.9 million km",
    diameter: "6,779 km",
    moons: "2",
    atmosphere: "Carbon dioxide, argon, nitrogen",
    textureUrl: getImage('mars'),
    radius: 0.53,
    orbitalRadius: 100,
    orbitalSpeed: 0.024,
    rotationSpeed: 0.048,
    tilt: 25.2,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    description: "Jupiter is more than twice as massive than the other planets of our solar system combined. The giant planet's Great Red spot is a centuries-old storm bigger than Earth.",
    distanceFromSun: "778.5 million km",
    diameter: "139,820 km",
    moons: "95",
    atmosphere: "Hydrogen, helium",
    textureUrl: getImage('jupiter'),
    radius: 11.2,
    orbitalRadius: 150,
    orbitalSpeed: 0.013,
    rotationSpeed: 0.12,
    tilt: 3.1,
  },
  {
    id: "saturn",
    name: "Saturn",
    description: "Adorned with a dazzling, complex system of icy rings, Saturn is unique in our solar system. The other giant planets have rings, but none are as spectacular as Saturn's.",
    distanceFromSun: "1.4 billion km",
    diameter: "116,460 km",
    moons: "146",
    atmosphere: "Hydrogen, helium",
    textureUrl: getImage('saturn'),
    radius: 9.45,
    orbitalRadius: 200,
    orbitalSpeed: 0.009,
    rotationSpeed: 0.11,
    tilt: 26.7,
    ring: {
      innerRadius: 12,
      outerRadius: 22,
      textureUrl: getImage('saturn-ring'),
    },
  },
  {
    id: "uranus",
    name: "Uranus",
    description: "Uranus—seventh planet from the Sun—rotates at a nearly 90-degree angle from the plane of its orbit. This unique tilt makes Uranus appear to spin on its side.",
    distanceFromSun: "2.9 billion km",
    diameter: "50,724 km",
    moons: "28",
    atmosphere: "Hydrogen, helium, methane",
    textureUrl: getImage('uranus'),
    radius: 4,
    orbitalRadius: 250,
    orbitalSpeed: 0.006,
    rotationSpeed: 0.07,
    tilt: 97.8,
  },
  {
    id: "neptune",
    name: "Neptune",
    description: "Neptune—the eighth and most distant major planet orbiting our Sun—is dark, cold and whipped by supersonic winds. It was the first planet located through mathematical calculation.",
    distanceFromSun: "4.5 billion km",
    diameter: "49,244 km",
    moons: "16",
    atmosphere: "Hydrogen, helium, methane",
    textureUrl: getImage('neptune'),
    radius: 3.88,
    orbitalRadius: 300,
    orbitalSpeed: 0.005,
    rotationSpeed: 0.06,
    tilt: 28.3,
  },
];
