--
-- PostgreSQL database dump
--

\restrict bRk4MXonkfCXd2kSfrFK43ZkJ3fWzGdnt4a3FEbBr6UtSdzEGoRIVdwprbaKOpT

-- Dumped from database version 16.13
-- Dumped by pg_dump version 16.13

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: ruletype; Type: TYPE; Schema: public; Owner: autowallet
--

CREATE TYPE public.ruletype AS ENUM (
    'lock_fixed',
    'percentage_remainder'
);


ALTER TYPE public.ruletype OWNER TO autowallet;

--
-- Name: transactionstatus; Type: TYPE; Schema: public; Owner: autowallet
--

CREATE TYPE public.transactionstatus AS ENUM (
    'pending',
    'processed',
    'failed'
);


ALTER TYPE public.transactionstatus OWNER TO autowallet;

--
-- Name: userrole; Type: TYPE; Schema: public; Owner: autowallet
--

CREATE TYPE public.userrole AS ENUM (
    'user',
    'admin'
);


ALTER TYPE public.userrole OWNER TO autowallet;

--
-- Name: wallettype; Type: TYPE; Schema: public; Owner: autowallet
--

CREATE TYPE public.wallettype AS ENUM (
    'main',
    'rent',
    'tax',
    'savings',
    'free'
);


ALTER TYPE public.wallettype OWNER TO autowallet;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alembic_version; Type: TABLE; Schema: public; Owner: autowallet
--

CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);


ALTER TABLE public.alembic_version OWNER TO autowallet;

--
-- Name: allocations; Type: TABLE; Schema: public; Owner: autowallet
--

CREATE TABLE public.allocations (
    id character varying NOT NULL,
    transaction_id character varying NOT NULL,
    user_id character varying NOT NULL,
    wallet_type public.wallettype NOT NULL,
    amount double precision NOT NULL,
    created_at timestamp without time zone NOT NULL
);


ALTER TABLE public.allocations OWNER TO autowallet;

--
-- Name: rules; Type: TABLE; Schema: public; Owner: autowallet
--

CREATE TABLE public.rules (
    id character varying NOT NULL,
    user_id character varying NOT NULL,
    name character varying NOT NULL,
    rule_type public.ruletype NOT NULL,
    target_wallet public.wallettype NOT NULL,
    priority integer NOT NULL,
    fixed_amount double precision,
    percentage double precision,
    condition_field character varying,
    condition_operator character varying,
    condition_value double precision,
    is_active boolean
);


ALTER TABLE public.rules OWNER TO autowallet;

--
-- Name: transactions; Type: TABLE; Schema: public; Owner: autowallet
--

CREATE TABLE public.transactions (
    id character varying NOT NULL,
    user_id character varying NOT NULL,
    reference character varying NOT NULL,
    amount double precision NOT NULL,
    status public.transactionstatus,
    created_at timestamp without time zone,
    processed_at timestamp without time zone
);


ALTER TABLE public.transactions OWNER TO autowallet;

--
-- Name: two_factor_recovery_codes; Type: TABLE; Schema: public; Owner: autowallet
--

CREATE TABLE public.two_factor_recovery_codes (
    id character varying NOT NULL,
    user_id character varying NOT NULL,
    code_hash character varying(64) NOT NULL,
    created_at timestamp without time zone NOT NULL
);


ALTER TABLE public.two_factor_recovery_codes OWNER TO autowallet;

--
-- Name: users; Type: TABLE; Schema: public; Owner: autowallet
--

CREATE TABLE public.users (
    id character varying NOT NULL,
    email character varying NOT NULL,
    hashed_password character varying,
    full_name character varying NOT NULL,
    role public.userrole NOT NULL,
    is_active boolean,
    oauth_provider character varying,
    oauth_id character varying,
    two_factor_secret character varying,
    two_factor_enabled boolean,
    created_at timestamp without time zone,
    bank_account_id character varying,
    email_verified boolean DEFAULT false NOT NULL
);


ALTER TABLE public.users OWNER TO autowallet;

--
-- Name: wallets; Type: TABLE; Schema: public; Owner: autowallet
--

