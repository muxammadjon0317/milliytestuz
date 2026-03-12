-- =====================================================
-- MILLIYTEST.UZ — TO'LIQ SQL SETUP FAYLI
-- Bu kodni Supabase "SQL Editor" da bir marta run qiling
-- =====================================================

-- 1. PROFILES jadvali yangi ustunlar
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS telegram_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS chat_id TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT false;

-- 2. NOTIFICATIONS jadvali (In-App va Browser Push uchun)
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    type TEXT DEFAULT 'system',
    link TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS yoqish (Har foydalanuvchi faqat o'zining xabarlarini ko'radi)
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
CREATE POLICY "Users can view their own notifications" 
    ON notifications FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;
CREATE POLICY "Users can update their own notifications" 
    ON notifications FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role insert notifications" ON notifications;
CREATE POLICY "Service role insert notifications"
    ON notifications FOR INSERT WITH CHECK (true);

-- Realtime yoqish
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- 3. BOT_BROADCASTS jadvali
CREATE TABLE IF NOT EXISTS bot_broadcasts (
    id SERIAL PRIMARY KEY,
    admin_id UUID REFERENCES auth.users(id),
    message_text TEXT NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    success_count INT DEFAULT 0
);

-- 4. LEADERBOARD VIEW (Reyting Doskasi uchun)
-- Avval mavjud bo'lsa, o'chirib qayta yaratamiz
DROP VIEW IF EXISTS leaderboard_view;

CREATE VIEW leaderboard_view AS
SELECT 
    r.user_id,
    p.name AS user_name,
    COUNT(r.id) AS tests_count,
    SUM(r.score) AS total_score,
    SUM(r.total) AS total_questions
FROM results r
JOIN profiles p ON p.id = r.user_id
WHERE p.is_banned IS NOT TRUE
GROUP BY r.user_id, p.name
ORDER BY total_score DESC
LIMIT 50;

