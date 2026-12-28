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
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
