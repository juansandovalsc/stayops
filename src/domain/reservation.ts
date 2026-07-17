export interface Building {
  id: string;
  name: string;
  timezone: string;
}

export interface Reservation {
  id: string;
  buildingId: string;
  guestName: string;
  /** YYYY-MM-DD, property-local. */
  checkIn: string;
  /** YYYY-MM-DD, property-local. */
  checkOut: string;
  depositCents: number;
  paymentMethodId: string;
}
