// Verified customer or seller quotes only. Each needs written permission from the person quoted.
// The Testimonials section does not render while this list is empty — no invented reviews.

export interface Testimonial {
  quote: string;
  name: string;
  role: string; // e.g. "Boutique owner, East Park"
  verifiedOn: string; // ISO date permission was confirmed
}

export const TESTIMONIALS: Testimonial[] = [];
