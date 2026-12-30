export type LeadRow = {
  id: number;
  created_at: string;
  full_name: string;
  company: string | null;
  email: string;
  phone: string | null;
  project_type: string;
  budget_range: string;
  timeline: string | null;
  description: string;
  consent_rgpd: boolean;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  status: string;
  /** Note interne du back-office. Jamais visible du public. */
  admin_note: string | null;
};

/** Magasin clé/valeur des réglages modifiables depuis /admin/reglages. */
export type AppSettingRow = {
  key: string;
  value: string;
  updated_at: string;
};


/** Réalisation du portfolio, gérée depuis /admin/realisations. */
export type ProjectRow = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  aspect: string;
  platform: string | null;
  client: string | null;
  year: number | null;
  sector: string | null;
  duration: string | null;
  project_type: string | null;
  video_url: string | null;
  cover_image: string | null;
  live_url: string | null;
  problem: string | null;
  solution: string | null;
  secondary: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

/** Article de blog, géré depuis /admin/blog. */
export type BlogPostRow = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  /** Corps de l'article, en Markdown. */
  content: string;
  cover_image: string | null;
  cover_alt: string | null;
  author: string;
  category: string;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

/**
 * Commentaire d'un visiteur.
 *
 * `author_email` et `ip_hash` ne sortent jamais vers le public : la
 * lecture publique passe par une projection qui ne les sélectionne pas.
 */
export type BlogCommentRow = {
  id: number;
  post_id: number;
  author_name: string;
  author_email: string;
  body: string;
  approved: boolean;
  ip_hash: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      leads: {
        Row: LeadRow;
        Insert: Omit<LeadRow, "id" | "created_at" | "status" | "admin_note"> & {
          id?: number;
          created_at?: string;
          status?: string;
          admin_note?: string | null;
        };
        Update: Partial<LeadRow>;
        Relationships: [];
      };
      app_settings: {
        Row: AppSettingRow;
        Insert: { key: string; value: string; updated_at?: string };
        Update: Partial<AppSettingRow>;
        Relationships: [];
      };
      blog_posts: {
        Row: BlogPostRow;
        Insert: Omit<BlogPostRow, "id" | "created_at" | "updated_at"> & {
          id?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<BlogPostRow>;
        Relationships: [];
      };
      blog_comments: {
        Row: BlogCommentRow;
        Insert: Omit<BlogCommentRow, "id" | "created_at" | "approved"> & {
          id?: number;
          created_at?: string;
          approved?: boolean;
        };
        Update: Partial<BlogCommentRow>;
        Relationships: [];
      };
      projects: {
        Row: ProjectRow;
        Insert: Omit<ProjectRow, "id" | "created_at" | "updated_at"> & {
          id?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ProjectRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