CREATE TABLE public.wallets (
    id character varying NOT NULL,
    user_id character varying NOT NULL,
    wallet_type public.wallettype NOT NULL,
    balance double precision NOT NULL
);


ALTER TABLE public.wallets OWNER TO autowallet;

--
-- Data for Name: alembic_version; Type: TABLE DATA; Schema: public; Owner: autowallet
--

COPY public.alembic_version (version_num) FROM stdin;
cf8ae45a8c0d
\.


--
-- Data for Name: allocations; Type: TABLE DATA; Schema: public; Owner: autowallet
--

COPY public.allocations (id, transaction_id, user_id, wallet_type, amount, created_at) FROM stdin;
\.


--
-- Data for Name: rules; Type: TABLE DATA; Schema: public; Owner: autowallet
--

COPY public.rules (id, user_id, name, rule_type, target_wallet, priority, fixed_amount, percentage, condition_field, condition_operator, condition_value, is_active) FROM stdin;
5f17b7c4-cece-4de5-9299-d450c55ebf96	d26d6183-1f87-4dd5-b6a4-55f771cea3df	Free to spend	percentage_remainder	free	4	\N	100	\N	\N	\N	t
05cc484a-39ea-464e-8bba-bdd5d4a869df	d26d6183-1f87-4dd5-b6a4-55f771cea3df	Savings (capped)	percentage_remainder	savings	3	\N	10	savings_balance	<	5000	t
6d51d88b-7059-4d23-b48d-89817621936b	d26d6183-1f87-4dd5-b6a4-55f771cea3df	Rent lock	lock_fixed	rent	1	4000	\N	rent_balance	<	4000	t
80fd54ed-5a2b-442b-ba21-fc2048555e74	d26d6183-1f87-4dd5-b6a4-55f771cea3df	Tax	percentage_remainder	tax	2	\N	20	\N	\N	\N	t
682fa3ee-feb5-4e50-89d9-bc1bacafefa5	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	Rent lock	lock_fixed	rent	1	3500	\N	rent_balance	<	3500	t
628c7d32-74c8-47f0-a77f-d220db260475	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	Tax	percentage_remainder	tax	2	\N	15	\N	\N	\N	t
409818d8-caf8-4f35-9c4b-73886e1eb9a4	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	Savings (capped)	percentage_remainder	savings	3	\N	15	savings_balance	<	10000	t
8587c7ad-d5b1-4c82-80d3-cf5e46c14ee3	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	Free to spend	percentage_remainder	free	4	\N	100	\N	\N	\N	t
\.


--
-- Data for Name: transactions; Type: TABLE DATA; Schema: public; Owner: autowallet
--

COPY public.transactions (id, user_id, reference, amount, status, created_at, processed_at) FROM stdin;
6fe599fc-d7ca-4cd9-abcd-9a890d887b37	d26d6183-1f87-4dd5-b6a4-55f771cea3df	ONBOARD-TEST-1	10000	processed	2026-10-08 21:48:20.391455	2026-10-08 21:48:20.40548
\.


--
-- Data for Name: two_factor_recovery_codes; Type: TABLE DATA; Schema: public; Owner: autowallet
--

