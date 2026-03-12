-- ==========================================
-- MILLIYTEST: ROLE-BASED ACCESS CONTROL (RBAC)
-- Ushbu kodni Supabase SQL Editor-da run qiling
-- ==========================================

-- 1. PROFILES jadvaliga 'role' ustunini qo'shish
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student' 
CHECK (role IN ('student', 'admin'));

-- 2. Ma'lum bir foydalanuvchini ADMIN qilish (O'zingizni UUID-ni qo'ying)
-- Buning uchun auth.users jadvalidan ID-ingizni oling:
-- UPDATE profiles SET role = 'admin' WHERE id = '1fb94033-5c89-4963-85ff-2548d1067b3b';

-- 3. RLS POLITIKALARINI YANGILASH (Xavfsizlikni kuchaytirish)

-- QUESTIONS: Faqat adminlar o'zgartira oladi
DROP POLICY IF EXISTS "Anyone can insert questions" ON questions;
DROP POLICY IF EXISTS "Anyone can update questions" ON questions;
DROP POLICY IF EXISTS "Anyone can delete questions" ON questions;

CREATE POLICY "Admins can manage questions" 
ON questions FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- MOCK_TESTS: Faqat adminlar o'zgartira oladi
DROP POLICY IF EXISTS "Anyone can insert mock_tests" ON mock_tests;
CREATE POLICY "Admins can manage mock_tests" 
ON mock_tests FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- SMART_ADS: Faqat adminlar o'zgartira oladi
DROP POLICY IF EXISTS "Anyone can manage smart_ads" ON smart_ads;
CREATE POLICY "Admins can manage smart_ads" 
ON smart_ads FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- MOCK_REGISTRATIONS: Registratsiyalarni faqat adminlar tasdiqlay oladi (update)
DROP POLICY IF EXISTS "Anyone can update mock_registrations" ON mock_registrations;
CREATE POLICY "Admins can update registrations" 
ON mock_registrations FOR UPDATE 
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- 4. FUNKSIYA: Foydalanuvchi rolini tekshirish (Optional but handy)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
