export interface Testimonial {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  product?: string;
}

export const testimonials: Testimonial[] = [];