COPY public.two_factor_recovery_codes (id, user_id, code_hash, created_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: autowallet
--

COPY public.users (id, email, hashed_password, full_name, role, is_active, oauth_provider, oauth_id, two_factor_secret, two_factor_enabled, created_at, bank_account_id, email_verified) FROM stdin;
d26d6183-1f87-4dd5-b6a4-55f771cea3df	hello@example.com	$2b$12$/3o8w2rR5Y80rGmM7IF4O.xnafZWapCxFn4/wMZLMt4.hQr26oyOe	hello	user	t	\N	\N	\N	f	2026-10-08 21:46:15.514926	hello	f
fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	mehdibon1337@gmail.com	\N	Mehdi	user	t	google	103725476977151608562	\N	f	2026-10-31 16:10:00.120667	\N	f
\.


--
-- Data for Name: wallets; Type: TABLE DATA; Schema: public; Owner: autowallet
--

COPY public.wallets (id, user_id, wallet_type, balance) FROM stdin;
c4db9cf4-abff-429d-bc2d-4cdaf79d8418	d26d6183-1f87-4dd5-b6a4-55f771cea3df	main	0
16407bf9-d488-4e9f-af9d-75841fab3a9a	d26d6183-1f87-4dd5-b6a4-55f771cea3df	free	4320
18f2f269-d691-4db6-a60f-bbf5aad7806b	d26d6183-1f87-4dd5-b6a4-55f771cea3df	rent	4000
cc41d3f0-5360-42b9-befb-59c4c03d9adf	d26d6183-1f87-4dd5-b6a4-55f771cea3df	tax	1200
e0342c5d-927b-4c45-b0f4-590d56ad8482	d26d6183-1f87-4dd5-b6a4-55f771cea3df	savings	480
3fb24fa6-b59f-405c-b67a-0f974a29c971	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	main	0
9882e7da-d423-4a37-b8d1-6d770dab0793	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	rent	0
9dae53f3-ac5b-4912-bddd-16851e6b01cb	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	tax	0
c89e1834-02a3-4e0f-a22a-805df8e5121e	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	savings	0
26096d36-d510-407a-a4cc-5fd23acb6dbd	fdfa3d89-8aa1-4ab2-aa21-c5cd2a132c28	free	0
\.


--
-- Name: alembic_version alembic_version_pkc; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);


--
-- Name: allocations allocations_pkey; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.allocations
    ADD CONSTRAINT allocations_pkey PRIMARY KEY (id);


--
-- Name: rules rules_pkey; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.rules
    ADD CONSTRAINT rules_pkey PRIMARY KEY (id);


--
-- Name: transactions transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_pkey PRIMARY KEY (id);


--
-- Name: two_factor_recovery_codes two_factor_recovery_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.two_factor_recovery_codes
    ADD CONSTRAINT two_factor_recovery_codes_pkey PRIMARY KEY (id);


--
-- Name: two_factor_recovery_codes uq_recovery_code_user_hash; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.two_factor_recovery_codes
    ADD CONSTRAINT uq_recovery_code_user_hash UNIQUE (user_id, code_hash);


--
-- Name: users uq_users_bank_account_id; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT uq_users_bank_account_id UNIQUE (bank_account_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: wallets wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_pkey PRIMARY KEY (id);


--
-- Name: ix_allocations_transaction_id; Type: INDEX; Schema: public; Owner: autowallet
--

CREATE INDEX ix_allocations_transaction_id ON public.allocations USING btree (transaction_id);


--
-- Name: ix_allocations_user_id; Type: INDEX; Schema: public; Owner: autowallet
--

CREATE INDEX ix_allocations_user_id ON public.allocations USING btree (user_id);


--
-- Name: ix_transactions_reference; Type: INDEX; Schema: public; Owner: autowallet
--

CREATE UNIQUE INDEX ix_transactions_reference ON public.transactions USING btree (reference);


--
-- Name: ix_two_factor_recovery_codes_user_id; Type: INDEX; Schema: public; Owner: autowallet
--

CREATE INDEX ix_two_factor_recovery_codes_user_id ON public.two_factor_recovery_codes USING btree (user_id);


--
-- Name: ix_users_email; Type: INDEX; Schema: public; Owner: autowallet
--

CREATE UNIQUE INDEX ix_users_email ON public.users USING btree (email);


--
-- Name: allocations allocations_transaction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.allocations
    ADD CONSTRAINT allocations_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES public.transactions(id);


--
-- Name: allocations allocations_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.allocations
    ADD CONSTRAINT allocations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: rules rules_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.rules
    ADD CONSTRAINT rules_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: transactions transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: two_factor_recovery_codes two_factor_recovery_codes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.two_factor_recovery_codes
    ADD CONSTRAINT two_factor_recovery_codes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: wallets wallets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: autowallet
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict bRk4MXonkfCXd2kSfrFK43ZkJ3fWzGdnt4a3FEbBr6UtSdzEGoRIVdwprbaKOpT

