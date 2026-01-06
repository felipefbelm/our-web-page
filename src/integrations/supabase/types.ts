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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      action_logs: {
        Row: {
          action_data: Json | null
          action_type: string
          fingerprint: string | null
          id: string
          ip_address: string | null
          timestamp: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action_data?: Json | null
          action_type: string
          fingerprint?: string | null
          id?: string
          ip_address?: string | null
          timestamp?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_data?: Json | null
          action_type?: string
          fingerprint?: string | null
          id?: string
          ip_address?: string | null
          timestamp?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      activations: {
        Row: {
          activation_id: string | null
          completed_at: string | null
          created_at: string | null
          expires_at: string | null
          id: string
          phone_number: string | null
          price: number
          service_code: string
          service_name: string
          sms_code: string | null
          source_bot_id: string | null
          status: Database["public"]["Enums"]["activation_status"] | null
          user_id: string
        }
        Insert: {
          activation_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          phone_number?: string | null
          price: number
          service_code: string
          service_name: string
          sms_code?: string | null
          source_bot_id?: string | null
          status?: Database["public"]["Enums"]["activation_status"] | null
          user_id: string
        }
        Update: {
          activation_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          phone_number?: string | null
          price?: number
          service_code?: string
          service_name?: string
          sms_code?: string | null
          source_bot_id?: string | null
          status?: Database["public"]["Enums"]["activation_status"] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activations_source_bot_id_fkey"
            columns: ["source_bot_id"]
            isOneToOne: false
            referencedRelation: "telegram_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_broadcasts: {
        Row: {
          admin_id: string
          created_at: string
          expires_at: string | null
          id: string
          message: string
          priority: string
          target_user_id: string | null
          title: string
        }
        Insert: {
          admin_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          message: string
          priority?: string
          target_user_id?: string | null
          title: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          message?: string
          priority?: string
          target_user_id?: string | null
          title?: string
        }
        Relationships: []
      }
      app_theme: {
        Row: {
          captured_by: string
          created_at: string
          id: string
          is_active: boolean
          theme_data: Json
          theme_name: string
          updated_at: string
        }
        Insert: {
          captured_by: string
          created_at?: string
          id?: string
          is_active?: boolean
          theme_data: Json
          theme_name: string
          updated_at?: string
        }
        Update: {
          captured_by?: string
          created_at?: string
          id?: string
          is_active?: boolean
          theme_data?: Json
          theme_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      bot_admins: {
        Row: {
          assigned_at: string | null
          assigned_by: string
          bot_id: string
          id: string
          role: string | null
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by: string
          bot_id: string
          id?: string
          role?: string | null
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string
          bot_id?: string
          id?: string
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bot_admins_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "telegram_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_sales: {
        Row: {
          activation_id: string
          base_price: number | null
          bot_id: string
          bot_profit: number
          created_at: string
          customer_telegram_id: number
          id: string
          platform_revenue: number
          price_charged: number
          reseller_margin: number | null
        }
        Insert: {
          activation_id: string
          base_price?: number | null
          bot_id: string
          bot_profit: number
          created_at?: string
          customer_telegram_id: number
          id?: string
          platform_revenue: number
          price_charged: number
          reseller_margin?: number | null
        }
        Update: {
          activation_id?: string
          base_price?: number | null
          bot_id?: string
          bot_profit?: number
          created_at?: string
          customer_telegram_id?: number
          id?: string
          platform_revenue?: number
          price_charged?: number
          reseller_margin?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bot_sales_activation_id_fkey"
            columns: ["activation_id"]
            isOneToOne: false
            referencedRelation: "activations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bot_sales_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "telegram_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcast_progress: {
        Row: {
          broadcast_id: string
          completed_at: string | null
          created_at: string
          failed: number
          id: string
          processed: number
          sent: number
          started_at: string
          status: string
          total_users: number
          updated_at: string
        }
        Insert: {
          broadcast_id: string
          completed_at?: string | null
          created_at?: string
          failed?: number
          id?: string
          processed?: number
          sent?: number
          started_at?: string
          status?: string
          total_users?: number
          updated_at?: string
        }
        Update: {
          broadcast_id?: string
          completed_at?: string | null
          created_at?: string
          failed?: number
          id?: string
          processed?: number
          sent?: number
          started_at?: string
          status?: string
          total_users?: number
          updated_at?: string
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          created_at: string | null
          currency_from: string
          currency_to: string
          id: string
          rate: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          currency_from?: string
          currency_to?: string
          id?: string
          rate: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          currency_from?: string
          currency_to?: string
          id?: string
          rate?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          activation_id: string | null
          created_at: string
          id: string
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          activation_id?: string | null
          created_at?: string
          id?: string
          message: string
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          activation_id?: string | null
          created_at?: string
          id?: string
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_activation_id_fkey"
            columns: ["activation_id"]
            isOneToOne: false
            referencedRelation: "activations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          accepted_terms: boolean | null
          accepted_terms_at: string | null
          balance: number
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          is_pwa_user: boolean | null
          migration_pending: boolean | null
          referred_by: string | null
          source_bot_id: string | null
          telegram_id: number | null
          telegram_photo_url: string | null
          telegram_username: string | null
          unique_id: number | null
          updated_at: string | null
        }
        Insert: {
          accepted_terms?: boolean | null
          accepted_terms_at?: string | null
          balance?: number
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          is_pwa_user?: boolean | null
          migration_pending?: boolean | null
          referred_by?: string | null
          source_bot_id?: string | null
          telegram_id?: number | null
          telegram_photo_url?: string | null
          telegram_username?: string | null
          unique_id?: number | null
          updated_at?: string | null
        }
        Update: {
          accepted_terms?: boolean | null
          accepted_terms_at?: string | null
          balance?: number
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          is_pwa_user?: boolean | null
          migration_pending?: boolean | null
          referred_by?: string | null
          source_bot_id?: string | null
          telegram_id?: number | null
          telegram_photo_url?: string | null
          telegram_username?: string | null
          unique_id?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_source_bot_id_fkey"
            columns: ["source_bot_id"]
            isOneToOne: false
            referencedRelation: "telegram_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string | null
          endpoint: string
          id: string
          last_used_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string | null
          endpoint: string
          id?: string
          last_used_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string | null
          endpoint?: string
          id?: string
          last_used_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          action_count: number | null
          action_type: string
          created_at: string | null
          id: string
          ip_address: string | null
          user_id: string | null
          window_start: string
        }
        Insert: {
          action_count?: number | null
          action_type: string
          created_at?: string | null
          id?: string
          ip_address?: string | null
          user_id?: string | null
          window_start: string
        }
        Update: {
          action_count?: number | null
          action_type?: string
          created_at?: string | null
          id?: string
          ip_address?: string | null
          user_id?: string | null
          window_start?: string
        }
        Relationships: []
      }
      referral_earnings: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          referred_user_id: string
          referrer_id: string
          transaction_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          referred_user_id: string
          referrer_id: string
          transaction_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          referred_user_id?: string
          referrer_id?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_earnings_referred_user_id_fkey"
            columns: ["referred_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_earnings_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_earnings_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      service_prices: {
        Row: {
          country: string
          created_at: string | null
          id: string
          last_paid_price_usd: number
          last_price_updated_at: string | null
          service_code: string
        }
        Insert: {
          country: string
          created_at?: string | null
          id?: string
          last_paid_price_usd: number
          last_price_updated_at?: string | null
          service_code: string
        }
        Update: {
          country?: string
          created_at?: string | null
          id?: string
          last_paid_price_usd?: number
          last_price_updated_at?: string | null
          service_code?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          available_count: number | null
          category: string | null
          icon: string | null
          id: number
          is_active: boolean | null
          last_updated: string | null
          price: number
          profit_margin: number | null
          service_code: string
          service_name: string
        }
        Insert: {
          available_count?: number | null
          category?: string | null
          icon?: string | null
          id?: number
          is_active?: boolean | null
          last_updated?: string | null
          price: number
          profit_margin?: number | null
          service_code: string
          service_name: string
        }
        Update: {
          available_count?: number | null
          category?: string | null
          icon?: string | null
          id?: number
          is_active?: boolean | null
          last_updated?: string | null
          price?: number
          profit_margin?: number | null
          service_code?: string
          service_name?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          description: string | null
          id: string
          key: string
          updated_at: string | null
          updated_by: string | null
          value: Json
        }
        Insert: {
          description?: string | null
          id?: string
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: Json
        }
        Update: {
          description?: string | null
          id?: string
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      telegram_bots: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          bot_name: string
          bot_token: string
          bot_username: string
          created_at: string
          id: string
          is_active: boolean
          owner_id: string
          pending_balance: number | null
          profit_margin: number
          rejection_reason: string | null
          requested_at: string | null
          status: string | null
          theme_config: Json | null
          total_revenue: number
          total_sales: number
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          bot_name: string
          bot_token: string
          bot_username: string
          created_at?: string
          id?: string
          is_active?: boolean
          owner_id: string
          pending_balance?: number | null
          profit_margin?: number
          rejection_reason?: string | null
          requested_at?: string | null
          status?: string | null
          theme_config?: Json | null
          total_revenue?: number
          total_sales?: number
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          bot_name?: string
          bot_token?: string
          bot_username?: string
          created_at?: string
          id?: string
          is_active?: boolean
          owner_id?: string
          pending_balance?: number | null
          profit_margin?: number
          rejection_reason?: string | null
          requested_at?: string | null
          status?: string | null
          theme_config?: Json | null
          total_revenue?: number
          total_sales?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_recurring_broadcast: {
        Row: {
          created_at: string
          created_by: string
          id: string
          image_url: string | null
          interval_minutes: number
          is_active: boolean
          last_cursor: number | null
          last_sent_at: string | null
          message: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          image_url?: string | null
          interval_minutes?: number
          is_active?: boolean
          last_cursor?: number | null
          last_sent_at?: string | null
          message: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          image_url?: string | null
          interval_minutes?: number
          is_active?: boolean
          last_cursor?: number | null
          last_sent_at?: string | null
          message?: string
          updated_at?: string
        }
        Relationships: []
      }
      telegram_recurring_messages: {
        Row: {
          id: string
          message_id: number
          sent_at: string
          telegram_id: number
        }
        Insert: {
          id?: string
          message_id: number
          sent_at?: string
          telegram_id: number
        }
        Update: {
          id?: string
          message_id?: number
          sent_at?: string
          telegram_id?: number
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string | null
          description: string | null
          id: string
          metadata: Json | null
          payment_id: string | null
          payment_method: string | null
          processed_at: string | null
          source_bot_id: string | null
          status: Database["public"]["Enums"]["transaction_status"] | null
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          payment_id?: string | null
          payment_method?: string | null
          processed_at?: string | null
          source_bot_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"] | null
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          payment_id?: string | null
          payment_method?: string | null
          processed_at?: string | null
          source_bot_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"] | null
          type?: Database["public"]["Enums"]["transaction_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_source_bot_id_fkey"
            columns: ["source_bot_id"]
            isOneToOne: false
            referencedRelation: "telegram_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      user_bot_balances: {
        Row: {
          balance: number
          bot_id: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          bot_id: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          bot_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_bot_balances_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "telegram_bots"
            referencedColumns: ["id"]
          },
        ]
      }
      user_favorite_services: {
        Row: {
          created_at: string | null
          id: string
          service_code: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          service_code: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          service_code?: string
          user_id?: string
        }
        Relationships: []
      }
      user_restrictions: {
        Row: {
          created_at: string
          id: string
          reason: string | null
          restricted_by: string
          restricted_until: string
          restriction_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          reason?: string | null
          restricted_by: string
          restricted_until: string
          restriction_type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string | null
          restricted_by?: string
          restricted_until?: string
          restriction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_risk_scores: {
        Row: {
          created_at: string | null
          factors: Json | null
          id: string
          last_calculated: string | null
          risk_score: number | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          factors?: Json | null
          id?: string
          last_calculated?: string | null
          risk_score?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          factors?: Json | null
          id?: string
          last_calculated?: string | null
          risk_score?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      withdrawal_requests: {
        Row: {
          amount: number
          bot_id: string
          created_at: string
          id: string
          pix_key: string
          processed_at: string | null
          processed_by: string | null
          rejection_reason: string | null
          requested_at: string
          status: string
          user_id: string
        }
        Insert: {
          amount: number
          bot_id: string
          created_at?: string
          id?: string
          pix_key: string
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_at?: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          bot_id?: string
          created_at?: string
          id?: string
          pix_key?: string
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawal_requests_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "telegram_bots"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      deduct_balance: {
        Args: { amount_delta: number; target_user_id: string }
        Returns: boolean
      }
      deduct_bot_balance: {
        Args: {
          amount_delta: number
          target_bot_id: string
          target_user_id: string
        }
        Returns: boolean
      }
      ensure_bot_balance: {
        Args: { target_bot_id: string; target_user_id: string }
        Returns: undefined
      }
      get_bot_balance: {
        Args: { target_bot_id: string; target_user_id: string }
        Returns: number
      }
      get_bot_customers: {
        Args: { target_bot_id: string }
        Returns: {
          balance: number
          created_at: string
          telegram_username: string
          unique_id: number
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_balance: {
        Args: { amount_delta: number; target_user_id: string }
        Returns: undefined
      }
      increment_bot_balance: {
        Args: {
          amount_delta: number
          target_bot_id: string
          target_user_id: string
        }
        Returns: undefined
      }
      is_bot_admin: {
        Args: { _bot_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      activation_status:
        | "pending"
        | "waiting_sms"
        | "completed"
        | "cancelled"
        | "expired"
      app_role: "admin" | "user"
      transaction_status: "pending" | "completed" | "failed" | "cancelled"
      transaction_type: "recharge" | "purchase" | "refund"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      activation_status: [
        "pending",
        "waiting_sms",
        "completed",
        "cancelled",
        "expired",
      ],
      app_role: ["admin", "user"],
      transaction_status: ["pending", "completed", "failed", "cancelled"],
      transaction_type: ["recharge", "purchase", "refund"],
    },
  },
} as const
