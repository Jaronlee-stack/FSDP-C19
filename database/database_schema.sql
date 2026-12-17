
\restrict BCTVhYjXc6QTzQNR9j6UNYeNFvFSyTUesnl7IpPFqW8rHTNo8HV4qSigLvwry1U

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.telegram_link_code DROP CONSTRAINT IF EXISTS telegram_link_code_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.student_profile DROP CONSTRAINT IF EXISTS student_profile_user_id_role_fkey;
ALTER TABLE IF EXISTS ONLY public.student_profile DROP CONSTRAINT IF EXISTS student_profile_rank_id_fkey;
ALTER TABLE IF EXISTS ONLY public.student_profile DROP CONSTRAINT IF EXISTS student_profile_dojo_id_fkey;
ALTER TABLE IF EXISTS ONLY public.student_package DROP CONSTRAINT IF EXISTS student_package_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.student_package DROP CONSTRAINT IF EXISTS student_package_package_id_fkey;
ALTER TABLE IF EXISTS ONLY public.staff_profile DROP CONSTRAINT IF EXISTS staff_profile_user_id_role_fkey;
ALTER TABLE IF EXISTS ONLY public.sent_log DROP CONSTRAINT IF EXISTS sent_log_template_id_fkey;
ALTER TABLE IF EXISTS ONLY public.sent_log DROP CONSTRAINT IF EXISTS sent_log_sent_by_fkey;
ALTER TABLE IF EXISTS ONLY public.registration_application DROP CONSTRAINT IF EXISTS registration_application_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.registration_application DROP CONSTRAINT IF EXISTS registration_application_reviewed_by_fkey;
ALTER TABLE IF EXISTS ONLY public.registration_application DROP CONSTRAINT IF EXISTS registration_application_package_id_fkey;
ALTER TABLE IF EXISTS ONLY public.registration_application DROP CONSTRAINT IF EXISTS registration_application_dojo_id_fkey;
ALTER TABLE IF EXISTS ONLY public.refund_request DROP CONSTRAINT IF EXISTS refund_request_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.refund_request DROP CONSTRAINT IF EXISTS refund_request_requested_by_fkey;
ALTER TABLE IF EXISTS ONLY public.refund_request DROP CONSTRAINT IF EXISTS refund_request_payment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.refund_request DROP CONSTRAINT IF EXISTS refund_request_decided_by_fkey;
ALTER TABLE IF EXISTS ONLY public.payment DROP CONSTRAINT IF EXISTS payment_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payment DROP CONSTRAINT IF EXISTS payment_student_package_id_fkey;
ALTER TABLE IF EXISTS ONLY public.membership DROP CONSTRAINT IF EXISTS membership_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mc_request DROP CONSTRAINT IF EXISTS mc_request_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mc_request DROP CONSTRAINT IF EXISTS mc_request_student_package_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mc_request DROP CONSTRAINT IF EXISTS mc_request_exception_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mc_request DROP CONSTRAINT IF EXISTS mc_request_decided_by_fkey;
ALTER TABLE IF EXISTS ONLY public.makeup_class DROP CONSTRAINT IF EXISTS makeup_class_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.makeup_class DROP CONSTRAINT IF EXISTS makeup_class_original_lesson_id_fkey;
ALTER TABLE IF EXISTS ONLY public.makeup_class DROP CONSTRAINT IF EXISTS makeup_class_makeup_lesson_id_fkey;
ALTER TABLE IF EXISTS ONLY public.level_up_ack DROP CONSTRAINT IF EXISTS level_up_ack_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.instructor_remark DROP CONSTRAINT IF EXISTS instructor_remark_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.instructor_remark DROP CONSTRAINT IF EXISTS instructor_remark_lesson_id_fkey;
ALTER TABLE IF EXISTS ONLY public.instructor_remark DROP CONSTRAINT IF EXISTS instructor_remark_instructor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.instructor_profile DROP CONSTRAINT IF EXISTS instructor_profile_user_id_role_fkey;
ALTER TABLE IF EXISTS ONLY public.import_issue DROP CONSTRAINT IF EXISTS import_issue_template_id_fkey;
ALTER TABLE IF EXISTS ONLY public.import_issue DROP CONSTRAINT IF EXISTS import_issue_matched_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.guest_profile DROP CONSTRAINT IF EXISTS guest_profile_user_id_role_fkey;
ALTER TABLE IF EXISTS ONLY public.guest_pass DROP CONSTRAINT IF EXISTS guest_pass_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_session DROP CONSTRAINT IF EXISTS grading_session_lead_examiner_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_session DROP CONSTRAINT IF EXISTS grading_session_dojo_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_history DROP CONSTRAINT IF EXISTS grading_history_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_history DROP CONSTRAINT IF EXISTS grading_history_to_rank_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_history DROP CONSTRAINT IF EXISTS grading_history_grading_session_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_history DROP CONSTRAINT IF EXISTS grading_history_from_rank_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_examiner DROP CONSTRAINT IF EXISTS grading_examiner_session_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_examiner DROP CONSTRAINT IF EXISTS grading_examiner_instructor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_candidate DROP CONSTRAINT IF EXISTS grading_candidate_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_candidate DROP CONSTRAINT IF EXISTS grading_candidate_to_rank_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_candidate DROP CONSTRAINT IF EXISTS grading_candidate_session_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_candidate DROP CONSTRAINT IF EXISTS grading_candidate_session_id_examiner_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_candidate DROP CONSTRAINT IF EXISTS grading_candidate_promotion_decided_by_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_candidate DROP CONSTRAINT IF EXISTS grading_candidate_from_rank_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_candidate DROP CONSTRAINT IF EXISTS grading_candidate_application_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_application DROP CONSTRAINT IF EXISTS grading_application_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_application DROP CONSTRAINT IF EXISTS grading_application_to_rank_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_application DROP CONSTRAINT IF EXISTS grading_application_session_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_application DROP CONSTRAINT IF EXISTS grading_application_from_rank_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_application DROP CONSTRAINT IF EXISTS grading_application_fee_payment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grading_application DROP CONSTRAINT IF EXISTS grading_application_decided_by_fkey;
ALTER TABLE IF EXISTS ONLY public.followup DROP CONSTRAINT IF EXISTS followup_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.followup DROP CONSTRAINT IF EXISTS followup_owner_id_fkey;
ALTER TABLE IF EXISTS ONLY public.followup_attempt DROP CONSTRAINT IF EXISTS followup_attempt_followup_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exception_request DROP CONSTRAINT IF EXISTS exception_request_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exception_request DROP CONSTRAINT IF EXISTS exception_request_requested_by_fkey;
ALTER TABLE IF EXISTS ONLY public.exception_request DROP CONSTRAINT IF EXISTS exception_request_decided_by_fkey;
ALTER TABLE IF EXISTS ONLY public.equipment_order DROP CONSTRAINT IF EXISTS equipment_order_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_waitlist DROP CONSTRAINT IF EXISTS class_waitlist_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_waitlist DROP CONSTRAINT IF EXISTS class_waitlist_lesson_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_template DROP CONSTRAINT IF EXISTS class_template_private_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_template DROP CONSTRAINT IF EXISTS class_template_instructor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_template DROP CONSTRAINT IF EXISTS class_template_dojo_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_session DROP CONSTRAINT IF EXISTS class_session_template_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_session DROP CONSTRAINT IF EXISTS class_session_instructor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_session DROP CONSTRAINT IF EXISTS class_session_dojo_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_session DROP CONSTRAINT IF EXISTS class_session_closure_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_feedback_prompt DROP CONSTRAINT IF EXISTS class_feedback_prompt_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_feedback_prompt DROP CONSTRAINT IF EXISTS class_feedback_prompt_lesson_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_feedback DROP CONSTRAINT IF EXISTS class_feedback_lesson_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_feedback DROP CONSTRAINT IF EXISTS class_feedback_instructor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_enrollment DROP CONSTRAINT IF EXISTS class_enrollment_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_enrollment DROP CONSTRAINT IF EXISTS class_enrollment_template_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_closure DROP CONSTRAINT IF EXISTS class_closure_dojo_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_attendance DROP CONSTRAINT IF EXISTS class_attendance_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_attendance DROP CONSTRAINT IF EXISTS class_attendance_student_package_id_fkey;
ALTER TABLE IF EXISTS ONLY public.class_attendance DROP CONSTRAINT IF EXISTS class_attendance_marked_by_fkey;
ALTER TABLE IF EXISTS ONLY public.class_attendance DROP CONSTRAINT IF EXISTS class_attendance_lesson_id_fkey;
ALTER TABLE IF EXISTS ONLY public.check_in DROP CONSTRAINT IF EXISTS check_in_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.check_in DROP CONSTRAINT IF EXISTS check_in_lesson_id_fkey;
ALTER TABLE IF EXISTS ONLY public.check_in DROP CONSTRAINT IF EXISTS check_in_dojo_id_fkey;
ALTER TABLE IF EXISTS ONLY public.audit_log DROP CONSTRAINT IF EXISTS audit_log_actor_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.application_checklist DROP CONSTRAINT IF EXISTS application_checklist_rule_id_fkey;
ALTER TABLE IF EXISTS ONLY public.application_checklist DROP CONSTRAINT IF EXISTS application_checklist_application_id_fkey;
ALTER TABLE IF EXISTS ONLY public.admin_inbox_item DROP CONSTRAINT IF EXISTS admin_inbox_item_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.admin_inbox_item DROP CONSTRAINT IF EXISTS admin_inbox_item_answered_by_fkey;
DROP TRIGGER IF EXISTS audit_log_no_truncate ON public.audit_log;
DROP TRIGGER IF EXISTS audit_log_no_change ON public.audit_log;
DROP INDEX IF EXISTS public.telegram_link_code_user_sent;
DROP INDEX IF EXISTS public.idx_waitlist_user;
DROP INDEX IF EXISTS public.idx_student_profile_rank;
DROP INDEX IF EXISTS public.idx_student_profile_name;
DROP INDEX IF EXISTS public.idx_student_profile_dojo;
DROP INDEX IF EXISTS public.idx_student_package_user;
DROP INDEX IF EXISTS public.idx_student_package_status;
DROP INDEX IF EXISTS public.idx_student_package_package;
DROP INDEX IF EXISTS public.idx_sent_log_template;
DROP INDEX IF EXISTS public.idx_sent_log_sent_by;
DROP INDEX IF EXISTS public.idx_remark_student;
DROP INDEX IF EXISTS public.idx_remark_lesson;
DROP INDEX IF EXISTS public.idx_remark_instructor;
DROP INDEX IF EXISTS public.idx_reg_app_user;
DROP INDEX IF EXISTS public.idx_reg_app_status;
DROP INDEX IF EXISTS public.idx_reg_app_reviewed_by;
DROP INDEX IF EXISTS public.idx_reg_app_package;
DROP INDEX IF EXISTS public.idx_reg_app_dojo;
DROP INDEX IF EXISTS public.idx_refund_user;
DROP INDEX IF EXISTS public.idx_refund_requested_by;
DROP INDEX IF EXISTS public.idx_refund_payment;
DROP INDEX IF EXISTS public.idx_refund_decided_by;
DROP INDEX IF EXISTS public.idx_payment_user;
DROP INDEX IF EXISTS public.idx_payment_status;
DROP INDEX IF EXISTS public.idx_payment_paid_at;
DROP INDEX IF EXISTS public.idx_payment_package;
DROP INDEX IF EXISTS public.idx_membership_status;
DROP INDEX IF EXISTS public.idx_mc_user;
DROP INDEX IF EXISTS public.idx_mc_package;
DROP INDEX IF EXISTS public.idx_mc_exception;
DROP INDEX IF EXISTS public.idx_mc_decided_by;
DROP INDEX IF EXISTS public.idx_makeup_user;
DROP INDEX IF EXISTS public.idx_makeup_original;
DROP INDEX IF EXISTS public.idx_makeup_makeup;
DROP INDEX IF EXISTS public.idx_import_issue_status;
DROP INDEX IF EXISTS public.idx_guest_pass_user;
DROP INDEX IF EXISTS public.idx_grading_session_lead;
DROP INDEX IF EXISTS public.idx_grading_session_dojo;
DROP INDEX IF EXISTS public.idx_grading_session_date;
DROP INDEX IF EXISTS public.idx_grading_hist_user;
DROP INDEX IF EXISTS public.idx_grading_hist_to;
DROP INDEX IF EXISTS public.idx_grading_hist_session;
DROP INDEX IF EXISTS public.idx_grading_hist_from;
DROP INDEX IF EXISTS public.idx_grading_examiner_instructor;
DROP INDEX IF EXISTS public.idx_grading_cand_user;
DROP INDEX IF EXISTS public.idx_grading_cand_to;
DROP INDEX IF EXISTS public.idx_grading_cand_promo_by;
DROP INDEX IF EXISTS public.idx_grading_cand_from;
DROP INDEX IF EXISTS public.idx_grading_cand_examiner;
DROP INDEX IF EXISTS public.idx_grading_cand_app;
DROP INDEX IF EXISTS public.idx_grading_app_user;
DROP INDEX IF EXISTS public.idx_grading_app_to;
DROP INDEX IF EXISTS public.idx_grading_app_session;
DROP INDEX IF EXISTS public.idx_grading_app_payment;
DROP INDEX IF EXISTS public.idx_grading_app_from;
DROP INDEX IF EXISTS public.idx_grading_app_decided_by;
DROP INDEX IF EXISTS public.idx_followup_user;
DROP INDEX IF EXISTS public.idx_followup_owner;
DROP INDEX IF EXISTS public.idx_followup_attempt_followup;
DROP INDEX IF EXISTS public.idx_feedback_prompt_user;
DROP INDEX IF EXISTS public.idx_feedback_lesson;
DROP INDEX IF EXISTS public.idx_feedback_instructor;
DROP INDEX IF EXISTS public.idx_exception_user;
DROP INDEX IF EXISTS public.idx_exception_status;
DROP INDEX IF EXISTS public.idx_exception_requested_by;
DROP INDEX IF EXISTS public.idx_exception_decided_by;
DROP INDEX IF EXISTS public.idx_equipment_user;
DROP INDEX IF EXISTS public.idx_closure_dojo_dates;
DROP INDEX IF EXISTS public.idx_class_template_private;
DROP INDEX IF EXISTS public.idx_class_template_instructor;
DROP INDEX IF EXISTS public.idx_class_template_dojo;
DROP INDEX IF EXISTS public.idx_class_session_template;
DROP INDEX IF EXISTS public.idx_class_session_instructor_date;
DROP INDEX IF EXISTS public.idx_class_session_dojo_date;
DROP INDEX IF EXISTS public.idx_class_session_date;
DROP INDEX IF EXISTS public.idx_checklist_rule;
DROP INDEX IF EXISTS public.idx_check_in_user_time;
DROP INDEX IF EXISTS public.idx_check_in_lesson;
DROP INDEX IF EXISTS public.idx_check_in_dojo;
DROP INDEX IF EXISTS public.idx_audit_time;
DROP INDEX IF EXISTS public.idx_audit_entity;
DROP INDEX IF EXISTS public.idx_audit_actor;
DROP INDEX IF EXISTS public.idx_audit_action;
DROP INDEX IF EXISTS public.idx_attendance_user;
DROP INDEX IF EXISTS public.idx_attendance_package;
DROP INDEX IF EXISTS public.idx_attendance_marked_by;
DROP INDEX IF EXISTS public.class_enrollment_template;
DROP INDEX IF EXISTS public.admin_inbox_item_status;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_id_role_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.telegram_link_code DROP CONSTRAINT IF EXISTS telegram_link_code_pkey;
ALTER TABLE IF EXISTS ONLY public.student_profile DROP CONSTRAINT IF EXISTS student_profile_telegram_chat_id_key;
ALTER TABLE IF EXISTS ONLY public.student_profile DROP CONSTRAINT IF EXISTS student_profile_pkey;
ALTER TABLE IF EXISTS ONLY public.student_profile DROP CONSTRAINT IF EXISTS student_profile_member_no_key;
ALTER TABLE IF EXISTS ONLY public.student_package DROP CONSTRAINT IF EXISTS student_package_pkey;
ALTER TABLE IF EXISTS ONLY public.staff_profile DROP CONSTRAINT IF EXISTS staff_profile_pkey;
ALTER TABLE IF EXISTS ONLY public.sent_log DROP CONSTRAINT IF EXISTS sent_log_pkey;
ALTER TABLE IF EXISTS ONLY public.registration_application DROP CONSTRAINT IF EXISTS registration_application_pkey;
ALTER TABLE IF EXISTS ONLY public.refund_request DROP CONSTRAINT IF EXISTS refund_request_pkey;
ALTER TABLE IF EXISTS ONLY public.policy_setting DROP CONSTRAINT IF EXISTS policy_setting_pkey;
ALTER TABLE IF EXISTS ONLY public.payment DROP CONSTRAINT IF EXISTS payment_pkey;
ALTER TABLE IF EXISTS ONLY public.payment DROP CONSTRAINT IF EXISTS payment_invoice_no_key;
ALTER TABLE IF EXISTS ONLY public.package_def DROP CONSTRAINT IF EXISTS package_def_pkey;
ALTER TABLE IF EXISTS ONLY public.notification_template DROP CONSTRAINT IF EXISTS notification_template_pkey;
ALTER TABLE IF EXISTS ONLY public.notification_template DROP CONSTRAINT IF EXISTS notification_template_name_key;
ALTER TABLE IF EXISTS ONLY public.membership DROP CONSTRAINT IF EXISTS membership_pkey;
ALTER TABLE IF EXISTS ONLY public.mc_request DROP CONSTRAINT IF EXISTS mc_request_pkey;
ALTER TABLE IF EXISTS ONLY public.makeup_class DROP CONSTRAINT IF EXISTS makeup_class_pkey;
ALTER TABLE IF EXISTS ONLY public.level_up_ack DROP CONSTRAINT IF EXISTS level_up_ack_pkey;
ALTER TABLE IF EXISTS ONLY public.instructor_remark DROP CONSTRAINT IF EXISTS instructor_remark_pkey;
ALTER TABLE IF EXISTS ONLY public.instructor_profile DROP CONSTRAINT IF EXISTS instructor_profile_pkey;
ALTER TABLE IF EXISTS ONLY public.import_issue DROP CONSTRAINT IF EXISTS import_issue_pkey;
ALTER TABLE IF EXISTS ONLY public.guest_profile DROP CONSTRAINT IF EXISTS guest_profile_pkey;
ALTER TABLE IF EXISTS ONLY public.guest_pass DROP CONSTRAINT IF EXISTS guest_pass_pkey;
ALTER TABLE IF EXISTS ONLY public.grading_session DROP CONSTRAINT IF EXISTS grading_session_pkey;
ALTER TABLE IF EXISTS ONLY public.grading_history DROP CONSTRAINT IF EXISTS grading_history_pkey;
ALTER TABLE IF EXISTS ONLY public.grading_examiner DROP CONSTRAINT IF EXISTS grading_examiner_pkey;
ALTER TABLE IF EXISTS ONLY public.grading_candidate DROP CONSTRAINT IF EXISTS grading_candidate_pkey;
ALTER TABLE IF EXISTS ONLY public.grading_application DROP CONSTRAINT IF EXISTS grading_application_pkey;
ALTER TABLE IF EXISTS ONLY public.followup DROP CONSTRAINT IF EXISTS followup_pkey;
ALTER TABLE IF EXISTS ONLY public.followup_attempt DROP CONSTRAINT IF EXISTS followup_attempt_pkey;
ALTER TABLE IF EXISTS ONLY public.exception_request DROP CONSTRAINT IF EXISTS exception_request_pkey;
ALTER TABLE IF EXISTS ONLY public.equipment_order DROP CONSTRAINT IF EXISTS equipment_order_pkey;
ALTER TABLE IF EXISTS ONLY public.dojo DROP CONSTRAINT IF EXISTS dojo_qr_token_key;
ALTER TABLE IF EXISTS ONLY public.dojo DROP CONSTRAINT IF EXISTS dojo_pkey;
ALTER TABLE IF EXISTS ONLY public.dojo DROP CONSTRAINT IF EXISTS dojo_name_key;
ALTER TABLE IF EXISTS ONLY public.dojo DROP CONSTRAINT IF EXISTS dojo_code_key;
ALTER TABLE IF EXISTS ONLY public.class_waitlist DROP CONSTRAINT IF EXISTS class_waitlist_pkey;
ALTER TABLE IF EXISTS ONLY public.class_template DROP CONSTRAINT IF EXISTS class_template_pkey;
ALTER TABLE IF EXISTS ONLY public.class_template DROP CONSTRAINT IF EXISTS class_template_code_key;
ALTER TABLE IF EXISTS ONLY public.class_session DROP CONSTRAINT IF EXISTS class_session_pkey;
ALTER TABLE IF EXISTS ONLY public.class_feedback_prompt DROP CONSTRAINT IF EXISTS class_feedback_prompt_pkey;
ALTER TABLE IF EXISTS ONLY public.class_feedback DROP CONSTRAINT IF EXISTS class_feedback_pkey;
ALTER TABLE IF EXISTS ONLY public.class_enrollment DROP CONSTRAINT IF EXISTS class_enrollment_pkey;
ALTER TABLE IF EXISTS ONLY public.class_closure DROP CONSTRAINT IF EXISTS class_closure_pkey;
ALTER TABLE IF EXISTS ONLY public.class_attendance DROP CONSTRAINT IF EXISTS class_attendance_pkey;
ALTER TABLE IF EXISTS ONLY public.check_in DROP CONSTRAINT IF EXISTS check_in_pkey;
ALTER TABLE IF EXISTS ONLY public.belt_rank DROP CONSTRAINT IF EXISTS belt_rank_sort_order_key;
ALTER TABLE IF EXISTS ONLY public.belt_rank DROP CONSTRAINT IF EXISTS belt_rank_pkey;
ALTER TABLE IF EXISTS ONLY public.belt_rank DROP CONSTRAINT IF EXISTS belt_rank_name_key;
ALTER TABLE IF EXISTS ONLY public.auto_activation_rule DROP CONSTRAINT IF EXISTS auto_activation_rule_pkey;
ALTER TABLE IF EXISTS ONLY public.audit_log DROP CONSTRAINT IF EXISTS audit_log_pkey;
ALTER TABLE IF EXISTS ONLY public.application_checklist DROP CONSTRAINT IF EXISTS application_checklist_pkey;
ALTER TABLE IF EXISTS ONLY public.admin_inbox_item DROP CONSTRAINT IF EXISTS admin_inbox_item_pkey;
DROP VIEW IF EXISTS public.v_grading_conflict;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.telegram_link_code;
DROP TABLE IF EXISTS public.student_profile;
DROP TABLE IF EXISTS public.student_package;
DROP TABLE IF EXISTS public.staff_profile;
DROP TABLE IF EXISTS public.sent_log;
DROP TABLE IF EXISTS public.registration_application;
DROP TABLE IF EXISTS public.refund_request;
DROP TABLE IF EXISTS public.policy_setting;
DROP TABLE IF EXISTS public.payment;
DROP TABLE IF EXISTS public.package_def;
DROP TABLE IF EXISTS public.notification_template;
DROP TABLE IF EXISTS public.membership;
DROP TABLE IF EXISTS public.mc_request;
DROP TABLE IF EXISTS public.makeup_class;
DROP TABLE IF EXISTS public.level_up_ack;
DROP TABLE IF EXISTS public.instructor_remark;
DROP TABLE IF EXISTS public.instructor_profile;
DROP TABLE IF EXISTS public.import_issue;
DROP TABLE IF EXISTS public.guest_profile;
DROP TABLE IF EXISTS public.guest_pass;
DROP TABLE IF EXISTS public.grading_session;
DROP TABLE IF EXISTS public.grading_history;
DROP TABLE IF EXISTS public.grading_examiner;
DROP TABLE IF EXISTS public.grading_candidate;
DROP TABLE IF EXISTS public.grading_application;
DROP TABLE IF EXISTS public.followup_attempt;
DROP TABLE IF EXISTS public.followup;
DROP TABLE IF EXISTS public.exception_request;
DROP TABLE IF EXISTS public.equipment_order;
DROP TABLE IF EXISTS public.dojo;
DROP TABLE IF EXISTS public.class_waitlist;
DROP TABLE IF EXISTS public.class_template;
DROP TABLE IF EXISTS public.class_session;
DROP TABLE IF EXISTS public.class_feedback_prompt;
DROP TABLE IF EXISTS public.class_feedback;
DROP TABLE IF EXISTS public.class_enrollment;
DROP TABLE IF EXISTS public.class_closure;
DROP TABLE IF EXISTS public.class_attendance;
DROP TABLE IF EXISTS public.check_in;
DROP TABLE IF EXISTS public.belt_rank;
DROP TABLE IF EXISTS public.auto_activation_rule;
DROP TABLE IF EXISTS public.audit_log;
DROP TABLE IF EXISTS public.application_checklist;
DROP TABLE IF EXISTS public.admin_inbox_item;
DROP FUNCTION IF EXISTS public.audit_log_guard();

