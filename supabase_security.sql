-- XAVFSIZLIK VA UNUMDORLIK UCHUN SUPABASE SQL SKRIPTI
-- 1. Ushbu koddan barchasini nusxalab (Ctrl+A, Ctrl+C) oling.
-- 2. Supabase qismingizga kirib SQL Editor bo'limida yangi so'rov sifatida qo'shing.
-- 3. "Run" (Ishga tushirish) tugmasini bosing.

-- ==========================================
-- 1. SERVER VAQTINI OLISH FUNKSIYASI
-- ==========================================
-- Foydalanuvchi soatni o'zgartirib aldamasligi uchun
CREATE OR REPLACE FUNCTION get_server_time()
RETURNS TIMESTAMP WITH TIME ZONE AS $$
BEGIN
  RETURN NOW();
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- 2. ODDIY TEST NATIJASINI HISOBLASH (submit_test)
-- ==========================================
-- Foydalanuvchi qaysi savolga nima belgilaganini jo'natadi, 
-- backend esa ballni o'zi hisoblab results jadvaliga yozadi.
CREATE OR REPLACE FUNCTION submit_test(p_user_id UUID, p_subject_id INT, p_answers JSONB)
RETURNS JSONB AS $$
DECLARE
    v_score INT := 0;
    v_total INT := 0;
    v_question_id TEXT;
    v_user_ans INT;
    v_correct_ans INT;
    v_result_id INT;
BEGIN
    -- Har bir javobni aylanib chiqish (key, value)
    FOR v_question_id, v_user_ans IN SELECT * FROM jsonb_each(p_answers)
    LOOP
        v_total := v_total + 1;
        
        -- Bazadan rostdan shu savolning to'g'ri javobini topish
        SELECT correct_option_idx INTO v_correct_ans 
        FROM questions 
        WHERE id = v_question_id::INT;

        IF v_correct_ans = v_user_ans::INT THEN
            v_score := v_score + 1;
        END IF;

    END LOOP;

    -- Natijani bazaga saqlash
    INSERT INTO results (user_id, subject_id, score, total, user_answers)
    VALUES (p_user_id, p_subject_id, v_score, v_total, p_answers)
    RETURNING id INTO v_result_id;

    RETURN jsonb_build_object(
        'result_id', v_result_id,
        'score', v_score,
        'total', v_total
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- 3. MOCK TEST NATIJASINI HISOBLASH (submit_mock_test)
-- ==========================================
-- Mock testni yakunlaganda mock_registrations jadvalini yangilaydi
CREATE OR REPLACE FUNCTION submit_mock_test(p_registration_id INT, p_answers JSONB)
RETURNS JSONB AS $$
DECLARE
    v_score INT := 0;
    v_total INT := 0;
    v_question_id TEXT;
    v_user_ans INT;
    v_correct_ans INT;
BEGIN
    -- Paritial or full check?
    FOR v_question_id, v_user_ans IN SELECT * FROM jsonb_each(p_answers)
    LOOP
        v_total := v_total + 1;
        SELECT correct_option_idx INTO v_correct_ans FROM questions WHERE id = v_question_id::INT;
        IF v_correct_ans = v_user_ans::INT THEN
            v_score := v_score + 1;
        END IF;
    END LOOP;

    -- Update registration with the correct score
    UPDATE mock_registrations
    SET score = v_score,
        user_answers = p_answers,
        completed_at = NOW()
    WHERE id = p_registration_id;

    RETURN jsonb_build_object(
        'score', v_score,
        'total', v_total
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ==========================================
-- 4. REYTING DOSKASI (LEADERBOARD_VIEW)
-- ==========================================
-- Minglab foydalanuvchilarni Frontend'da emas, to'g'ridan-to'g'ri orqa fonda tezkor hisoblash:
DROP VIEW IF EXISTS leaderboard_view;
CREATE VIEW leaderboard_view AS
SELECT 
    r.user_id,
    p.name AS user_name,
    COUNT(r.id) AS tests_count,
    SUM(r.score) AS total_score,
    SUM(r.total) AS total_questions
FROM results r
JOIN profiles p ON r.user_id = p.id
GROUP BY r.user_id, p.name
ORDER BY total_score DESC NULLS LAST
LIMIT 50;

-- Xavfsizlik bo'yicha view'ga ham hamma o'qishi uchun ruxsat:
GRANT SELECT ON leaderboard_view TO authenticated, anon;
