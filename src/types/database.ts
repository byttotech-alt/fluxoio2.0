export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      segment_records: {
        Row: {
          id: string;
          profile_id: string;
          segment: string;
          type: string;
          data: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          segment: string;
          type: string;
          data?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          segment?: string;
          type?: string;
          data?: Json;
          updated_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          company_name: string | null;
          cnpj: string | null;
          phone: string | null;
          address: string | null;
          logo_url: string | null;
          segments: string[] | null;
          segment_settings: Json | null;
          accent_color: string | null;
          theme: string | null;
          plan: string | null;
          onboarding_completed: boolean;
          trial_ends_at: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          company_name?: string | null;
          cnpj?: string | null;
          phone?: string | null;
          address?: string | null;
          logo_url?: string | null;
          segments?: string[] | null;
          segment_settings?: Json | null;
          accent_color?: string | null;
          theme?: string | null;
          plan?: string | null;
          onboarding_completed?: boolean;
          trial_ends_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          company_name?: string | null;
          cnpj?: string | null;
          phone?: string | null;
          address?: string | null;
          logo_url?: string | null;
          segments?: string[] | null;
          segment_settings?: Json | null;
          accent_color?: string | null;
          theme?: string | null;
          plan?: string | null;
          onboarding_completed?: boolean;
          trial_ends_at?: string | null;
        };
      };
      team_members: {
        Row: {
          id: string;
          profile_id: string;
          user_id: string | null;
          role: string;
          status: string;
          invited_email: string | null;
          permissions: Json | null;
          last_seen: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          user_id?: string | null;
          role: string;
          status?: string;
          invited_email?: string | null;
          permissions?: Json | null;
          last_seen?: string | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          user_id?: string | null;
          role?: string;
          status?: string;
          invited_email?: string | null;
          permissions?: Json | null;
          last_seen?: string | null;
        };
      };
      contacts: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          document: string | null;
          type: string | null;
          notes: string | null;
          tags: string[] | null;
          total_spent: number;
          visit_count: number;
          last_visit: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          document?: string | null;
          type?: string | null;
          notes?: string | null;
          tags?: string[] | null;
          total_spent?: number;
          visit_count?: number;
          last_visit?: string | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          name?: string;
          email?: string | null;
          phone?: string | null;
          document?: string | null;
          type?: string | null;
          notes?: string | null;
          tags?: string[] | null;
          total_spent?: number;
          visit_count?: number;
          last_visit?: string | null;
        };
      };
      appointments: {
        Row: {
          id: string;
          profile_id: string;
          contact_id: string | null;
          user_id: string | null;
          title: string;
          start_time: string;
          end_time: string;
          status: string;
          color: string | null;
          service: string | null;
          price: number | null;
          notes: string | null;
          reminder_sent: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          contact_id?: string | null;
          user_id?: string | null;
          title: string;
          start_time: string;
          end_time: string;
          status?: string;
          color?: string | null;
          service?: string | null;
          price?: number | null;
          notes?: string | null;
          reminder_sent?: boolean;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          contact_id?: string | null;
          user_id?: string | null;
          title?: string;
          start_time?: string;
          end_time?: string;
          status?: string;
          color?: string | null;
          service?: string | null;
          price?: number | null;
          notes?: string | null;
          reminder_sent?: boolean;
        };
      };
      leads: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          company: string | null;
          value: number | null;
          stage: string;
          source: string | null;
          assigned_to: string | null;
          lost_reason: string | null;
          won_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          company?: string | null;
          value?: number | null;
          stage?: string;
          source?: string | null;
          assigned_to?: string | null;
          lost_reason?: string | null;
          won_at?: string | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          name?: string;
          email?: string | null;
          phone?: string | null;
          company?: string | null;
          value?: number | null;
          stage?: string;
          source?: string | null;
          assigned_to?: string | null;
          lost_reason?: string | null;
          won_at?: string | null;
        };
      };
      proposals: {
        Row: {
          id: string;
          profile_id: string;
          lead_id: string | null;
          contact_id: string | null;
          title: string;
          items: Json;
          subtotal: number;
          discount: number;
          total: number;
          status: string;
          valid_until: string | null;
          viewed_at: string | null;
          signed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          lead_id?: string | null;
          contact_id?: string | null;
          title: string;
          items?: Json;
          subtotal?: number;
          discount?: number;
          total?: number;
          status?: string;
          valid_until?: string | null;
          viewed_at?: string | null;
          signed_at?: string | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          lead_id?: string | null;
          contact_id?: string | null;
          title?: string;
          items?: Json;
          subtotal?: number;
          discount?: number;
          total?: number;
          status?: string;
          valid_until?: string | null;
          viewed_at?: string | null;
          signed_at?: string | null;
        };
      };
      transactions: {
        Row: {
          id: string;
          profile_id: string;
          type: string;
          category: string | null;
          description: string;
          amount: number;
          date: string;
          due_date: string | null;
          status: string;
          payment_method: string | null;
          recurrence: string | null;
          installments: number | null;
          receipt_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          type: string;
          category?: string | null;
          description: string;
          amount: number;
          date: string;
          due_date?: string | null;
          status?: string;
          payment_method?: string | null;
          recurrence?: string | null;
          installments?: number | null;
          receipt_url?: string | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          type?: string;
          category?: string | null;
          description?: string;
          amount?: number;
          date?: string;
          due_date?: string | null;
          status?: string;
          payment_method?: string | null;
          recurrence?: string | null;
          installments?: number | null;
          receipt_url?: string | null;
        };
      };
      products: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          sku: string | null;
          barcode: string | null;
          category: string | null;
          price: number;
          cost: number | null;
          stock_qty: number;
          min_stock: number;
          unit: string | null;
          image_url: string | null;
          supplier: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          name: string;
          sku?: string | null;
          barcode?: string | null;
          category?: string | null;
          price: number;
          cost?: number | null;
          stock_qty?: number;
          min_stock?: number;
          unit?: string | null;
          image_url?: string | null;
          supplier?: string | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          name?: string;
          sku?: string | null;
          barcode?: string | null;
          category?: string | null;
          price?: number;
          cost?: number | null;
          stock_qty?: number;
          min_stock?: number;
          unit?: string | null;
          image_url?: string | null;
          supplier?: string | null;
        };
      };
      stock_movements: {
        Row: {
          id: string;
          product_id: string;
          profile_id: string;
          type: string;
          quantity: number;
          reason: string | null;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          profile_id: string;
          type: string;
          quantity: number;
          reason?: string | null;
          user_id?: string | null;
          created_at?: string;
        };
        Update: {
          product_id?: string;
          profile_id?: string;
          type?: string;
          quantity?: number;
          reason?: string | null;
          user_id?: string | null;
        };
      };
      tasks: {
        Row: {
          id: string;
          profile_id: string;
          title: string;
          description: string | null;
          assigned_to: string | null;
          due_date: string | null;
          priority: string;
          status: string;
          checklist: Json | null;
          tags: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          title: string;
          description?: string | null;
          assigned_to?: string | null;
          due_date?: string | null;
          priority?: string;
          status?: string;
          checklist?: Json | null;
          tags?: string[] | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          title?: string;
          description?: string | null;
          assigned_to?: string | null;
          due_date?: string | null;
          priority?: string;
          status?: string;
          checklist?: Json | null;
          tags?: string[] | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          profile_id: string;
          user_id: string | null;
          title: string;
          message: string;
          type: string;
          read: boolean;
          action_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          user_id?: string | null;
          title: string;
          message: string;
          type?: string;
          read?: boolean;
          action_url?: string | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          user_id?: string | null;
          title?: string;
          message?: string;
          type?: string;
          read?: boolean;
          action_url?: string | null;
        };
      };
      goals: {
        Row: {
          id: string;
          profile_id: string;
          title: string;
          description: string | null;
          target_value: number;
          current_value: number;
          unit: string | null;
          deadline: string | null;
          status: string;
          key_results: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          title: string;
          description?: string | null;
          target_value: number;
          current_value?: number;
          unit?: string | null;
          deadline?: string | null;
          status?: string;
          key_results?: Json | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          title?: string;
          description?: string | null;
          target_value?: number;
          current_value?: number;
          unit?: string | null;
          deadline?: string | null;
          status?: string;
          key_results?: Json | null;
        };
      };
      wiki_pages: {
        Row: {
          id: string;
          profile_id: string;
          title: string;
          content: string | null;
          category: string | null;
          author_id: string | null;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          title: string;
          content?: string | null;
          category?: string | null;
          author_id?: string | null;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          profile_id?: string;
          title?: string;
          content?: string | null;
          category?: string | null;
          author_id?: string | null;
          published?: boolean;
          updated_at?: string;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          profile_id: string;
          user_id: string | null;
          action: string;
          table_name: string | null;
          record_id: string | null;
          old_data: Json | null;
          new_data: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          user_id?: string | null;
          action: string;
          table_name?: string | null;
          record_id?: string | null;
          old_data?: Json | null;
          new_data?: Json | null;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          user_id?: string | null;
          action?: string;
          table_name?: string | null;
          record_id?: string | null;
          old_data?: Json | null;
          new_data?: Json | null;
        };
      };

    };
  };
}

// Convenience types
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export type TeamMember = Database['public']['Tables']['team_members']['Row'];
export type Contact = Database['public']['Tables']['contacts']['Row'];
export type Appointment = Database['public']['Tables']['appointments']['Row'];
export type Lead = Database['public']['Tables']['leads']['Row'];
export type Proposal = Database['public']['Tables']['proposals']['Row'];
export type Transaction = Database['public']['Tables']['transactions']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type StockMovement = Database['public']['Tables']['stock_movements']['Row'];
export type Task = Database['public']['Tables']['tasks']['Row'];
export type Notification = Database['public']['Tables']['notifications']['Row'];
export type Goal = Database['public']['Tables']['goals']['Row'];
export type WikiPage = Database['public']['Tables']['wiki_pages']['Row'];
export type AuditLog = Database['public']['Tables']['audit_logs']['Row'];
export type SegmentRecord = Database['public']['Tables']['segment_records']['Row'];