CREATE FUNCTION public.audit_log_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF OLD.actor_user_id IS NOT NULL AND NEW.actor_user_id IS NULL
           AND (to_jsonb(NEW) - 'actor_user_id') = (to_jsonb(OLD) - 'actor_user_id') THEN
            RETURN NEW;
        END IF;
    END IF;
    RAISE EXCEPTION 'audit_log is append-only (% blocked)', TG_OP USING ERRCODE = 'insufficient_privilege';
END $$;

SET default_tablespace = '';

SET default_table_access_method = heap;

CREATE TABLE public.admin_inbox_item (
    id character varying(20) NOT NULL,
    question text NOT NULL,
    reason character varying(300) NOT NULL,
    checked_notes character varying(500) DEFAULT ''::character varying NOT NULL,
    channel character varying(20) DEFAULT 'telegram'::character varying NOT NULL,
    chat_id character varying(255),
    user_id character varying(255),
    status character varying(20) DEFAULT 'open'::character varying NOT NULL,
    reply_choice character varying(20),
    reply text,
    knowledge_note character varying(120),
    answered_by character varying(255),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    answered_at timestamp with time zone,
    delivery character varying(20),
    CONSTRAINT admin_inbox_item_channel_check CHECK (((channel)::text = ANY ((ARRAY['telegram'::character varying, 'portal'::character varying])::text[]))),
    CONSTRAINT admin_inbox_item_reply_choice_check CHECK (((reply_choice)::text = ANY ((ARRAY['this_user'::character varying, 'faq'::character varying, 'knowledge'::character varying, 'not_for_bot'::character varying])::text[]))),
    CONSTRAINT admin_inbox_item_status_check CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'answered'::character varying, 'closed'::character varying])::text[])))
);

