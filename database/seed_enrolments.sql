-- Demo weekly rosters at external venues. Run AFTER database_schema.sql and the other seed files (it needs class_enrollment).
-- Up to 3 active members of each venue are put on each of that venue's weekly classes they may join, and booked into its
-- coming (Scheduled) sessions, exactly as a sign-up in the portal would do. Safe to run more than once.

INSERT INTO class_enrollment (user_id, template_id, enrolled_at)
SELECT user_id, template_id, TIMESTAMPTZ '2026-10-01 09:00+08'
  FROM (
    SELECT sp.user_id, t.id AS template_id,
           row_number() OVER (PARTITION BY t.id ORDER BY sp.member_no) AS rn
      FROM class_template t
      JOIN student_profile sp ON sp.dojo_id = t.dojo_id
      JOIN membership m ON m.user_id = sp.user_id AND m.account_status = 'Active'
     WHERE t.dojo_id <> 'hq' AND NOT t.is_private
       AND (   (t.kids_only AND sp.age_group = 'Child')
            OR (NOT t.kids_only AND t.class_type = 'Mixed')
            OR (NOT t.kids_only AND t.class_type = 'Adults' AND sp.age_group = 'Adult'))
  ) x
 WHERE rn <= 3
ON CONFLICT (user_id, template_id) DO NOTHING;

INSERT INTO class_attendance (lesson_id, user_id, attendance_status, booked_at, booked_via)
SELECT s.lesson_id, e.user_id, 'Booked', e.enrolled_at, 'roster'
  FROM class_enrollment e
  JOIN class_session s ON s.template_id = e.template_id AND s.status = 'Scheduled'
ON CONFLICT (lesson_id, user_id) DO NOTHING;
