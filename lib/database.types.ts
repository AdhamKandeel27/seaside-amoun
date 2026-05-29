export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; must_change_password: boolean; created_at: string };
        Insert: { id: string; must_change_password?: boolean; created_at?: string };
        Update: { must_change_password?: boolean };
        Relationships: [];
      };
      umbrellas: {
        Row: { id: string; number: number; active: boolean; created_at: string };
        Insert: { id?: string; number: number; active?: boolean; created_at?: string };
        Update: { number?: number; active?: boolean };
        Relationships: [];
      };
      menu_items: {
        Row: {
          id: string;
          name_en: string;
          name_ar: string;
          price: number;
          category: string | null;
          has_milk_option: boolean;
          available: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name_en: string;
          name_ar: string;
          price: number;
          category?: string | null;
          has_milk_option?: boolean;
          available?: boolean;
          created_at?: string;
        };
        Update: {
          name_en?: string;
          name_ar?: string;
          price?: number;
          category?: string | null;
          has_milk_option?: boolean;
          available?: boolean;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          umbrella_id: string;
          umbrella_number: number;
          customer_name: string;
          customer_phone: string;
          items: Json;
          notes: string | null;
          status: string;
          total_amount: number | null;
          created_at: string;
          done_at: string | null;
        };
        Insert: {
          id?: string;
          umbrella_id: string;
          umbrella_number: number;
          customer_name: string;
          customer_phone: string;
          items: Json;
          notes?: string | null;
          status?: string;
          total_amount?: number | null;
          created_at?: string;
          done_at?: string | null;
        };
        Update: {
          status?: string;
          done_at?: string | null;
        };
        Relationships: [];
      };
      app_settings: {
        Row: { key: string; value: string };
        Insert: { key: string; value: string };
        Update: { value: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}

export interface OrderItem {
  item_id: string;
  name_en: string;
  name_ar: string;
  qty: number;
  milk: 'full_cream' | 'skimmed' | null;
  price: number;
}

export type Umbrella = Database['public']['Tables']['umbrellas']['Row'];
export type MenuItem = Database['public']['Tables']['menu_items']['Row'];
export type Order = Omit<Database['public']['Tables']['orders']['Row'], 'items'> & { items: OrderItem[] };
export type Profile = Database['public']['Tables']['profiles']['Row'];