CREATE TABLE public.application_checklist (
    application_id character varying(255) NOT NULL,
    rule_id character varying(255) NOT NULL,
    done boolean DEFAULT false NOT NULL
);

CREATE TABLE public.audit_log (
    id bigint NOT NULL,
    occurred_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    actor_user_id character varying(255),
    actor_name character varying(255),
    actor_role character varying(20),
    actor_admin_type character varying(20),
    action character varying(60) NOT NULL,
    entity_type character varying(40),
    entity_id character varying(255),
    summary text NOT NULL,
    details jsonb DEFAULT '{}'::jsonb NOT NULL,
    ip character varying(64),
    user_agent character varying(255),
    CONSTRAINT audit_log_action_check CHECK (((action)::text ~ '^[a-z_]+\.[a-z_]+$'::text))
);

COMMENT ON TABLE public.audit_log IS 'Append-only history of staff, auth, finance, grading and policy actions. A DBA can still DROP the table or the trigger.';

ALTER TABLE public.audit_log ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.audit_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);

CREATE TABLE public.auto_activation_rule (
    id character varying(255) NOT NULL,
    label character varying(255) NOT NULL,
    enabled boolean DEFAULT true NOT NULL
);

CREATE TABLE public.belt_rank (
    id character varying(255) NOT NULL,
    name character varying(50) NOT NULL,
    sort_order integer NOT NULL,
    belt_color character(7) NOT NULL,
    grading_fee numeric(8,2) NOT NULL,
    CONSTRAINT belt_rank_grading_fee_check CHECK ((grading_fee >= (0)::numeric))
);

CREATE TABLE public.check_in (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    dojo_id character varying(255) NOT NULL,
    lesson_id character varying(255),
    checked_in_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    method character varying(10) DEFAULT 'qr'::character varying NOT NULL,
    CONSTRAINT check_in_method_check CHECK (((method)::text = 'qr'::text))
);

CREATE TABLE public.class_attendance (
    lesson_id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    attendance_status character varying(50) NOT NULL,
    remarks text,
    student_package_id character varying(255),
    booked_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    marked_by character varying(255),
    marked_at timestamp with time zone,
    booked_via character varying(20) DEFAULT 'online'::character varying NOT NULL,
    CONSTRAINT class_attendance_attendance_status_check CHECK (((attendance_status)::text = ANY ((ARRAY['Booked'::character varying, 'Attended'::character varying, 'No-Show'::character varying, 'Cancelled'::character varying])::text[]))),
    CONSTRAINT class_attendance_booked_via_check CHECK (((booked_via)::text = ANY ((ARRAY['online'::character varying, 'desk'::character varying, 'walk-in'::character varying, 'waitlist'::character varying, 'roster'::character varying, 'make-up'::character varying])::text[])))
);

CREATE TABLE public.class_closure (
    id character varying(255) NOT NULL,
    dojo_id character varying(255) NOT NULL,
    from_date date NOT NULL,
    to_date date NOT NULL,
    note character varying(255),
    CONSTRAINT class_closure_check CHECK ((to_date >= from_date))
);

