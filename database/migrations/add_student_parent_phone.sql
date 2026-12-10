-- Numéro WhatsApp d'un parent sur le compte de l'élève (10 décembre 2026).
-- L'onglet « Parents » de l'admin montre tous les comptes ouverts, y compris ceux créés à la main (sans demande
-- d'inscription) : leur numéro de parent se garde ici. Pour un compte issu d'une demande, ce numéro passe avant
-- celui de la demande (registration_requests.parent_phone).
-- À passer AVANT de déployer le code qui lit cette colonne. Sans danger si rejoué.

alter table students
    add column if not exists parent_phone text;

comment on column students.parent_phone is 'WhatsApp d''un parent, saisi dans l''admin : bilan de la semaine et alerte d''absence.';
