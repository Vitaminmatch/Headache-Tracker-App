/*
# Add weather location columns to profiles table

## Changes

1. Modified Tables
- `profiles`: add three nullable columns for weather location settings
  - `weather_city` (text) — Japanese city name e.g. "東京", "大阪"
  - `weather_lat` (double precision) — latitude for Open-Meteo API
  - `weather_lon` (double precision) — longitude for Open-Meteor API

2. Security
- No new policies needed; existing owner-scoped UPDATE policy on profiles covers the new columns.
- Grant already in place: UPDATE on profiles TO authenticated.
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'weather_city') THEN
    ALTER TABLE profiles ADD COLUMN weather_city text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'weather_lat') THEN
    ALTER TABLE profiles ADD COLUMN weather_lat double precision;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'weather_lon') THEN
    ALTER TABLE profiles ADD COLUMN weather_lon double precision;
  END IF;
END $$;
