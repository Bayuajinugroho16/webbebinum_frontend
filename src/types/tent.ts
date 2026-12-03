export type Tent = {
  id: number;
  name: string;
  capacity: number;
  price_per_day: number;
  stock_total: number;
  stock_available: number;
  image_url: string | null;
  status: "available" | "booked";
  location: string | null;
};