-- 5. submit_test RPC (Oddiy test natijasini saqlash)
DROP FUNCTION IF EXISTS submit_test(uuid, integer, jsonb);
DROP FUNCTION IF EXISTS submit_test(uuid, int, jsonb);
CREATE OR REPLACE FUNCTION submit_test(
    p_user_id UUID,
    p_subject_id INT,
    p_answers JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_question RECORD;
    v_correct_count INT := 0;
    v_total_count INT := 0;
    v_result_id INT;
    v_user_answer INT;
BEGIN
    -- Har bir javobni tekshiramiz
    FOR v_question IN 
        SELECT id, correct_option_idx 
        FROM questions 
        WHERE id::TEXT = ANY(SELECT jsonb_object_keys(p_answers))
          AND subject_id = p_subject_id
    LOOP
        v_total_count := v_total_count + 1;
        v_user_answer := (p_answers ->> v_question.id::TEXT)::INT;
        IF v_user_answer = v_question.correct_option_idx THEN
            v_correct_count := v_correct_count + 1;
        END IF;
    END LOOP;
    
    IF v_total_count = 0 THEN
        v_total_count := jsonb_array_length(ARRAY(SELECT jsonb_object_keys(p_answers))::jsonb);
        IF v_total_count = 0 THEN v_total_count := 10; END IF;
    END IF;

    -- Natijani saqlaymiz
    INSERT INTO results (user_id, subject_id, score, total, user_answers, created_at)
    VALUES (p_user_id, p_subject_id, v_correct_count, v_total_count, p_answers, NOW())
    RETURNING id INTO v_result_id;

    RETURN jsonb_build_object(
        'result_id', v_result_id,
        'score', v_correct_count,
        'total', v_total_count
    );
END;
$$;

-- 6. submit_mock_test RPC (Mock test natijasini saqlash)
DROP FUNCTION IF EXISTS submit_mock_test(integer, jsonb);
DROP FUNCTION IF EXISTS submit_mock_test(int, jsonb);
CREATE OR REPLACE FUNCTION submit_mock_test(
    p_registration_id INT,
    p_answers JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_question RECORD;
    v_correct_count INT := 0;
    v_user_answer INT;
    v_mock_id INT;
BEGIN
    -- Registration dan mock_test_id ni olamiz
    SELECT mock_test_id INTO v_mock_id 
    FROM mock_registrations WHERE id = p_registration_id;
    
    -- Har bir javobni tekshiramiz
    FOR v_question IN 
        SELECT id, correct_option_idx 
        FROM questions 
        WHERE id::TEXT = ANY(SELECT jsonb_object_keys(p_answers))
    LOOP
        v_user_answer := (p_answers ->> v_question.id::TEXT)::INT;
        IF v_user_answer = v_question.correct_option_idx THEN
            v_correct_count := v_correct_count + 1;
        END IF;
    END LOOP;

    -- Natijani saqlaymiz
    UPDATE mock_registrations 
    SET 
        score = v_correct_count,
        user_answers = p_answers,
        completed_at = NOW()
    WHERE id = p_registration_id;
END;
$$;

-- 7. get_server_time RPC (Soatni backenddan olish)
DROP FUNCTION IF EXISTS get_server_time();
CREATE OR REPLACE FUNCTION get_server_time()
RETURNS TIMESTAMPTZ
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT NOW();
$$;

-- 8. RESULTS jadvaliga user_answers va total ustunlari yo'q bo'lsa qo'shamiz
ALTER TABLE results 
ADD COLUMN IF NOT EXISTS user_answers JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS total INT DEFAULT 10;

-- 9. RLS bloklangan foydalanuvchilarni testlardan mahrum qilish
-- (Ixtiyoriy: RLS questions jadvalida yoqilgan bo'lsa)
-- DROP POLICY IF EXISTS "Banned users cannot access questions" ON questions;
-- CREATE POLICY "Banned users cannot access questions" ON questions 
--     FOR SELECT USING (
--         NOT EXISTS (
--             SELECT 1 FROM profiles 
--             WHERE profiles.id = auth.uid() AND profiles.is_banned = true
--         )
--     );

SELECT 'Barcha SQL muvaffaqiyatli o''rnatildi! MilliyTest tayyor.' AS status;

-- =====================================================
-- RLS FIX — Admin panel uchun (localStorage auth)
-- Bu kodni Supabase SQL Editor da alohida RUN qiling
-- =====================================================

-- SUBJECTS jadvali RLS
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read subjects" ON subjects;
CREATE POLICY "Public can read subjects"
    ON subjects FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can insert subjects" ON subjects;
CREATE POLICY "Anyone can insert subjects"
    ON subjects FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update subjects" ON subjects;
CREATE POLICY "Anyone can update subjects"
    ON subjects FOR UPDATE USING (true);

-- QUESTIONS jadvali RLS
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read questions" ON questions;
CREATE POLICY "Public can read questions"
    ON questions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can insert questions" ON questions;
CREATE POLICY "Anyone can insert questions"
    ON questions FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update questions" ON questions;
CREATE POLICY "Anyone can update questions"
    ON questions FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Anyone can delete questions" ON questions;
CREATE POLICY "Anyone can delete questions"
    ON questions FOR DELETE USING (true);

-- MOCK_TESTS jadvali RLS
ALTER TABLE mock_tests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read mock_tests" ON mock_tests;
CREATE POLICY "Public can read mock_tests"
    ON mock_tests FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can insert mock_tests" ON mock_tests;
CREATE POLICY "Anyone can insert mock_tests"
    ON mock_tests FOR INSERT WITH CHECK (true);

-- RESULTS jadvali RLS
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can read own results" ON results;
CREATE POLICY "Users can read own results"
    ON results FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can insert results" ON results;
CREATE POLICY "Anyone can insert results"
    ON results FOR INSERT WITH CHECK (true);

-- SMART_ADS jadvali RLS
ALTER TABLE smart_ads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read smart_ads" ON smart_ads;
CREATE POLICY "Public can read smart_ads"
    ON smart_ads FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can manage smart_ads" ON smart_ads;
CREATE POLICY "Anyone can manage smart_ads"
    ON smart_ads FOR ALL USING (true);

-- MOCK_REGISTRATIONS jadvali RLS
ALTER TABLE mock_registrations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read mock_registrations" ON mock_registrations;
CREATE POLICY "Anyone can read mock_registrations"
    ON mock_registrations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can insert mock_registrations" ON mock_registrations;
CREATE POLICY "Anyone can insert mock_registrations"
    ON mock_registrations FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update mock_registrations" ON mock_registrations;
CREATE POLICY "Anyone can update mock_registrations"
    ON mock_registrations FOR UPDATE USING (true);

-- PROFILES jadvali RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read profiles" ON profiles;
CREATE POLICY "Anyone can read profiles"
    ON profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Anyone can insert profiles" ON profiles;
CREATE POLICY "Anyone can insert profiles"
    ON profiles FOR INSERT WITH CHECK (true);

SELECT 'RLS politikalar muvaffaqiyatli o''rnatildi!' AS status;

