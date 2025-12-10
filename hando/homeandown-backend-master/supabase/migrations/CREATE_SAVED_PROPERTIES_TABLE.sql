-- ============================================================================
-- CREATE saved_properties TABLE FOR BUYER FAVORITES
-- ============================================================================
-- Run this SQL in your Supabase SQL Editor to create the saved_properties table
-- This table stores properties that buyers have saved/favorited
-- ============================================================================

-- Create the saved_properties table
CREATE TABLE IF NOT EXISTS public.saved_properties (
  id uuid PRIMARY KEY DEFAULT extensions.gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  notes text,
  saved_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  -- Ensure one save per user per property (unique constraint)
  CONSTRAINT unique_user_property_save UNIQUE (user_id, property_id)
);

-- Add updated_at column if table exists but column is missing
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'saved_properties'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'saved_properties' 
    AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE public.saved_properties 
    ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
    
    -- Update existing rows
    UPDATE public.saved_properties 
    SET updated_at = COALESCE(created_at, now()) 
    WHERE updated_at IS NULL;
  END IF;
END $$;

-- Enable Row Level Security
ALTER TABLE public.saved_properties ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS saved_properties_insert_own ON public.saved_properties;
DROP POLICY IF EXISTS saved_properties_select_own ON public.saved_properties;
DROP POLICY IF EXISTS saved_properties_update_own ON public.saved_properties;
DROP POLICY IF EXISTS saved_properties_delete_own ON public.saved_properties;

-- RLS Policies for saved_properties
-- Users can only insert their own saved properties
CREATE POLICY saved_properties_insert_own ON public.saved_properties
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Users can only select their own saved properties  
CREATE POLICY saved_properties_select_own ON public.saved_properties
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Users can only update their own saved properties
CREATE POLICY saved_properties_update_own ON public.saved_properties
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can only delete their own saved properties
CREATE POLICY saved_properties_delete_own ON public.saved_properties
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_saved_properties_user_id ON public.saved_properties(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_properties_property_id ON public.saved_properties(property_id);
CREATE INDEX IF NOT EXISTS idx_saved_properties_saved_at ON public.saved_properties(saved_at DESC);
CREATE INDEX IF NOT EXISTS idx_saved_properties_user_property ON public.saved_properties(user_id, property_id);

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION public.update_saved_properties_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_saved_properties_updated_at ON public.saved_properties;
CREATE TRIGGER update_saved_properties_updated_at
  BEFORE UPDATE ON public.saved_properties
  FOR EACH ROW
  EXECUTE FUNCTION public.update_saved_properties_updated_at();

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_properties TO authenticated;

-- Add table and column comments for documentation
COMMENT ON TABLE public.saved_properties IS 'Stores properties that buyers have saved/favorited. Each user can save a property only once.';
COMMENT ON COLUMN public.saved_properties.id IS 'Primary key, auto-generated UUID';
COMMENT ON COLUMN public.saved_properties.user_id IS 'ID of the user (buyer) who saved the property. References users table.';
COMMENT ON COLUMN public.saved_properties.property_id IS 'ID of the saved property. References properties table.';
COMMENT ON COLUMN public.saved_properties.notes IS 'Optional notes added by the user about this saved property';
COMMENT ON COLUMN public.saved_properties.saved_at IS 'Timestamp when the property was first saved by the user';
COMMENT ON COLUMN public.saved_properties.created_at IS 'Timestamp when the record was created (same as saved_at for new records)';
COMMENT ON COLUMN public.saved_properties.updated_at IS 'Timestamp when the record was last updated (automatically updated on changes)';

-- ============================================================================
-- VERIFICATION QUERIES (Optional - run these to verify the table was created)
-- ============================================================================

-- Check if table exists
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'saved_properties';

-- Check table structure
-- SELECT column_name, data_type, is_nullable, column_default 
-- FROM information_schema.columns 
-- WHERE table_schema = 'public' AND table_name = 'saved_properties'
-- ORDER BY ordinal_position;

-- Check indexes
-- SELECT indexname, indexdef 
-- FROM pg_indexes 
-- WHERE tablename = 'saved_properties';

-- Check RLS policies
-- SELECT policyname, cmd, qual, with_check 
-- FROM pg_policies 
-- WHERE tablename = 'saved_properties';

