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
      brands: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          logo_path: string | null
          logo_url: string | null
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          logo_path?: string | null
          logo_url?: string | null
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          logo_path?: string | null
          logo_url?: string | null
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description_ar: string | null
          description_fr: string | null
          id: string
          image_path: string | null
          image_url: string | null
          is_active: boolean
          name_ar: string
          name_fr: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_ar?: string | null
          description_fr?: string | null
          id?: string
          image_path?: string | null
          image_url?: string | null
          is_active?: boolean
          name_ar: string
          name_fr: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description_ar?: string | null
          description_fr?: string | null
          id?: string
          image_path?: string | null
          image_url?: string | null
          is_active?: boolean
          name_ar?: string
          name_fr?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          status: Database["public"]["Enums"]["contact_status"]
          subject: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          status?: Database["public"]["Enums"]["contact_status"]
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          status?: Database["public"]["Enums"]["contact_status"]
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      delivery_settings: {
        Row: {
          created_at: string
          estimated_days_max: number | null
          estimated_days_min: number | null
          fee: number
          free_shipping_threshold: number | null
          governorates: string[]
          id: string
          is_active: boolean
          sort_order: number
          updated_at: string
          zone_name_ar: string
          zone_name_fr: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estimated_days_max?: number | null
          estimated_days_min?: number | null
          fee?: number
          free_shipping_threshold?: number | null
          governorates?: string[]
          id?: string
          is_active?: boolean
          sort_order?: number
          updated_at?: string
          zone_name_ar: string
          zone_name_fr: string
        }
        Update: {
          created_at?: string
          estimated_days_max?: number | null
          estimated_days_min?: number | null
          fee?: number
          free_shipping_threshold?: number | null
          governorates?: string[]
          id?: string
          is_active?: boolean
          sort_order?: number
          updated_at?: string
          zone_name_ar?: string
          zone_name_fr?: string
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          code: string
          created_at: string
          description: string | null
          discount_type: Database["public"]["Enums"]["discount_type"]
          ends_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          min_order_amount: number | null
          starts_at: string | null
          updated_at: string
          used_count: number
          value: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          discount_type: Database["public"]["Enums"]["discount_type"]
          ends_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_order_amount?: number | null
          starts_at?: string | null
          updated_at?: string
          used_count?: number
          value: number
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: Database["public"]["Enums"]["discount_type"]
          ends_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_order_amount?: number | null
          starts_at?: string | null
          updated_at?: string
          used_count?: number
          value?: number
        }
        Relationships: []
      }
      homepage_sections: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          id: string
          image_path: string | null
          image_url: string | null
          is_active: boolean
          link_url: string | null
          section_key: string
          sort_order: number
          subtitle_ar: string | null
          subtitle_fr: string | null
          title_ar: string | null
          title_fr: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          image_path?: string | null
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          section_key: string
          sort_order?: number
          subtitle_ar?: string | null
          subtitle_fr?: string | null
          title_ar?: string | null
          title_fr?: string | null
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          image_path?: string | null
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          section_key?: string
          sort_order?: number
          subtitle_ar?: string | null
          subtitle_fr?: string | null
          title_ar?: string | null
          title_fr?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      inventory_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          movement_type: Database["public"]["Enums"]["inventory_movement_type"]
          order_id: string | null
          quantity_change: number
          reason: string | null
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          movement_type: Database["public"]["Enums"]["inventory_movement_type"]
          order_id?: string | null
          quantity_change: number
          reason?: string | null
          updated_at?: string
          variant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          movement_type?: Database["public"]["Enums"]["inventory_movement_type"]
          order_id?: string | null
          quantity_change?: number
          reason?: string | null
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          audience: Database["public"]["Enums"]["notification_audience"]
          body: string | null
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          type: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          audience?: Database["public"]["Enums"]["notification_audience"]
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          audience?: Database["public"]["Enums"]["notification_audience"]
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          color: string | null
          created_at: string
          id: string
          line_total: number
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          sku: string | null
          storage_gb: number | null
          unit_price: number
          updated_at: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          line_total: number
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          sku?: string | null
          storage_gb?: number | null
          unit_price: number
          updated_at?: string
          variant_id?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          line_total?: number
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          sku?: string | null
          storage_gb?: number | null
          unit_price?: number
          updated_at?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address_extra: string | null
          city: string
          created_at: string
          customer_email: string | null
          customer_name: string
          customer_phone: string
          delivery_fee: number
          discount_amount: number
          discount_code_id: string | null
          governorate: string
          id: string
          idempotency_key: string | null
          notes: string | null
          order_number: string
          payment_method: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          postal_code: string | null
          request_fingerprint: string | null
          shipping_address: string
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address_extra?: string | null
          city: string
          created_at?: string
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          delivery_fee?: number
          discount_amount?: number
          discount_code_id?: string | null
          governorate: string
          id?: string
          idempotency_key?: string | null
          notes?: string | null
          order_number?: string
          payment_method?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          postal_code?: string | null
          request_fingerprint?: string | null
          shipping_address: string
          status?: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address_extra?: string | null
          city?: string
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          delivery_fee?: number
          discount_amount?: number
          discount_code_id?: string | null
          governorate?: string
          id?: string
          idempotency_key?: string | null
          notes?: string | null
          order_number?: string
          payment_method?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          postal_code?: string | null
          request_fingerprint?: string | null
          shipping_address?: string
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_discount_code_id_fkey"
            columns: ["discount_code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt_ar: string | null
          alt_fr: string | null
          created_at: string
          id: string
          product_id: string
          sort_order: number
          storage_path: string | null
          updated_at: string
          url: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          alt_ar?: string | null
          alt_fr?: string | null
          created_at?: string
          id?: string
          product_id: string
          sort_order?: number
          storage_path?: string | null
          updated_at?: string
          url?: string
          variant_id?: string | null
        }
        Update: {
          alt_ar?: string | null
          alt_fr?: string | null
          created_at?: string
          id?: string
          product_id?: string
          sort_order?: number
          storage_path?: string | null
          updated_at?: string
          url?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          color: string | null
          created_at: string
          id: string
          is_active: boolean
          price: number | null
          product_id: string
          sku: string | null
          stock: number
          storage_gb: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          price?: number | null
          product_id: string
          sku?: string | null
          stock?: number
          storage_gb?: number | null
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          price?: number | null
          product_id?: string
          sku?: string | null
          stock?: number
          storage_gb?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          accessories_ar: string | null
          accessories_fr: string | null
          battery_health: number | null
          brand_id: string
          category_id: string
          compare_at_price: number | null
          condition: Database["public"]["Enums"]["product_condition"]
          cosmetic_condition_ar: string | null
          cosmetic_condition_fr: string | null
          created_at: string
          description_ar: string | null
          description_fr: string | null
          id: string
          is_best_seller: boolean
          is_featured: boolean
          is_new_arrival: boolean
          is_on_offer: boolean
          name: string
          price: number
          published_at: string | null
          sales_count: number
          slug: string
          specs: NonNullable<Json>
          status: Database["public"]["Enums"]["product_status"]
          updated_at: string
          warranty_ar: string | null
          warranty_fr: string | null
        }
        ComputedFields: never
        Insert: {
          accessories_ar?: string | null
          accessories_fr?: string | null
          battery_health?: number | null
          brand_id: string
          category_id: string
          compare_at_price?: number | null
          condition: Database["public"]["Enums"]["product_condition"]
          cosmetic_condition_ar?: string | null
          cosmetic_condition_fr?: string | null
          created_at?: string
          description_ar?: string | null
          description_fr?: string | null
          id?: string
          is_best_seller?: boolean
          is_featured?: boolean
          is_new_arrival?: boolean
          is_on_offer?: boolean
          name: string
          price: number
          published_at?: string | null
          sales_count?: number
          slug: string
          specs?: NonNullable<Json>
          status?: Database["public"]["Enums"]["product_status"]
          updated_at?: string
          warranty_ar?: string | null
          warranty_fr?: string | null
        }
        Update: {
          accessories_ar?: string | null
          accessories_fr?: string | null
          battery_health?: number | null
          brand_id?: string
          category_id?: string
          compare_at_price?: number | null
          condition?: Database["public"]["Enums"]["product_condition"]
          cosmetic_condition_ar?: string | null
          cosmetic_condition_fr?: string | null
          created_at?: string
          description_ar?: string | null
          description_fr?: string | null
          id?: string
          is_best_seller?: boolean
          is_featured?: boolean
          is_new_arrival?: boolean
          is_on_offer?: boolean
          name?: string
          price?: number
          published_at?: string | null
          sales_count?: number
          slug?: string
          specs?: NonNullable<Json>
          status?: Database["public"]["Enums"]["product_status"]
          updated_at?: string
          warranty_ar?: string | null
          warranty_fr?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          preferred_locale: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          preferred_locale?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          preferred_locale?: string
          updated_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          author_name: string
          comment: string
          created_at: string
          id: string
          product_id: string
          rating: number
          status: Database["public"]["Enums"]["review_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          comment: string
          created_at?: string
          id?: string
          product_id: string
          rating: number
          status?: Database["public"]["Enums"]["review_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          author_name?: string
          comment?: string
          created_at?: string
          id?: string
          product_id?: string
          rating?: number
          status?: Database["public"]["Enums"]["review_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      store_settings: {
        Row: {
          address: string | null
          created_at: string
          currency: string
          default_delivery_fee: number | null
          delivery_days_max: number | null
          delivery_days_min: number | null
          delivery_enabled: boolean
          email: string | null
          facebook_url: string | null
          free_delivery_threshold: number | null
          id: string
          instagram_url: string | null
          logo_path: string | null
          logo_url: string | null
          opening_hours_ar: string | null
          opening_hours_fr: string | null
          phone: string | null
          singleton: boolean
          store_name: string
          tiktok_url: string | null
          updated_at: string
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          currency?: string
          default_delivery_fee?: number | null
          delivery_days_max?: number | null
          delivery_days_min?: number | null
          delivery_enabled?: boolean
          email?: string | null
          facebook_url?: string | null
          free_delivery_threshold?: number | null
          id?: string
          instagram_url?: string | null
          logo_path?: string | null
          logo_url?: string | null
          opening_hours_ar?: string | null
          opening_hours_fr?: string | null
          phone?: string | null
          singleton?: boolean
          store_name?: string
          tiktok_url?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          currency?: string
          default_delivery_fee?: number | null
          delivery_days_max?: number | null
          delivery_days_min?: number | null
          delivery_enabled?: boolean
          email?: string | null
          facebook_url?: string | null
          free_delivery_threshold?: number | null
          id?: string
          instagram_url?: string | null
          logo_path?: string | null
          logo_url?: string | null
          opening_hours_ar?: string | null
          opening_hours_fr?: string | null
          phone?: string | null
          singleton?: boolean
          store_name?: string
          tiktok_url?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          created_at: string
          id: string
          product_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _place_order_impl: {
        Args: { _customer: Json; _idempotency_key: string; _items: Json }
        Returns: Json
      }
      _price_cart: {
        Args: { _governorate: string; _items: Json; _lock: boolean }
        Returns: Json
      }
      can_review_product: { Args: { _product_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      admin_update_order_status: {
        Args: { _next_status: Database["public"]["Enums"]["order_status"]; _order_id: string }
        Returns: Json
      }
      admin_adjust_inventory: {
        Args: { _quantity: number; _reason?: string | null; _variant_id: string }
        Returns: Json
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_allowed_image: { Args: { _name: string }; Returns: boolean }
      is_published_product_image: { Args: { _path: string }; Returns: boolean }
      normalize_tn_phone: { Args: { _phone: string }; Returns: string }
      place_order: {
        Args: { _customer: Json; _idempotency_key: string; _items: Json }
        Returns: Json
      }
      promote_to_admin: { Args: { _email: string }; Returns: string }
      quote_order: {
        Args: { _governorate?: string; _items: Json }
        Returns: Json
      }
      revoke_admin: { Args: { _email: string }; Returns: string }
      submit_contact_message: {
        Args: {
          _email: string
          _message: string
          _name: string
          _phone?: string
          _subject?: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "customer"
      contact_status: "new" | "read" | "archived"
      discount_type: "percentage" | "fixed"
      inventory_movement_type: "restock" | "sale" | "return" | "adjustment"
      notification_audience: "user" | "admin"
      order_status:
        | "pending"
        | "confirmed"
        | "processing"
        | "shipped"
        | "delivered"
        | "cancelled"
        | "refunded"
      payment_status: "unpaid" | "paid" | "refunded"
      product_condition: "like_new" | "excellent" | "good" | "fair"
      product_status: "draft" | "published" | "archived"
      review_status: "pending" | "approved" | "rejected"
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
      app_role: ["admin", "customer"],
      contact_status: ["new", "read", "archived"],
      discount_type: ["percentage", "fixed"],
      inventory_movement_type: ["restock", "sale", "return", "adjustment"],
      notification_audience: ["user", "admin"],
      order_status: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "refunded",
      ],
      payment_status: ["unpaid", "paid", "refunded"],
      product_condition: ["like_new", "excellent", "good", "fair"],
      product_status: ["draft", "published", "archived"],
      review_status: ["pending", "approved", "rejected"],
    },
  },
} as const
