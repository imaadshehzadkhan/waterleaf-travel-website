export type ItineraryDay = { day: number; title: string; desc: string };

export type Package = {
  id: number;
  title: string;
  slug: string;
  destination: string;
  category: string;
  duration: string;
  price: number;
  old_price: number | null;
  image: string;
  gallery: string[];
  summary: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
  is_featured: number;
  is_seasonal: number;
  status: "published" | "draft";
  sort_order: number;
  leads?: number;
};

export type GalleryItem = { id: number; image: string; caption: string; category: string; sort_order?: number };
export type Testimonial = {
  id: number;
  name: string;
  location: string;
  rating: number;
  trip: string;
  text: string;
  image?: string;
  is_published?: number;
  sort_order?: number;
};
export type Faq = { id: number; question: string; answer: string; is_published?: number; sort_order?: number };

export type FormField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "date" | "number" | "textarea" | "select";
  required: boolean;
  options?: string[];
};
export type FormDef = {
  id: number;
  slug: string;
  name: string;
  fields: FormField[];
  confirmation_message: string;
  notify_email?: string;
  is_active?: number;
  submissions?: number;
  unread?: number;
};

export type Settings = Record<string, string>;

export type SiteData = {
  settings: Settings;
  packages: Package[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  faqs: Faq[];
  forms: FormDef[];
};

export type Lead = {
  id: number;
  contact_id: number | null;
  form_id: number | null;
  package_id: number | null;
  name: string;
  email: string;
  phone: string;
  travel_date: string;
  travellers: string;
  message: string;
  data: Record<string, string>;
  source_page: string;
  source_type: string;
  utm_source: string;
  utm_campaign: string;
  stage: Stage;
  notes: string | null;
  created_at: string;
  package?: string | null;
  form?: string | null;
};
export type Stage = "new" | "contacted" | "qualified" | "proposal" | "converted" | "lost";

export type Contact = {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  interests: string;
  notes: string | null;
  source: string;
  status: "enquirer" | "customer";
  created_at: string;
  updated_at: string;
  enquiries?: number;
  last_enquiry?: string | null;
};

export type Followup = {
  id: number;
  contact_id: number;
  lead_id: number | null;
  due_at: string;
  type: string;
  note: string | null;
  status: "pending" | "done";
  completed_at: string | null;
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
};

export type Interaction = {
  id: number;
  contact_id: number;
  lead_id: number | null;
  type: string;
  note: string;
  created_by: string;
  created_at: string;
};