CREATE TABLE public.class_enrollment (
    user_id character varying(255) NOT NULL,
    template_id character varying(255) NOT NULL,
    enrolled_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.class_feedback (
    id character varying(255) NOT NULL,
    lesson_id character varying(255) NOT NULL,
    instructor_id character varying(255) NOT NULL,
    rating smallint NOT NULL,
    tags text[] DEFAULT '{}'::text[] NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT class_feedback_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);

CREATE TABLE public.class_feedback_prompt (
    lesson_id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    state character varying(10) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT class_feedback_prompt_state_check CHECK (((state)::text = ANY ((ARRAY['rated'::character varying, 'skipped'::character varying])::text[])))
);

CREATE TABLE public.class_session (
    lesson_id character varying(255) NOT NULL,
    template_id character varying(255),
    dojo_id character varying(255) NOT NULL,
    session_date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    mat character varying(50) DEFAULT 'Mat A'::character varying NOT NULL,
    class_type character varying(50) NOT NULL,
    instructor_id character varying(255) NOT NULL,
    capacity integer NOT NULL,
    status character varying(20) DEFAULT 'Scheduled'::character varying NOT NULL,
    ended_at timestamp with time zone,
    closure_id character varying(255),
    CONSTRAINT class_session_capacity_check CHECK ((capacity > 0)),
    CONSTRAINT class_session_check CHECK ((end_time > start_time)),
    CONSTRAINT class_session_check1 CHECK ((((status)::text = 'Ended'::text) = (ended_at IS NOT NULL))),
    CONSTRAINT class_session_class_type_check CHECK (((class_type)::text = ANY ((ARRAY['Children Beginners'::character varying, 'Children Juniors'::character varying, 'Adults'::character varying, 'Intermediate'::character varying, 'Advanced'::character varying, 'Ladies'::character varying, 'Weapons'::character varying, 'Mixed'::character varying, 'SG50'::character varying])::text[]))),
    CONSTRAINT class_session_status_check CHECK (((status)::text = ANY ((ARRAY['Scheduled'::character varying, 'Ended'::character varying, 'Cancelled'::character varying])::text[])))
);

CREATE TABLE public.class_template (
    id character varying(255) NOT NULL,
    code character varying(50) NOT NULL,
    dojo_id character varying(255) NOT NULL,
    weekday smallint NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    mat character varying(50) DEFAULT 'Mat A'::character varying NOT NULL,
    class_type character varying(50) NOT NULL,
    instructor_id character varying(255) NOT NULL,
    capacity integer NOT NULL,
    kids_only boolean DEFAULT false NOT NULL,
    is_private boolean DEFAULT false NOT NULL,
    private_student_id character varying(255),
    online_bookable boolean DEFAULT true NOT NULL,
    CONSTRAINT class_template_capacity_check CHECK ((capacity > 0)),
    CONSTRAINT class_template_check CHECK ((end_time > start_time)),
    CONSTRAINT class_template_check1 CHECK ((is_private = (private_student_id IS NOT NULL))),
    CONSTRAINT class_template_class_type_check CHECK (((class_type)::text = ANY ((ARRAY['Children Beginners'::character varying, 'Children Juniors'::character varying, 'Adults'::character varying, 'Intermediate'::character varying, 'Advanced'::character varying, 'Ladies'::character varying, 'Weapons'::character varying, 'Mixed'::character varying, 'SG50'::character varying])::text[]))),
    CONSTRAINT class_template_weekday_check CHECK (((weekday >= 0) AND (weekday <= 6))),
    CONSTRAINT online_bookable_hq_only CHECK ((((dojo_id)::text = 'hq'::text) OR (NOT online_bookable)))
);

COMMENT ON TABLE public.class_template IS 'Weekly timetable rule. Grading is NOT a class type; see grading_session. Online booking is HQ only (online_bookable_hq_only).';

CREATE TABLE public.class_waitlist (
    lesson_id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.dojo (
    id character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    short_name character varying(255) NOT NULL,
    code character varying(50) NOT NULL,
    region character varying(50) NOT NULL,
    address character varying(500) NOT NULL,
    status character varying(50) DEFAULT 'Open'::character varying NOT NULL,
    qr_token character varying(255),
    CONSTRAINT dojo_region_check CHECK (((region)::text = ANY ((ARRAY['Central'::character varying, 'East'::character varying, 'North East'::character varying, 'West'::character varying, 'North'::character varying])::text[]))),
    CONSTRAINT dojo_status_check CHECK (((status)::text = ANY ((ARRAY['Open'::character varying, 'Temporarily closed'::character varying])::text[])))
);

COMMENT ON COLUMN public.dojo.qr_token IS 'Each location has its own QR code; a student scans it to check in (check_in table). Mock value for now.';

CREATE TABLE public.equipment_order (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    item character varying(255) NOT NULL,
    size character varying(5),
    paid boolean DEFAULT false NOT NULL,
    status character varying(20) DEFAULT 'Requested'::character varying NOT NULL,
    requested_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    handed_over_at timestamp with time zone,
    handed_over_to character varying(255),
    CONSTRAINT equipment_order_check CHECK ((((status)::text = 'Handed over'::text) = (handed_over_at IS NOT NULL))),
    CONSTRAINT equipment_order_size_check CHECK (((size)::text = ANY ((ARRAY['000'::character varying, '00'::character varying, '0'::character varying, '1'::character varying, '2'::character varying, '3'::character varying, '4'::character varying, '5'::character varying, '6'::character varying, '7'::character varying])::text[]))),
    CONSTRAINT equipment_order_status_check CHECK (((status)::text = ANY ((ARRAY['Requested'::character varying, 'Ready at HQ'::character varying, 'Handed over'::character varying])::text[])))
);

CREATE TABLE public.exception_request (
    id character varying(255) NOT NULL,
    kind character varying(20) NOT NULL,
    subject_name character varying(255) NOT NULL,
    user_id character varying(255),
    detail text NOT NULL,
    requested_by character varying(255) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    decided_by character varying(255),
    requested_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    decided_at timestamp with time zone,
    decision_note text,
    CONSTRAINT exception_request_check CHECK ((((status)::text = 'pending'::text) = (decided_at IS NULL))),
    CONSTRAINT exception_request_kind_check CHECK (((kind)::text = ANY ((ARRAY['registration'::character varying, 'extension'::character varying, 'access'::character varying, 'mistake'::character varying, 'refund'::character varying])::text[]))),
    CONSTRAINT exception_request_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'declined'::character varying])::text[])))
);

CREATE TABLE public.followup (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    kind character varying(20) NOT NULL,
    owner_id character varying(255),
    due_date date NOT NULL,
    status character varying(10) DEFAULT 'open'::character varying NOT NULL,
    CONSTRAINT followup_kind_check CHECK (((kind)::text = ANY ((ARRAY['declining'::character varying, 'renewal'::character varying, 'newcomer'::character varying])::text[]))),
    CONSTRAINT followup_status_check CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'done'::character varying])::text[])))
);

CREATE TABLE public.followup_attempt (
    id character varying(255) NOT NULL,
    followup_id character varying(255) NOT NULL,
    attempted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    method character varying(20) NOT NULL,
    outcome character varying(255) NOT NULL,
    note text,
    CONSTRAINT followup_attempt_method_check CHECK (((method)::text = ANY ((ARRAY['WhatsApp'::character varying, 'Call'::character varying, 'Email'::character varying, 'SMS'::character varying, 'Telegram'::character varying])::text[])))
);

CREATE TABLE public.grading_application (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    from_rank_id character varying(255) NOT NULL,
    to_rank_id character varying(255) NOT NULL,
    session_id character varying(255),
    submitted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status character varying(20) DEFAULT 'Submitted'::character varying NOT NULL,
    note character varying(500),
    fee_payment_id character varying(255),
    decided_by character varying(255),
    decided_at timestamp with time zone,
    CONSTRAINT grading_application_check CHECK (((from_rank_id)::text <> (to_rank_id)::text)),
    CONSTRAINT grading_application_status_check CHECK (((status)::text = ANY ((ARRAY['Submitted'::character varying, 'Approved'::character varying, 'Rejected'::character varying, 'Withdrawn'::character varying])::text[])))
);

CREATE TABLE public.grading_candidate (
    session_id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    application_id character varying(255),
    from_rank_id character varying(255) NOT NULL,
    to_rank_id character varying(255) NOT NULL,
    fee numeric(8,2) NOT NULL,
    result character varying(20) DEFAULT 'Pending'::character varying NOT NULL,
    score numeric(5,2),
    well_done text,
    to_improve text,
    examiner_id character varying(255),
    promotion_status character varying(20) DEFAULT 'n/a'::character varying NOT NULL,
    promotion_decided_by character varying(255),
    promotion_decided_at timestamp with time zone,
    CONSTRAINT grading_candidate_check CHECK ((((result)::text = 'Pending'::text) OR (examiner_id IS NOT NULL))),
    CONSTRAINT grading_candidate_check1 CHECK ((((result)::text = 'Pass'::text) = ((promotion_status)::text <> 'n/a'::text))),
    CONSTRAINT grading_candidate_fee_check CHECK ((fee >= (0)::numeric)),
    CONSTRAINT grading_candidate_promotion_status_check CHECK (((promotion_status)::text = ANY ((ARRAY['n/a'::character varying, 'Pending approval'::character varying, 'Promoted'::character varying, 'Declined'::character varying])::text[]))),
    CONSTRAINT grading_candidate_result_check CHECK (((result)::text = ANY ((ARRAY['Pending'::character varying, 'Pass'::character varying, 'Retake'::character varying, 'Fail'::character varying])::text[]))),
    CONSTRAINT grading_candidate_score_check CHECK (((score >= (0)::numeric) AND (score <= (100)::numeric)))
);

COMMENT ON COLUMN public.grading_candidate.promotion_status IS 'After a Pass, HQ approves the promotion: Pending approval -> Promoted (student_profile.rank_id updated) or Declined.';

CREATE TABLE public.grading_examiner (
    session_id character varying(255) NOT NULL,
    instructor_id character varying(255) NOT NULL
);

CREATE TABLE public.grading_history (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    grading_session_id character varying(255),
    grading_date date NOT NULL,
    from_rank_id character varying(255),
    to_rank_id character varying(255),
    grading_remarks text,
    grade boolean NOT NULL
);

CREATE TABLE public.grading_session (
    id character varying(255) NOT NULL,
    label character varying(255) NOT NULL,
    session_date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    dojo_id character varying(255) DEFAULT 'hq'::character varying NOT NULL,
    lead_examiner_id character varying(255) NOT NULL,
    status character varying(20) DEFAULT 'Scheduled'::character varying NOT NULL,
    application_close_date date,
    CONSTRAINT grading_only_at_hq CHECK (((dojo_id)::text = 'hq'::text)),
    CONSTRAINT grading_session_check CHECK ((end_time > start_time)),
    CONSTRAINT grading_session_status_check CHECK (((status)::text = ANY ((ARRAY['Scheduled'::character varying, 'In progress'::character varying, 'Completed'::character varying, 'Cancelled'::character varying])::text[])))
);

COMMENT ON TABLE public.grading_session IS 'A grading slot. Own time slot, never a class_session. Venue is always the ASK HQ Dojo (id hq). Examiners must not have a class_template/class_session at the same time (checked in verification).';

CREATE TABLE public.guest_pass (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    pass_type character varying(10) NOT NULL,
    amount_paid numeric(10,2) DEFAULT 0 NOT NULL,
    used boolean DEFAULT false NOT NULL,
    issued_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    valid_until date,
    CONSTRAINT guest_pass_amount_paid_check CHECK ((amount_paid >= (0)::numeric)),
    CONSTRAINT guest_pass_pass_type_check CHECK (((pass_type)::text = ANY ((ARRAY['trial'::character varying, 'single'::character varying, 'day'::character varying, 'week'::character varying, 'month'::character varying, 'private'::character varying])::text[])))
);

CREATE TABLE public.guest_profile (
    user_id character varying(255) NOT NULL,
    role character varying(50) DEFAULT 'guest'::character varying NOT NULL,
    full_name character varying(255) NOT NULL,
    contact_no character varying(50),
    trial_status character varying(50) DEFAULT 'Pending'::character varying NOT NULL,
    CONSTRAINT guest_profile_role_check CHECK (((role)::text = 'guest'::text)),
    CONSTRAINT guest_profile_trial_status_check CHECK (((trial_status)::text = ANY ((ARRAY['Pending'::character varying, 'Attended'::character varying, 'Converted'::character varying])::text[])))
);

CREATE TABLE public.import_issue (
    id character varying(255) NOT NULL,
    file_name character varying(255) NOT NULL,
    row_no integer NOT NULL,
    issue_type character varying(50) NOT NULL,
    person_name character varying(255),
    detail text NOT NULL,
    status character varying(20) DEFAULT 'open'::character varying NOT NULL,
    matched_user_id character varying(255),
    template_id character varying(255),
    CONSTRAINT import_issue_issue_type_check CHECK (((issue_type)::text = ANY ((ARRAY['Missing information'::character varying, 'Unmatched name'::character varying, 'Pipeline error'::character varying, 'Unknown member'::character varying, 'Name mismatch'::character varying, 'Unknown class'::character varying, 'Duplicate row'::character varying, 'Not home venue'::character varying, 'Not eligible'::character varying, 'Membership inactive'::character varying, 'Class full'::character varying])::text[]))),
    CONSTRAINT import_issue_row_no_check CHECK ((row_no > 0)),
    CONSTRAINT import_issue_status_check CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'fixed'::character varying, 'dismissed'::character varying])::text[])))
);

