-- Paiement d'une demande d'inscription (10 décembre 2026).
-- Parcours : demande -> appel (contacted) -> paiement noté (paid) -> compte activé (activated).
-- À passer AVANT de déployer le code qui lit ces colonnes. Sans danger si rejoué.

alter table registration_requests
    add column if not exists paid_at timestamptz,
    add column if not exists paid_amount numeric(10, 2),
    add column if not exists paid_method text;

comment on column registration_requests.paid_at is 'Date où l''admin a noté le paiement.';
comment on column registration_requests.paid_amount is 'Montant payé en DH (0 = accès offert).';
comment on column registration_requests.paid_method is 'especes | virement | cashplus | wafacash | offert | autre';
