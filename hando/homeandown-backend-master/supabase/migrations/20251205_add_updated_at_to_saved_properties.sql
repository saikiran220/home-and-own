-- Add updated_at column to saved_properties table if it doesn't exist
-- This migration ensures the saved_properties table has all required columns

-- Add updated_at column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'saved_properties' 
    AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE public.saved_properties 
    ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
    
    -- Update existing rows to have updated_at = created_at
    UPDATE public.saved_properties 
    SET updated_at = created_at 
    WHERE updated_at IS NULL;
    
    RAISE NOTICE 'Added updated_at column to saved_properties table';
  ELSE
    RAISE NOTICE 'updated_at column already exists in saved_properties table';
  END IF;
END $$;

-- Create or replace trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_saved_properties_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_saved_properties_updated_at ON public.saved_properties;
CREATE TRIGGER update_saved_properties_updated_at
  BEFORE UPDATE ON public.saved_properties
  FOR EACH ROW
  EXECUTE FUNCTION public.update_saved_properties_updated_at();

-- Ensure the table exists with all required columns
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

-- Enable Row Level Security if not already enabled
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

-- Create indexes for performance (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_saved_properties_user_id ON public.saved_properties(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_properties_property_id ON public.saved_properties(property_id);
CREATE INDEX IF NOT EXISTS idx_saved_properties_saved_at ON public.saved_properties(saved_at DESC);
CREATE INDEX IF NOT EXISTS idx_saved_properties_user_property ON public.saved_properties(user_id, property_id);

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_properties TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.saved_properties IS 'Stores properties that buyers have saved/favorited';
COMMENT ON COLUMN public.saved_properties.user_id IS 'ID of the user who saved the property';
COMMENT ON COLUMN public.saved_properties.property_id IS 'ID of the saved property';
COMMENT ON COLUMN public.saved_properties.notes IS 'Optional notes added by the user about this saved property';
COMMENT ON COLUMN public.saved_properties.saved_at IS 'Timestamp when the property was first saved';
COMMENT ON COLUMN public.saved_properties.created_at IS 'Timestamp when the record was created';
COMMENT ON COLUMN public.saved_properties.updated_at IS 'Timestamp when the record was last updated';