CREATE TABLE public.instructor_profile (
    user_id character varying(255) NOT NULL,
    role character varying(50) DEFAULT 'instructor'::character varying NOT NULL,
    full_name character varying(255) NOT NULL,
    dan_grade smallint NOT NULL,
    photo_file character varying(255),
    is_chief boolean DEFAULT false NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    CONSTRAINT instructor_profile_dan_grade_check CHECK (((dan_grade >= 1) AND (dan_grade <= 10))),
    CONSTRAINT instructor_profile_role_check CHECK (((role)::text = 'instructor'::text)),
    CONSTRAINT instructor_profile_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'inactive'::character varying])::text[])))
);

CREATE TABLE public.instructor_remark (
    id character varying(255) NOT NULL,
    kind character varying(20) NOT NULL,
    lesson_id character varying(255),
    student_id character varying(255),
    instructor_id character varying(255) NOT NULL,
    body text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT instructor_remark_check CHECK (((((kind)::text = 'class'::text) AND (lesson_id IS NOT NULL) AND (student_id IS NULL)) OR (((kind)::text = 'student'::text) AND (lesson_id IS NOT NULL) AND (student_id IS NOT NULL)) OR (((kind)::text = 'grading'::text) AND (student_id IS NOT NULL)))),
    CONSTRAINT instructor_remark_kind_check CHECK (((kind)::text = ANY ((ARRAY['class'::character varying, 'student'::character varying, 'grading'::character varying])::text[])))
);

COMMENT ON COLUMN public.instructor_remark.kind IS 'class = whole class note; student = one student in one class; grading = note for the examiner panel (lesson optional).';

CREATE TABLE public.level_up_ack (
    user_id character varying(255) NOT NULL,
    kind character varying(20) NOT NULL,
    ref_id character varying(255) NOT NULL,
    acknowledged_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT level_up_ack_kind_check CHECK (((kind)::text = ANY ((ARRAY['session'::character varying, 'promotion'::character varying])::text[])))
);

CREATE TABLE public.makeup_class (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    original_lesson_id character varying(255) NOT NULL,
    makeup_lesson_id character varying(255),
    status character varying(50) DEFAULT 'Pending'::character varying NOT NULL,
    expires_at date NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT makeup_class_check CHECK ((((status)::text <> 'Used'::text) OR (makeup_lesson_id IS NOT NULL))),
    CONSTRAINT makeup_class_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Used'::character varying, 'Expired'::character varying])::text[])))
);

CREATE TABLE public.mc_request (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    student_package_id character varying(255) NOT NULL,
    kind character varying(20) NOT NULL,
    days_requested integer NOT NULL,
    days_granted integer,
    document_ref character varying(255),
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    exception_id character varying(255),
    requested_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    decided_by character varying(255),
    decided_at timestamp with time zone,
    decision_note text,
    CONSTRAINT mc_request_days_granted_check CHECK ((days_granted >= 0)),
    CONSTRAINT mc_request_days_requested_check CHECK ((days_requested > 0)),
    CONSTRAINT mc_request_kind_check CHECK (((kind)::text = ANY ((ARRAY['MC'::character varying, 'Compassion'::character varying])::text[]))),
    CONSTRAINT mc_request_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'declined'::character varying])::text[])))
);

CREATE TABLE public.membership (
    user_id character varying(255) NOT NULL,
    membership_expiry date NOT NULL,
    account_status character varying(50) NOT NULL,
    last_renewed_at date,
    CONSTRAINT membership_account_status_check CHECK (((account_status)::text = ANY ((ARRAY['Active'::character varying, 'Inactive'::character varying, 'Deactivated'::character varying, 'Lapsed'::character varying])::text[])))
);

CREATE TABLE public.notification_template (
    id character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    body text NOT NULL
);

CREATE TABLE public.package_def (
    id character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    audience character varying(10) NOT NULL,
    price numeric(10,2) NOT NULL,
    billing_unit character varying(50),
    lessons integer,
    valid_days integer,
    valid_months integer,
    description character varying(500),
    compassion_eligible boolean DEFAULT false NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT package_def_audience_check CHECK (((audience)::text = ANY ((ARRAY['adult'::character varying, 'kids'::character varying])::text[]))),
    CONSTRAINT package_def_check CHECK (((valid_days IS NOT NULL) OR (valid_months IS NOT NULL))),
    CONSTRAINT package_def_lessons_check CHECK ((lessons > 0)),
    CONSTRAINT package_def_price_check CHECK ((price >= (0)::numeric)),
    CONSTRAINT package_def_valid_days_check CHECK ((valid_days > 0)),
    CONSTRAINT package_def_valid_months_check CHECK ((valid_months > 0))
);

CREATE TABLE public.payment (
    id character varying(255) NOT NULL,
    invoice_no character varying(50) NOT NULL,
    user_id character varying(255) NOT NULL,
    item character varying(255) NOT NULL,
    kind character varying(30) NOT NULL,
    amount numeric(10,2) NOT NULL,
    method character varying(20) NOT NULL,
    status character varying(20) NOT NULL,
    channel character varying(20) NOT NULL,
    student_package_id character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    paid_at timestamp with time zone,
    note character varying(500),
    CONSTRAINT payment_amount_check CHECK ((amount >= (0)::numeric)),
    CONSTRAINT payment_channel_check CHECK (((channel)::text = ANY ((ARRAY['desk'::character varying, 'online'::character varying, 'auto'::character varying])::text[]))),
    CONSTRAINT payment_check CHECK ((((status)::text = ANY ((ARRAY['Paid'::character varying, 'Refunded'::character varying])::text[])) = (paid_at IS NOT NULL))),
    CONSTRAINT payment_kind_check CHECK (((kind)::text = ANY ((ARRAY['Package'::character varying, 'Registration'::character varying, 'Annual dues'::character varying, 'Grading fee'::character varying, 'Dogi'::character varying, 'Other'::character varying])::text[]))),
    CONSTRAINT payment_method_check CHECK (((method)::text = ANY ((ARRAY['Stripe'::character varying, 'PayNow'::character varying, 'Visa'::character varying])::text[]))),
    CONSTRAINT payment_status_check CHECK (((status)::text = ANY ((ARRAY['Paid'::character varying, 'Outstanding'::character varying, 'Processing'::character varying, 'Failed'::character varying, 'Voided'::character varying, 'Refunded'::character varying])::text[])))
);

CREATE TABLE public.policy_setting (
    setting_key character varying(255) NOT NULL,
    value_text text NOT NULL,
    value_type character varying(10) NOT NULL,
    description character varying(500),
    CONSTRAINT policy_setting_value_type_check CHECK (((value_type)::text = ANY ((ARRAY['int'::character varying, 'numeric'::character varying, 'text'::character varying, 'bool'::character varying])::text[])))
);

CREATE TABLE public.refund_request (
    id character varying(255) NOT NULL,
    payment_id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    amount numeric(10,2) NOT NULL,
    reason text NOT NULL,
    requested_by character varying(255) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    decided_by character varying(255),
    requested_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    decided_at timestamp with time zone,
    CONSTRAINT refund_request_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT refund_request_check CHECK ((((status)::text = 'pending'::text) = (decided_at IS NULL))),
    CONSTRAINT refund_request_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'declined'::character varying])::text[])))
);

CREATE TABLE public.registration_application (
    id character varying(255) NOT NULL,
    full_name character varying(255) NOT NULL,
    dojo_id character varying(255) NOT NULL,
    applicant_group character varying(10) NOT NULL,
    age smallint NOT NULL,
    gender character varying(10) NOT NULL,
    nationality character varying(100),
    phone character varying(50) NOT NULL,
    email character varying(255) NOT NULL,
    emergency_contact character varying(255),
    prior_experience character varying(255),
    previous_member boolean DEFAULT false NOT NULL,
    medical_declaration text,
    dogi_choice character varying(255),
    package_id character varying(255),
    amount_paid numeric(10,2) DEFAULT 0 NOT NULL,
    signer character varying(255) NOT NULL,
    submitted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status character varying(20) DEFAULT 'Submitted'::character varying NOT NULL,
    reviewed_by character varying(255),
    reviewed_at timestamp with time zone,
    review_note text,
    password_hash character varying(255),
    user_id character varying(255),
    CONSTRAINT registration_application_age_check CHECK (((age >= 3) AND (age <= 110))),
    CONSTRAINT registration_application_amount_paid_check CHECK ((amount_paid >= (0)::numeric)),
    CONSTRAINT registration_application_applicant_group_check CHECK (((applicant_group)::text = ANY ((ARRAY['Adult'::character varying, 'Child'::character varying])::text[]))),
    CONSTRAINT registration_application_gender_check CHECK (((gender)::text = ANY ((ARRAY['Male'::character varying, 'Female'::character varying])::text[]))),
    CONSTRAINT registration_application_status_check CHECK (((status)::text = ANY ((ARRAY['Submitted'::character varying, 'Under review'::character varying, 'Needs info'::character varying, 'Approved'::character varying, 'Rejected'::character varying])::text[])))
);

CREATE TABLE public.sent_log (
    id character varying(255) NOT NULL,
    sent_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    sent_by character varying(255),
    audience character varying(255) NOT NULL,
    title character varying(255) NOT NULL,
    template_id character varying(255)
);

CREATE TABLE public.staff_profile (
    user_id character varying(255) NOT NULL,
    role character varying(50) DEFAULT 'admin'::character varying NOT NULL,
    full_name character varying(255) NOT NULL,
    admin_type character varying(20) NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    CONSTRAINT staff_profile_admin_type_check CHECK (((admin_type)::text = ANY ((ARRAY['business'::character varying, 'frontdesk'::character varying])::text[]))),
    CONSTRAINT staff_profile_role_check CHECK (((role)::text = 'admin'::text)),
    CONSTRAINT staff_profile_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'inactive'::character varying])::text[])))
);

COMMENT ON COLUMN public.staff_profile.admin_type IS 'business = Business Admin (full features); frontdesk = Front desk (fewer features, requests exceptions).';

