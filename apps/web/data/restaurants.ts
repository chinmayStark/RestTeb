export type MockRestaurant = {
  id: string;
  name: string;
  cuisine: string;
  location: string;
  rating: number;
  priceRange: "$" | "$$" | "$$$" | "$$$$";
  availableTables: number;
  image: string;
  imageAlt: string;
};

export const mockRestaurants: MockRestaurant[] = [
  {
    id: "aurora-kitchen",
    name: "Aurora Kitchen",
    cuisine: "Contemporary",
    location: "Downtown",
    rating: 4.8,
    priceRange: "$$$",
    availableTables: 6,
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Warm restaurant dining room with pendant lights",
  },
  {
    id: "harbor-table",
    name: "Harbor Table",
    cuisine: "Seafood",
    location: "Waterfront",
    rating: 4.7,
    priceRange: "$$$$",
    availableTables: 3,
    image:
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Elegant seafood restaurant with ocean views",
  },
  {
    id: "ember-room",
    name: "Ember Room",
    cuisine: "Steakhouse",
    location: "Midtown",
    rating: 4.9,
    priceRange: "$$$$",
    availableTables: 2,
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Fine dining table with plated dishes",
  },
  {
    id: "verde-garden",
    name: "Verde Garden",
    cuisine: "Mediterranean",
    location: "Garden District",
    rating: 4.6,
    priceRange: "$$",
    availableTables: 9,
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Bright restaurant patio with greenery",
  },
  {
    id: "silk-noodle",
    name: "Silk & Noodle",
    cuisine: "Asian Fusion",
    location: "Arts Quarter",
    rating: 4.5,
    priceRange: "$$",
    availableTables: 11,
    image:
      "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Modern Asian restaurant interior",
  },
  {
    id: "casa-sol",
    name: "Casa Sol",
    cuisine: "Latin",
    location: "Old Town",
    rating: 4.7,
    priceRange: "$$$",
    availableTables: 5,
    image:
      "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Cozy restaurant with ambient lighting",
  },
];

export const cuisineOptions = [
  "All",
  ...Array.from(new Set(mockRestaurants.map((r) => r.cuisine))).sort(),
];

export const locationOptions = [
  "All",
  ...Array.from(new Set(mockRestaurants.map((r) => r.location))).sort(),
];

export const priceOptions = ["All", "$", "$$", "$$$", "$$$$"] as const;
