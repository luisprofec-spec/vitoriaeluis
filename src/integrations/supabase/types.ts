export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      contributions: {
        Row: {
          card_style: string
          contact: string
          created_at: string
          guest: string
          guest_id: string | null
          id: string
          items: NonNullable<Json>
          message_text: string
          method: string
          mp_payment_id: string | null
          proof: string | null
          status: string
          total: number
          transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          card_style?: string
          contact?: string
          created_at?: string
          guest: string
          guest_id?: string | null
          id?: string
          items: NonNullable<Json>
          message_text?: string
          method: string
          mp_payment_id?: string | null
          proof?: string | null
          status?: string
          total: number
          transaction_id?: string | null
        }
        Update: {
          card_style?: string
          contact?: string
          created_at?: string
          guest?: string
          guest_id?: string | null
          id?: string
          items?: NonNullable<Json>
          message_text?: string
          method?: string
          mp_payment_id?: string | null
          proof?: string | null
          status?: string
          total?: number
          transaction_id?: string | null
        }
        Relationships: []
      }
      custom_menus: {
        Row: {
          content: string
          created_at: string
          display_order: number
          id: string
          image_url: string
          images: NonNullable<Json>
          is_active: boolean
          link_label: string
          link_url: string
          media_mode: string
          media_position: string
          media_size: string
          media_type: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          images?: NonNullable<Json>
          is_active?: boolean
          link_label?: string
          link_url?: string
          media_mode?: string
          media_position?: string
          media_size?: string
          media_type?: string
          title: string
        }
        Update: {
          content?: string
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          images?: NonNullable<Json>
          is_active?: boolean
          link_label?: string
          link_url?: string
          media_mode?: string
          media_position?: string
          media_size?: string
          media_type?: string
          title?: string
        }
        Relationships: []
      }
      gifts: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          image_url: string
          price: number
          sort: number
          sprite_index: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          price: number
          sort?: number
          sprite_index?: number | null
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          price?: number
          sort?: number
          sprite_index?: number | null
          title?: string
        }
        Relationships: []
      }
      guests: {
        Row: {
          allowed_companions: number
          confirmed_companions: number
          confirmed_guests_count: number
          created_at: string
          full_name: string
          id: string
          phone: string | null
          rsvp_status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed_companions?: number
          confirmed_companions?: number
          confirmed_guests_count?: number
          created_at?: string
          full_name: string
          id?: string
          phone?: string | null
          rsvp_status?: string
          updated_at?: string
        }
        Update: {
          allowed_companions?: number
          confirmed_companions?: number
          confirmed_guests_count?: number
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          rsvp_status?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          card_style: string
          created_at: string
          gifts: string | null
          guest: string
          id: string
          text: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          card_style?: string
          created_at?: string
          gifts?: string | null
          guest: string
          id?: string
          text: string
          visible?: boolean
        }
        Update: {
          card_style?: string
          created_at?: string
          gifts?: string | null
          guest?: string
          id?: string
          text?: string
          visible?: boolean
        }
        Relationships: []
      }
      panel_admins: {
        Row: {
          created_at: string
          display_name: string
          email: string
          id: string
          invite_token: string
          invited_by: string | null
          invited_by_email: string | null
          role: string
          status: string
          token: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          email: string
          id?: string
          invite_token?: string
          invited_by?: string | null
          invited_by_email?: string | null
          role?: string
          status?: string
          token?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string
          id?: string
          invite_token?: string
          invited_by?: string | null
          invited_by_email?: string | null
          role?: string
          status?: string
          token?: string
          user_id?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          data: NonNullable<Json>
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: number
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_admin_invite_status: {
        Args: { check_email: string }
        Returns: string
      }
      claim_admin_invite: { Args: Record<PropertyKey, never>; Returns: boolean }
      find_guest: {
        Args: { _name: string }
        Returns: {
          allowed_companions: number
          confirmed_guests_count: number
          full_name: string
          id: string
          rsvp_status: string
        }[]
      }
      guest_rsvp: {
        Args: {
          _attending: boolean
          _companions: number
          _id: string
          _name: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      norm_name: { Args: { _t: string }; Returns: string }
      register_paid_gift: {
        Args: {
          _card_style: string
          _contact: string
          _guest: string
          _id: string
          _items: Json
          _method: string
          _paid: boolean
          _proof: string
          _text: string
          _transaction_id: string
        }
        Returns: string
      }
      revoke_panel_admin: { Args: { _id: string }; Returns: undefined }
      unavailable_gift_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