CREATE TABLE public.student_package (
    id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    package_id character varying(255) NOT NULL,
    lessons_total integer,
    lessons_left integer,
    purchased_at date NOT NULL,
    expires_at date NOT NULL,
    status character varying(20) DEFAULT 'Active'::character varying NOT NULL,
    CONSTRAINT student_package_check CHECK (((lessons_total IS NULL) = (lessons_left IS NULL))),
    CONSTRAINT student_package_check1 CHECK (((lessons_left IS NULL) OR (lessons_left <= lessons_total))),
    CONSTRAINT student_package_check2 CHECK ((expires_at >= purchased_at)),
    CONSTRAINT student_package_lessons_left_check CHECK ((lessons_left >= 0)),
    CONSTRAINT student_package_lessons_total_check CHECK ((lessons_total > 0)),
    CONSTRAINT student_package_status_check CHECK (((status)::text = ANY ((ARRAY['Active'::character varying, 'Used up'::character varying, 'Expired'::character varying])::text[])))
);

COMMENT ON TABLE public.student_package IS 'A bought package. A student may hold at most 2 Active rows (policy_setting max_packages); enforced by the application and checked in verification.';

CREATE TABLE public.student_profile (
    user_id character varying(255) NOT NULL,
    role character varying(50) DEFAULT 'student'::character varying NOT NULL,
    member_no character varying(50) NOT NULL,
    full_name character varying(255) NOT NULL,
    dob date NOT NULL,
    joined_on date NOT NULL,
    gender character varying(10) NOT NULL,
    age_group character varying(10) NOT NULL,
    contact_no character varying(50) NOT NULL,
    dojo_id character varying(255) NOT NULL,
    rank_id character varying(255) NOT NULL,
    source character varying(20) DEFAULT 'ASK'::character varying NOT NULL,
    last_grading_date date,
    last_passed_grading_date date,
    total_accumulated_hours numeric(7,1) DEFAULT 0 NOT NULL,
    accumulated_hours numeric(7,1) DEFAULT 0 NOT NULL,
    weapon_hours numeric(7,1) DEFAULT 0 NOT NULL,
    discount_type character varying(20) DEFAULT 'none'::character varying NOT NULL,
    guardian_name character varying(255),
    guardian_contact character varying(50),
    emergency_contact character varying(255),
    medical_notes text,
    telegram_chat_id character varying(255),
    CONSTRAINT student_hours_order CHECK (((weapon_hours <= accumulated_hours) AND (accumulated_hours <= total_accumulated_hours))),
    CONSTRAINT student_profile_accumulated_hours_check CHECK ((accumulated_hours >= (0)::numeric)),
    CONSTRAINT student_profile_age_group_check CHECK (((age_group)::text = ANY ((ARRAY['Adult'::character varying, 'Child'::character varying])::text[]))),
    CONSTRAINT student_profile_discount_type_check CHECK (((discount_type)::text = ANY ((ARRAY['none'::character varying, 'student'::character varying, 'senior'::character varying, 'nsf'::character varying])::text[]))),
    CONSTRAINT student_profile_gender_check CHECK (((gender)::text = ANY ((ARRAY['Male'::character varying, 'Female'::character varying])::text[]))),
    CONSTRAINT student_profile_role_check CHECK (((role)::text = 'student'::text)),
    CONSTRAINT student_profile_source_check CHECK (((source)::text = ANY ((ARRAY['ASK'::character varying, 'External'::character varying])::text[]))),
    CONSTRAINT student_profile_total_accumulated_hours_check CHECK ((total_accumulated_hours >= (0)::numeric)),
    CONSTRAINT student_profile_weapon_hours_check CHECK ((weapon_hours >= (0)::numeric))
);

COMMENT ON COLUMN public.student_profile.joined_on IS 'Joining date. Like dob it is a real historical fact and is exempt from the seed data 2-year window (2025-11-06..2027-11-06).';

COMMENT ON COLUMN public.student_profile.total_accumulated_hours IS 'Lifetime training hours credited from attended sessions since joining.';

COMMENT ON COLUMN public.student_profile.accumulated_hours IS 'Hours since the last PASSED grading (counts toward the next rank). Resets to 0 on promotion.';

COMMENT ON COLUMN public.student_profile.weapon_hours IS 'The part of accumulated_hours earned in Weapons classes.';

COMMENT ON COLUMN public.student_profile.telegram_chat_id IS 'Telegram personal chat ID for 1-to-1 bot notifications';

CREATE TABLE public.telegram_link_code (
    chat_id character varying(255) NOT NULL,
    user_id character varying(255) NOT NULL,
    code_hash character(64) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    sent_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.users (
    id character varying(255) NOT NULL,
    role character varying(50) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_login_at timestamp with time zone,
    must_change_password boolean DEFAULT false NOT NULL,
    password_changed_at timestamp with time zone,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['student'::character varying, 'guest'::character varying, 'instructor'::character varying, 'admin'::character varying])::text[])))
);

CREATE VIEW public.v_grading_conflict AS
 SELECT 'examiner_template'::text AS conflict,
    g.id AS grading_id,
    g.session_date,
    t.id AS ref_id,
    t.instructor_id
   FROM ((public.grading_session g
     JOIN public.grading_examiner e ON (((e.session_id)::text = (g.id)::text)))
     JOIN public.class_template t ON ((((t.instructor_id)::text = (e.instructor_id)::text) AND (t.weekday = ((EXTRACT(isodow FROM g.session_date))::integer - 1)) AND (t.start_time < g.end_time) AND (g.start_time < t.end_time))))
  WHERE ((g.status)::text <> 'Cancelled'::text)
UNION ALL
 SELECT 'examiner_session'::text AS conflict,
    g.id AS grading_id,
    g.session_date,
    s.lesson_id AS ref_id,
    s.instructor_id
   FROM ((public.grading_session g
     JOIN public.grading_examiner e ON (((e.session_id)::text = (g.id)::text)))
     JOIN public.class_session s ON ((((s.instructor_id)::text = (e.instructor_id)::text) AND (s.session_date = g.session_date) AND ((s.status)::text <> 'Cancelled'::text) AND (s.start_time < g.end_time) AND (g.start_time < s.end_time))))
  WHERE ((g.status)::text <> 'Cancelled'::text)
UNION ALL
 SELECT 'hq_template_open'::text AS conflict,
    g.id AS grading_id,
    g.session_date,
    t.id AS ref_id,
    t.instructor_id
   FROM (public.grading_session g
     JOIN public.class_template t ON ((((t.dojo_id)::text = (g.dojo_id)::text) AND (t.weekday = ((EXTRACT(isodow FROM g.session_date))::integer - 1)) AND (t.start_time < g.end_time) AND (g.start_time < t.end_time))))
  WHERE (((g.status)::text <> 'Cancelled'::text) AND (NOT (EXISTS ( SELECT 1
           FROM public.class_closure c
          WHERE (((c.dojo_id)::text = (g.dojo_id)::text) AND ((g.session_date >= c.from_date) AND (g.session_date <= c.to_date)))))))
UNION ALL
 SELECT 'hq_session'::text AS conflict,
    g.id AS grading_id,
    g.session_date,
    s.lesson_id AS ref_id,
    s.instructor_id
   FROM (public.grading_session g
     JOIN public.class_session s ON ((((s.dojo_id)::text = (g.dojo_id)::text) AND (s.session_date = g.session_date) AND ((s.status)::text <> 'Cancelled'::text) AND (s.start_time < g.end_time) AND (g.start_time < s.end_time))))
  WHERE ((g.status)::text <> 'Cancelled'::text);

COMMENT ON VIEW public.v_grading_conflict IS 'Rows = grading slot clashes with a lesson or an examiner''s class. Must be empty. Replaces a trigger (none used in this prototype).';

ALTER TABLE ONLY public.admin_inbox_item
    ADD CONSTRAINT admin_inbox_item_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.application_checklist
    ADD CONSTRAINT application_checklist_pkey PRIMARY KEY (application_id, rule_id);

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.auto_activation_rule
    ADD CONSTRAINT auto_activation_rule_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.belt_rank
    ADD CONSTRAINT belt_rank_name_key UNIQUE (name);

ALTER TABLE ONLY public.belt_rank
    ADD CONSTRAINT belt_rank_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.belt_rank
    ADD CONSTRAINT belt_rank_sort_order_key UNIQUE (sort_order);

ALTER TABLE ONLY public.check_in
    ADD CONSTRAINT check_in_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.class_attendance
    ADD CONSTRAINT class_attendance_pkey PRIMARY KEY (lesson_id, user_id);

ALTER TABLE ONLY public.class_closure
    ADD CONSTRAINT class_closure_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.class_enrollment
    ADD CONSTRAINT class_enrollment_pkey PRIMARY KEY (user_id, template_id);

ALTER TABLE ONLY public.class_feedback
    ADD CONSTRAINT class_feedback_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.class_feedback_prompt
    ADD CONSTRAINT class_feedback_prompt_pkey PRIMARY KEY (lesson_id, user_id);

ALTER TABLE ONLY public.class_session
    ADD CONSTRAINT class_session_pkey PRIMARY KEY (lesson_id);

ALTER TABLE ONLY public.class_template
    ADD CONSTRAINT class_template_code_key UNIQUE (code);

ALTER TABLE ONLY public.class_template
    ADD CONSTRAINT class_template_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.class_waitlist
    ADD CONSTRAINT class_waitlist_pkey PRIMARY KEY (lesson_id, user_id);

ALTER TABLE ONLY public.dojo
    ADD CONSTRAINT dojo_code_key UNIQUE (code);

ALTER TABLE ONLY public.dojo
    ADD CONSTRAINT dojo_name_key UNIQUE (name);

ALTER TABLE ONLY public.dojo
    ADD CONSTRAINT dojo_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.dojo
    ADD CONSTRAINT dojo_qr_token_key UNIQUE (qr_token);

ALTER TABLE ONLY public.equipment_order
    ADD CONSTRAINT equipment_order_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.exception_request
    ADD CONSTRAINT exception_request_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.followup_attempt
    ADD CONSTRAINT followup_attempt_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.followup
    ADD CONSTRAINT followup_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.grading_application
    ADD CONSTRAINT grading_application_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.grading_candidate
    ADD CONSTRAINT grading_candidate_pkey PRIMARY KEY (session_id, user_id);

ALTER TABLE ONLY public.grading_examiner
    ADD CONSTRAINT grading_examiner_pkey PRIMARY KEY (session_id, instructor_id);

ALTER TABLE ONLY public.grading_history
    ADD CONSTRAINT grading_history_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.grading_session
    ADD CONSTRAINT grading_session_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.guest_pass
    ADD CONSTRAINT guest_pass_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.guest_profile
    ADD CONSTRAINT guest_profile_pkey PRIMARY KEY (user_id);

ALTER TABLE ONLY public.import_issue
    ADD CONSTRAINT import_issue_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.instructor_profile
    ADD CONSTRAINT instructor_profile_pkey PRIMARY KEY (user_id);

ALTER TABLE ONLY public.instructor_remark
    ADD CONSTRAINT instructor_remark_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.level_up_ack
    ADD CONSTRAINT level_up_ack_pkey PRIMARY KEY (user_id, kind, ref_id);

