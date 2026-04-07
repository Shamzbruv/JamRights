-- Seed Data for Daily Quizzes
-- Provides initial sample questions so the /quiz/daily endpoint has active data

INSERT INTO public.quiz_questions
(id, category_id, issue_id, question_text, option_a, option_b, option_c, option_d, correct_option, difficulty, is_active, published_on, tags)
VALUES 
('fc7fc1f1-3343-41bb-a131-7e8ccda95982', '54fa8710-9365-45ce-fd08-2def5628d2f5', '9b7f48bb-ac55-2e21-86a8-d446a24d7cf8', 
'At what age does the Child Care and Protection Act consider someone an adult and therefore not subject to its protections?', 
'16 years', '18 years', '21 years', '14 years', 'B', 'easy', true, CURRENT_DATE, ARRAY['CCPA', 'Age of Majority']),

('2ab22a3f-e1ba-44ac-97a7-33f7956a94b3', '54fa8710-9365-45ce-fd08-2def5628d2f5', 'a3471711-040d-e190-9a98-4a141741fc77', 
'Which of the following describes a scenario where marital rape can be charged under the Sexual Offences Act?', 
'Only if the couple is legally divorced.', 
'If the couple resides in different countries.', 
'If there is an existing separation agreement or the husband has a sexually transmitted infection.', 
'Marital rape is not recognized under the Sexual Offences Act.', 
'C', 'medium', true, CURRENT_DATE, ARRAY['Sexual Offences', 'Marital Rights']),

('e39a5ca2-ac1d-40c2-b7e5-1a868f76d498', 'cda22267-fa25-feb0-6743-cd474ddac92c', '7a7e30bb-42b7-361e-becf-4d7e1a349c14', 
'Can a landlord legally cut off utilities or change the locks (self-help eviction) to force out a tenant who overstayed their notice?', 
'Yes, if the notice has fully expired.', 
'Yes, but only if they give a 5-day warning.', 
'No, self-help evictions are illegal and they must apply for an eviction order in court.', 
'No, they must call the police to forcefully remove the tenant directly.', 
'C', 'hard', true, CURRENT_DATE, ARRAY['Eviction', 'Rent Restriction']),

('ab88d75e-88fc-4af2-9477-7acabdb8ccff', '34604141-eda9-918d-84aa-779d8ced599d', '1c846503-9c3e-fd26-5855-d676a1345dcb', 
'Under the Employment (Equal Pay for Men and Women) Act, how are equal pay disputes typically resolved first?', 
'Immediate court trial', 
'Mediation dispute procedure', 
'Police intervention', 
'Automatic wage garnishment', 
'B', 'easy', true, CURRENT_DATE - INTERVAL '1 day', ARRAY['Employment', 'Equal Pay'])
ON CONFLICT DO NOTHING;
