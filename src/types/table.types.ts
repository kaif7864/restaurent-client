export interface RestaurantTable {
  id: string;
  restaurantId: string;
  name: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'payment_pending' | 'needs_cleaning' | 'cleaning';
  metadata: any;
  createdAt: string;
  updatedAt: string;
}