ALTER TABLE ONLY public.makeup_class
    ADD CONSTRAINT makeup_class_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.mc_request
    ADD CONSTRAINT mc_request_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.membership
    ADD CONSTRAINT membership_pkey PRIMARY KEY (user_id);

ALTER TABLE ONLY public.notification_template
    ADD CONSTRAINT notification_template_name_key UNIQUE (name);

ALTER TABLE ONLY public.notification_template
    ADD CONSTRAINT notification_template_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.package_def
    ADD CONSTRAINT package_def_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_invoice_no_key UNIQUE (invoice_no);

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.policy_setting
    ADD CONSTRAINT policy_setting_pkey PRIMARY KEY (setting_key);

ALTER TABLE ONLY public.refund_request
    ADD CONSTRAINT refund_request_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.registration_application
    ADD CONSTRAINT registration_application_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.sent_log
    ADD CONSTRAINT sent_log_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.staff_profile
    ADD CONSTRAINT staff_profile_pkey PRIMARY KEY (user_id);

ALTER TABLE ONLY public.student_package
    ADD CONSTRAINT student_package_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.student_profile
    ADD CONSTRAINT student_profile_member_no_key UNIQUE (member_no);

ALTER TABLE ONLY public.student_profile
    ADD CONSTRAINT student_profile_pkey PRIMARY KEY (user_id);

ALTER TABLE ONLY public.student_profile
    ADD CONSTRAINT student_profile_telegram_chat_id_key UNIQUE (telegram_chat_id);

ALTER TABLE ONLY public.telegram_link_code
    ADD CONSTRAINT telegram_link_code_pkey PRIMARY KEY (chat_id);

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_id_role_key UNIQUE (id, role);

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);

CREATE INDEX admin_inbox_item_status ON public.admin_inbox_item USING btree (status, created_at DESC);

CREATE INDEX class_enrollment_template ON public.class_enrollment USING btree (template_id);

CREATE INDEX idx_attendance_marked_by ON public.class_attendance USING btree (marked_by);

CREATE INDEX idx_attendance_package ON public.class_attendance USING btree (student_package_id);

CREATE INDEX idx_attendance_user ON public.class_attendance USING btree (user_id);

CREATE INDEX idx_audit_action ON public.audit_log USING btree (action);

CREATE INDEX idx_audit_actor ON public.audit_log USING btree (actor_user_id);

CREATE INDEX idx_audit_entity ON public.audit_log USING btree (entity_type, entity_id);

CREATE INDEX idx_audit_time ON public.audit_log USING btree (occurred_at DESC, id DESC);

CREATE INDEX idx_check_in_dojo ON public.check_in USING btree (dojo_id);

CREATE INDEX idx_check_in_lesson ON public.check_in USING btree (lesson_id);

CREATE INDEX idx_check_in_user_time ON public.check_in USING btree (user_id, checked_in_at);

CREATE INDEX idx_checklist_rule ON public.application_checklist USING btree (rule_id);

CREATE INDEX idx_class_session_date ON public.class_session USING btree (session_date);

CREATE INDEX idx_class_session_dojo_date ON public.class_session USING btree (dojo_id, session_date);

CREATE INDEX idx_class_session_instructor_date ON public.class_session USING btree (instructor_id, session_date);

CREATE INDEX idx_class_session_template ON public.class_session USING btree (template_id);

CREATE INDEX idx_class_template_dojo ON public.class_template USING btree (dojo_id);

CREATE INDEX idx_class_template_instructor ON public.class_template USING btree (instructor_id, weekday);

CREATE INDEX idx_class_template_private ON public.class_template USING btree (private_student_id);

CREATE INDEX idx_closure_dojo_dates ON public.class_closure USING btree (dojo_id, from_date, to_date);

CREATE INDEX idx_equipment_user ON public.equipment_order USING btree (user_id);

CREATE INDEX idx_exception_decided_by ON public.exception_request USING btree (decided_by);

CREATE INDEX idx_exception_requested_by ON public.exception_request USING btree (requested_by);

CREATE INDEX idx_exception_status ON public.exception_request USING btree (status);

CREATE INDEX idx_exception_user ON public.exception_request USING btree (user_id);

CREATE INDEX idx_feedback_instructor ON public.class_feedback USING btree (instructor_id);

CREATE INDEX idx_feedback_lesson ON public.class_feedback USING btree (lesson_id);

CREATE INDEX idx_feedback_prompt_user ON public.class_feedback_prompt USING btree (user_id);

CREATE INDEX idx_followup_attempt_followup ON public.followup_attempt USING btree (followup_id);

CREATE INDEX idx_followup_owner ON public.followup USING btree (owner_id);

CREATE INDEX idx_followup_user ON public.followup USING btree (user_id);

CREATE INDEX idx_grading_app_decided_by ON public.grading_application USING btree (decided_by);

CREATE INDEX idx_grading_app_from ON public.grading_application USING btree (from_rank_id);

CREATE INDEX idx_grading_app_payment ON public.grading_application USING btree (fee_payment_id);

CREATE INDEX idx_grading_app_session ON public.grading_application USING btree (session_id);

CREATE INDEX idx_grading_app_to ON public.grading_application USING btree (to_rank_id);

CREATE INDEX idx_grading_app_user ON public.grading_application USING btree (user_id);

CREATE INDEX idx_grading_cand_app ON public.grading_candidate USING btree (application_id);

CREATE INDEX idx_grading_cand_examiner ON public.grading_candidate USING btree (session_id, examiner_id);

CREATE INDEX idx_grading_cand_from ON public.grading_candidate USING btree (from_rank_id);

CREATE INDEX idx_grading_cand_promo_by ON public.grading_candidate USING btree (promotion_decided_by);

CREATE INDEX idx_grading_cand_to ON public.grading_candidate USING btree (to_rank_id);

CREATE INDEX idx_grading_cand_user ON public.grading_candidate USING btree (user_id);

CREATE INDEX idx_grading_examiner_instructor ON public.grading_examiner USING btree (instructor_id);

CREATE INDEX idx_grading_hist_from ON public.grading_history USING btree (from_rank_id);

CREATE INDEX idx_grading_hist_session ON public.grading_history USING btree (grading_session_id);

CREATE INDEX idx_grading_hist_to ON public.grading_history USING btree (to_rank_id);

CREATE INDEX idx_grading_hist_user ON public.grading_history USING btree (user_id);

CREATE INDEX idx_grading_session_date ON public.grading_session USING btree (session_date);

CREATE INDEX idx_grading_session_dojo ON public.grading_session USING btree (dojo_id);

CREATE INDEX idx_grading_session_lead ON public.grading_session USING btree (lead_examiner_id);

CREATE INDEX idx_guest_pass_user ON public.guest_pass USING btree (user_id);

CREATE INDEX idx_import_issue_status ON public.import_issue USING btree (status);

CREATE INDEX idx_makeup_makeup ON public.makeup_class USING btree (makeup_lesson_id);

CREATE INDEX idx_makeup_original ON public.makeup_class USING btree (original_lesson_id);

CREATE INDEX idx_makeup_user ON public.makeup_class USING btree (user_id);

CREATE INDEX idx_mc_decided_by ON public.mc_request USING btree (decided_by);

CREATE INDEX idx_mc_exception ON public.mc_request USING btree (exception_id);

CREATE INDEX idx_mc_package ON public.mc_request USING btree (student_package_id);

CREATE INDEX idx_mc_user ON public.mc_request USING btree (user_id);

CREATE INDEX idx_membership_status ON public.membership USING btree (account_status);

CREATE INDEX idx_payment_package ON public.payment USING btree (student_package_id);

CREATE INDEX idx_payment_paid_at ON public.payment USING btree (paid_at);

CREATE INDEX idx_payment_status ON public.payment USING btree (status);

CREATE INDEX idx_payment_user ON public.payment USING btree (user_id);

CREATE INDEX idx_refund_decided_by ON public.refund_request USING btree (decided_by);

CREATE INDEX idx_refund_payment ON public.refund_request USING btree (payment_id);

CREATE INDEX idx_refund_requested_by ON public.refund_request USING btree (requested_by);

CREATE INDEX idx_refund_user ON public.refund_request USING btree (user_id);

CREATE INDEX idx_reg_app_dojo ON public.registration_application USING btree (dojo_id);

CREATE INDEX idx_reg_app_package ON public.registration_application USING btree (package_id);

CREATE INDEX idx_reg_app_reviewed_by ON public.registration_application USING btree (reviewed_by);

CREATE INDEX idx_reg_app_status ON public.registration_application USING btree (status);

CREATE INDEX idx_reg_app_user ON public.registration_application USING btree (user_id);

CREATE INDEX idx_remark_instructor ON public.instructor_remark USING btree (instructor_id);

CREATE INDEX idx_remark_lesson ON public.instructor_remark USING btree (lesson_id);

CREATE INDEX idx_remark_student ON public.instructor_remark USING btree (student_id);

CREATE INDEX idx_sent_log_sent_by ON public.sent_log USING btree (sent_by);

CREATE INDEX idx_sent_log_template ON public.sent_log USING btree (template_id);

CREATE INDEX idx_student_package_package ON public.student_package USING btree (package_id);

CREATE INDEX idx_student_package_status ON public.student_package USING btree (status, expires_at);

CREATE INDEX idx_student_package_user ON public.student_package USING btree (user_id);

CREATE INDEX idx_student_profile_dojo ON public.student_profile USING btree (dojo_id);

CREATE INDEX idx_student_profile_name ON public.student_profile USING btree (full_name);

CREATE INDEX idx_student_profile_rank ON public.student_profile USING btree (rank_id);

CREATE INDEX idx_waitlist_user ON public.class_waitlist USING btree (user_id);

CREATE INDEX telegram_link_code_user_sent ON public.telegram_link_code USING btree (user_id, sent_at);

CREATE TRIGGER audit_log_no_change BEFORE DELETE OR UPDATE ON public.audit_log FOR EACH ROW EXECUTE FUNCTION public.audit_log_guard();

CREATE TRIGGER audit_log_no_truncate BEFORE TRUNCATE ON public.audit_log FOR EACH STATEMENT EXECUTE FUNCTION public.audit_log_guard();

