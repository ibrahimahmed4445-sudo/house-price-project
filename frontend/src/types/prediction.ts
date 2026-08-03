export type Furnishing = "Unfurnished" | "Semi-Furnished" | "Furnished";
export type Transaction = "Resale" | "New Property" | "Other" | "Rent/Lease";
export type Ownership =
  | "Freehold"
  | "Co-operative Society"
  | "Power Of Attorney"
  | "Leasehold";
export type Facing =
  | "East"
  | "West"
  | "North"
  | "South"
  | "North - East"
  | "North - West"
  | "South - East"
  | "South -West";

export const FURNISHING_OPTIONS: Furnishing[] = [
  "Unfurnished",
  "Semi-Furnished",
  "Furnished",
];

export const TRANSACTION_OPTIONS: Transaction[] = [
  "Resale",
  "New Property",
  "Other",
  "Rent/Lease",
];

export const OWNERSHIP_OPTIONS: Ownership[] = [
  "Freehold",
  "Co-operative Society",
  "Power Of Attorney",
  "Leasehold",
];

export const FACING_OPTIONS: Facing[] = [
  "East",
  "West",
  "North",
  "South",
  "North - East",
  "North - West",
  "South - East",
  "South -West",
];

export interface PredictionRequest {
  location: string;
  carpet_area_sqft: number;
  floor_num: number;
  bathroom: number;
  balcony: number;
  furnishing: Furnishing;
  transaction: Transaction;
  ownership: Ownership;
  facing: Facing;
}

export interface PredictionResponse {
  predicted_price: number;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
}
