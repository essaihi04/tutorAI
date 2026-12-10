-- Numéro WhatsApp d'un parent sur la demande d'inscription (10 décembre 2026).
-- Sert au bilan du dimanche et à l'alerte d'absence envoyés aux parents (admin, onglet « Parents »).
-- À passer AVANT de déployer le code qui écrit cette colonne. Sans danger si rejoué.

alter table registration_requests
    add column if not exists parent_phone text;

comment on column registration_requests.parent_phone is 'WhatsApp d''un parent : bilan de la semaine et alerte d''absence.';