ALTER TABLE ONLY public.admin_inbox_item
    ADD CONSTRAINT admin_inbox_item_answered_by_fkey FOREIGN KEY (answered_by) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.admin_inbox_item
    ADD CONSTRAINT admin_inbox_item_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.application_checklist
    ADD CONSTRAINT application_checklist_application_id_fkey FOREIGN KEY (application_id) REFERENCES public.registration_application(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.application_checklist
    ADD CONSTRAINT application_checklist_rule_id_fkey FOREIGN KEY (rule_id) REFERENCES public.auto_activation_rule(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_actor_user_id_fkey FOREIGN KEY (actor_user_id) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.check_in
    ADD CONSTRAINT check_in_dojo_id_fkey FOREIGN KEY (dojo_id) REFERENCES public.dojo(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.check_in
    ADD CONSTRAINT check_in_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.class_session(lesson_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.check_in
    ADD CONSTRAINT check_in_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_attendance
    ADD CONSTRAINT class_attendance_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.class_session(lesson_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_attendance
    ADD CONSTRAINT class_attendance_marked_by_fkey FOREIGN KEY (marked_by) REFERENCES public.instructor_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.class_attendance
    ADD CONSTRAINT class_attendance_student_package_id_fkey FOREIGN KEY (student_package_id) REFERENCES public.student_package(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.class_attendance
    ADD CONSTRAINT class_attendance_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_closure
    ADD CONSTRAINT class_closure_dojo_id_fkey FOREIGN KEY (dojo_id) REFERENCES public.dojo(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_enrollment
    ADD CONSTRAINT class_enrollment_template_id_fkey FOREIGN KEY (template_id) REFERENCES public.class_template(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_enrollment
    ADD CONSTRAINT class_enrollment_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_feedback
    ADD CONSTRAINT class_feedback_instructor_id_fkey FOREIGN KEY (instructor_id) REFERENCES public.instructor_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_feedback
    ADD CONSTRAINT class_feedback_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.class_session(lesson_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_feedback_prompt
    ADD CONSTRAINT class_feedback_prompt_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.class_session(lesson_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_feedback_prompt
    ADD CONSTRAINT class_feedback_prompt_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_session
    ADD CONSTRAINT class_session_closure_id_fkey FOREIGN KEY (closure_id) REFERENCES public.class_closure(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.class_session
    ADD CONSTRAINT class_session_dojo_id_fkey FOREIGN KEY (dojo_id) REFERENCES public.dojo(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.class_session
    ADD CONSTRAINT class_session_instructor_id_fkey FOREIGN KEY (instructor_id) REFERENCES public.instructor_profile(user_id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.class_session
    ADD CONSTRAINT class_session_template_id_fkey FOREIGN KEY (template_id) REFERENCES public.class_template(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.class_template
    ADD CONSTRAINT class_template_dojo_id_fkey FOREIGN KEY (dojo_id) REFERENCES public.dojo(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.class_template
    ADD CONSTRAINT class_template_instructor_id_fkey FOREIGN KEY (instructor_id) REFERENCES public.instructor_profile(user_id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.class_template
    ADD CONSTRAINT class_template_private_student_id_fkey FOREIGN KEY (private_student_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_waitlist
    ADD CONSTRAINT class_waitlist_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.class_session(lesson_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_waitlist
    ADD CONSTRAINT class_waitlist_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.equipment_order
    ADD CONSTRAINT equipment_order_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.exception_request
    ADD CONSTRAINT exception_request_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES public.staff_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.exception_request
    ADD CONSTRAINT exception_request_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES public.staff_profile(user_id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.exception_request
    ADD CONSTRAINT exception_request_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.followup_attempt
    ADD CONSTRAINT followup_attempt_followup_id_fkey FOREIGN KEY (followup_id) REFERENCES public.followup(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.followup
    ADD CONSTRAINT followup_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.staff_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.followup
    ADD CONSTRAINT followup_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.grading_application
    ADD CONSTRAINT grading_application_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES public.staff_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.grading_application
    ADD CONSTRAINT grading_application_fee_payment_id_fkey FOREIGN KEY (fee_payment_id) REFERENCES public.payment(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.grading_application
    ADD CONSTRAINT grading_application_from_rank_id_fkey FOREIGN KEY (from_rank_id) REFERENCES public.belt_rank(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.grading_application
    ADD CONSTRAINT grading_application_session_id_fkey FOREIGN KEY (session_id) REFERENCES public.grading_session(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.grading_application
    ADD CONSTRAINT grading_application_to_rank_id_fkey FOREIGN KEY (to_rank_id) REFERENCES public.belt_rank(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.grading_application
    ADD CONSTRAINT grading_application_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.grading_candidate
    ADD CONSTRAINT grading_candidate_application_id_fkey FOREIGN KEY (application_id) REFERENCES public.grading_application(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.grading_candidate
    ADD CONSTRAINT grading_candidate_from_rank_id_fkey FOREIGN KEY (from_rank_id) REFERENCES public.belt_rank(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.grading_candidate
    ADD CONSTRAINT grading_candidate_promotion_decided_by_fkey FOREIGN KEY (promotion_decided_by) REFERENCES public.staff_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.grading_candidate
    ADD CONSTRAINT grading_candidate_session_id_examiner_id_fkey FOREIGN KEY (session_id, examiner_id) REFERENCES public.grading_examiner(session_id, instructor_id);

ALTER TABLE ONLY public.grading_candidate
    ADD CONSTRAINT grading_candidate_session_id_fkey FOREIGN KEY (session_id) REFERENCES public.grading_session(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.grading_candidate
    ADD CONSTRAINT grading_candidate_to_rank_id_fkey FOREIGN KEY (to_rank_id) REFERENCES public.belt_rank(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.grading_candidate
    ADD CONSTRAINT grading_candidate_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.grading_examiner
    ADD CONSTRAINT grading_examiner_instructor_id_fkey FOREIGN KEY (instructor_id) REFERENCES public.instructor_profile(user_id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.grading_examiner
    ADD CONSTRAINT grading_examiner_session_id_fkey FOREIGN KEY (session_id) REFERENCES public.grading_session(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.grading_history
    ADD CONSTRAINT grading_history_from_rank_id_fkey FOREIGN KEY (from_rank_id) REFERENCES public.belt_rank(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.grading_history
    ADD CONSTRAINT grading_history_grading_session_id_fkey FOREIGN KEY (grading_session_id) REFERENCES public.grading_session(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.grading_history
    ADD CONSTRAINT grading_history_to_rank_id_fkey FOREIGN KEY (to_rank_id) REFERENCES public.belt_rank(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.grading_history
    ADD CONSTRAINT grading_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.grading_session
    ADD CONSTRAINT grading_session_dojo_id_fkey FOREIGN KEY (dojo_id) REFERENCES public.dojo(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.grading_session
    ADD CONSTRAINT grading_session_lead_examiner_id_fkey FOREIGN KEY (lead_examiner_id) REFERENCES public.instructor_profile(user_id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.guest_pass
    ADD CONSTRAINT guest_pass_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.guest_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.guest_profile
    ADD CONSTRAINT guest_profile_user_id_role_fkey FOREIGN KEY (user_id, role) REFERENCES public.users(id, role) ON DELETE CASCADE;

ALTER TABLE ONLY public.import_issue
    ADD CONSTRAINT import_issue_matched_user_id_fkey FOREIGN KEY (matched_user_id) REFERENCES public.student_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.import_issue
    ADD CONSTRAINT import_issue_template_id_fkey FOREIGN KEY (template_id) REFERENCES public.class_template(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.instructor_profile
    ADD CONSTRAINT instructor_profile_user_id_role_fkey FOREIGN KEY (user_id, role) REFERENCES public.users(id, role) ON DELETE CASCADE;

ALTER TABLE ONLY public.instructor_remark
    ADD CONSTRAINT instructor_remark_instructor_id_fkey FOREIGN KEY (instructor_id) REFERENCES public.instructor_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.instructor_remark
    ADD CONSTRAINT instructor_remark_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.class_session(lesson_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.instructor_remark
    ADD CONSTRAINT instructor_remark_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.level_up_ack
    ADD CONSTRAINT level_up_ack_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.makeup_class
    ADD CONSTRAINT makeup_class_makeup_lesson_id_fkey FOREIGN KEY (makeup_lesson_id) REFERENCES public.class_session(lesson_id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.makeup_class
    ADD CONSTRAINT makeup_class_original_lesson_id_fkey FOREIGN KEY (original_lesson_id) REFERENCES public.class_session(lesson_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.makeup_class
    ADD CONSTRAINT makeup_class_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.mc_request
    ADD CONSTRAINT mc_request_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES public.staff_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.mc_request
    ADD CONSTRAINT mc_request_exception_id_fkey FOREIGN KEY (exception_id) REFERENCES public.exception_request(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.mc_request
    ADD CONSTRAINT mc_request_student_package_id_fkey FOREIGN KEY (student_package_id) REFERENCES public.student_package(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.mc_request
    ADD CONSTRAINT mc_request_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.membership
    ADD CONSTRAINT membership_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_student_package_id_fkey FOREIGN KEY (student_package_id) REFERENCES public.student_package(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.refund_request
    ADD CONSTRAINT refund_request_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES public.staff_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.refund_request
    ADD CONSTRAINT refund_request_payment_id_fkey FOREIGN KEY (payment_id) REFERENCES public.payment(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.refund_request
    ADD CONSTRAINT refund_request_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES public.staff_profile(user_id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.refund_request
    ADD CONSTRAINT refund_request_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.registration_application
    ADD CONSTRAINT registration_application_dojo_id_fkey FOREIGN KEY (dojo_id) REFERENCES public.dojo(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.registration_application
    ADD CONSTRAINT registration_application_package_id_fkey FOREIGN KEY (package_id) REFERENCES public.package_def(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.registration_application
    ADD CONSTRAINT registration_application_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.staff_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.registration_application
    ADD CONSTRAINT registration_application_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.sent_log
    ADD CONSTRAINT sent_log_sent_by_fkey FOREIGN KEY (sent_by) REFERENCES public.staff_profile(user_id) ON DELETE SET NULL;

ALTER TABLE ONLY public.sent_log
    ADD CONSTRAINT sent_log_template_id_fkey FOREIGN KEY (template_id) REFERENCES public.notification_template(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.staff_profile
    ADD CONSTRAINT staff_profile_user_id_role_fkey FOREIGN KEY (user_id, role) REFERENCES public.users(id, role) ON DELETE CASCADE;

ALTER TABLE ONLY public.student_package
    ADD CONSTRAINT student_package_package_id_fkey FOREIGN KEY (package_id) REFERENCES public.package_def(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.student_package
    ADD CONSTRAINT student_package_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.student_profile(user_id) ON DELETE CASCADE;

ALTER TABLE ONLY public.student_profile
    ADD CONSTRAINT student_profile_dojo_id_fkey FOREIGN KEY (dojo_id) REFERENCES public.dojo(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.student_profile
    ADD CONSTRAINT student_profile_rank_id_fkey FOREIGN KEY (rank_id) REFERENCES public.belt_rank(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.student_profile
    ADD CONSTRAINT student_profile_user_id_role_fkey FOREIGN KEY (user_id, role) REFERENCES public.users(id, role) ON DELETE CASCADE;

ALTER TABLE ONLY public.telegram_link_code
    ADD CONSTRAINT telegram_link_code_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

\unrestrict BCTVhYjXc6QTzQNR9j6UNYeNFvFSyTUesnl7IpPFqW8rHTNo8HV4qSigLvwry1U

