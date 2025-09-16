-- NAMASTE-FHIR Integration - Sample Data for Development
-- This file contains sample NAMASTE codes and ICD-11 TM2 mappings for testing

-- Sample NAMASTE AYUSH Codes
INSERT INTO namaste_codes (code, display, definition, category, subcategory, language, status) VALUES 
-- Ayurvedic Conditions
('NAM-001', 'Vata Vikruti', 'Disorders related to Vata dosha imbalance causing movement and nervous system issues', 'Ayurveda', 'Dosha Imbalance', 'en', 'active'),
('NAM-002', 'Pitta Vikruti', 'Disorders related to Pitta dosha imbalance affecting digestion and metabolism', 'Ayurveda', 'Dosha Imbalance', 'en', 'active'),
('NAM-003', 'Kapha Vikruti', 'Disorders related to Kapha dosha imbalance affecting structure and immunity', 'Ayurveda', 'Dosha Imbalance', 'en', 'active'),
('NAM-004', 'Agnimandya', 'Weak digestive fire leading to various digestive disorders', 'Ayurveda', 'Digestive Disorders', 'en', 'active'),
('NAM-005', 'Ama Dosha', 'Accumulation of toxins due to improper digestion and metabolism', 'Ayurveda', 'Metabolic Disorders', 'en', 'active'),

-- Unani Medicine
('NAM-101', 'Mizaj-e-Har', 'Hot temperament causing inflammatory conditions', 'Unani', 'Temperament', 'en', 'active'),
('NAM-102', 'Mizaj-e-Barid', 'Cold temperament causing sluggish metabolism', 'Unani', 'Temperament', 'en', 'active'),
('NAM-103', 'Sue Mizaj Damwi', 'Blood-related temperamental disorders', 'Unani', 'Humoral Imbalance', 'en', 'active'),
('NAM-104', 'Sue Mizaj Balghami', 'Phlegmatic temperamental disorders', 'Unani', 'Humoral Imbalance', 'en', 'active'),
('NAM-105', 'Waram-e-Sauda', 'Melancholic swelling and inflammation', 'Unani', 'Inflammatory Conditions', 'en', 'active'),

-- Siddha Medicine
('NAM-201', 'Vatha Kuttram', 'Wind humor imbalance in Siddha system', 'Siddha', 'Humor Imbalance', 'en', 'active'),
('NAM-202', 'Pitha Kuttram', 'Bile humor imbalance in Siddha system', 'Siddha', 'Humor Imbalance', 'en', 'active'),
('NAM-203', 'Kapha Kuttram', 'Phlegm humor imbalance in Siddha system', 'Siddha', 'Humor Imbalance', 'en', 'active'),
('NAM-204', 'Azhikkal Noi', 'Chronic degenerative diseases in Siddha', 'Siddha', 'Chronic Diseases', 'en', 'active'),
('NAM-205', 'Keel Vayu', 'Arthritis and joint disorders', 'Siddha', 'Musculoskeletal', 'en', 'active'),

-- Homeopathy
('NAM-301', 'Psoric Miasm', 'Fundamental disease tendency causing skin and functional disorders', 'Homeopathy', 'Constitutional', 'en', 'active'),
('NAM-302', 'Sycotic Miasm', 'Constitutional tendency causing overgrowth and proliferative conditions', 'Homeopathy', 'Constitutional', 'en', 'active'),
('NAM-303', 'Syphilitic Miasm', 'Destructive constitutional tendency causing degenerative disorders', 'Homeopathy', 'Constitutional', 'en', 'active'),
('NAM-304', 'Constitutional Remedy Type', 'Individual constitutional medicine classification', 'Homeopathy', 'Constitutional', 'en', 'active'),
('NAM-305', 'Acute Miasmatic Expression', 'Acute manifestation of chronic constitutional state', 'Homeopathy', 'Acute Conditions', 'en', 'active'),

-- Yoga Therapy
('NAM-401', 'Pranayama Disorders', 'Breathing pattern imbalances affecting health', 'Yoga', 'Pranayama', 'en', 'active'),
('NAM-402', 'Chakra Imbalance', 'Energy center blockages causing physical and mental symptoms', 'Yoga', 'Energy Medicine', 'en', 'active'),
('NAM-403', 'Asana-related Injuries', 'Physical injuries from improper yoga practice', 'Yoga', 'Physical Practice', 'en', 'active'),
('NAM-404', 'Meditation Disorders', 'Mental disturbances related to meditation practice', 'Yoga', 'Mental Health', 'en', 'active'),
('NAM-405', 'Kundalini Syndrome', 'Energy awakening-related physical and mental symptoms', 'Yoga', 'Energy Medicine', 'en', 'active'),

-- Naturopathy
('NAM-501', 'Toxic Overload', 'Accumulation of toxins affecting multiple body systems', 'Naturopathy', 'Detoxification', 'en', 'active'),
('NAM-502', 'Vital Force Depletion', 'Reduced life energy affecting healing capacity', 'Naturopathy', 'Constitutional', 'en', 'active'),
('NAM-503', 'Lifestyle Disorders', 'Health problems caused by modern lifestyle factors', 'Naturopathy', 'Lifestyle Medicine', 'en', 'active'),
('NAM-504', 'Constitutional Weakness', 'Inherited or acquired constitutional deficiencies', 'Naturopathy', 'Constitutional', 'en', 'active'),
('NAM-505', 'Environmental Sensitivity', 'Hypersensitivity to environmental factors', 'Naturopathy', 'Environmental Health', 'en', 'active');

-- NAMASTE Multilingual Translations (Hindi/Devanagari)
INSERT INTO namaste_translations (namaste_code_id, language, display, definition, script) VALUES 
((SELECT id FROM namaste_codes WHERE code = 'NAM-001'), 'hi', 'वात विकृति', 'वात दोष के असंतुलन से संबंधित विकार', 'Devanagari'),
((SELECT id FROM namaste_codes WHERE code = 'NAM-002'), 'hi', 'पित्त विकृति', 'पित्त दोष के असंतुलन से संबंधित विकार', 'Devanagari'),
((SELECT id FROM namaste_codes WHERE code = 'NAM-003'), 'hi', 'कफ विकृति', 'कफ दोष के असंतुलन से संबंधित विकार', 'Devanagari'),
((SELECT id FROM namaste_codes WHERE code = 'NAM-004'), 'hi', 'अग्निमांद्य', 'पाचक अग्नि की कमी से होने वाले विकार', 'Devanagari'),
((SELECT id FROM namaste_codes WHERE code = 'NAM-005'), 'hi', 'आम दोष', 'अनुचित पाचन के कारण विषाक्त पदार्थों का संचय', 'Devanagari');

-- Sample WHO ICD-11 TM2 Codes (Traditional Medicine Module 2)
INSERT INTO icd11_tm2_codes (icd11_id, code, display, definition, parent_id, classification_kind, foundation_uri, language, status, version) VALUES 
-- Traditional Medicine Patterns
('TM2.0', 'TM2-A000', 'Traditional medicine patterns involving constitutional factors', 'Health conditions described by constitutional imbalances in traditional medicine systems', NULL, 'category', 'http://id.who.int/icd/entity/1234567890', 'en', 'active', '2023-01'),
('TM2.1', 'TM2-A001', 'Qi stagnation pattern', 'Pattern characterized by blocked or stagnant vital energy flow', 'TM2.0', 'category', 'http://id.who.int/icd/entity/1234567891', 'en', 'active', '2023-01'),
('TM2.2', 'TM2-A002', 'Qi deficiency pattern', 'Pattern characterized by insufficient vital energy', 'TM2.0', 'category', 'http://id.who.int/icd/entity/1234567892', 'en', 'active', '2023-01'),
('TM2.3', 'TM2-A003', 'Blood stasis pattern', 'Pattern characterized by poor blood circulation or stagnation', 'TM2.0', 'category', 'http://id.who.int/icd/entity/1234567893', 'en', 'active', '2023-01'),
('TM2.4', 'TM2-A004', 'Phlegm-dampness pattern', 'Pattern characterized by pathological fluid retention', 'TM2.0', 'category', 'http://id.who.int/icd/entity/1234567894', 'en', 'active', '2023-01'),

-- Constitutional patterns
('TM2.10', 'TM2-B000', 'Constitutional patterns in traditional medicine', 'Health patterns based on individual constitution in traditional systems', NULL, 'category', 'http://id.who.int/icd/entity/1234567900', 'en', 'active', '2023-01'),
('TM2.11', 'TM2-B001', 'Hot constitution pattern', 'Constitutional tendency toward heat-related conditions', 'TM2.10', 'category', 'http://id.who.int/icd/entity/1234567901', 'en', 'active', '2023-01'),
('TM2.12', 'TM2-B002', 'Cold constitution pattern', 'Constitutional tendency toward cold-related conditions', 'TM2.10', 'category', 'http://id.who.int/icd/entity/1234567902', 'en', 'active', '2023-01'),
('TM2.13', 'TM2-B003', 'Dry constitution pattern', 'Constitutional tendency toward dryness-related conditions', 'TM2.10', 'category', 'http://id.who.int/icd/entity/1234567903', 'en', 'active', '2023-01'),
('TM2.14', 'TM2-B004', 'Damp constitution pattern', 'Constitutional tendency toward dampness-related conditions', 'TM2.10', 'category', 'http://id.who.int/icd/entity/1234567904', 'en', 'active', '2023-01'),

-- Digestive patterns
('TM2.20', 'TM2-C000', 'Digestive patterns in traditional medicine', 'Digestive health patterns according to traditional medicine principles', NULL, 'category', 'http://id.who.int/icd/entity/1234567910', 'en', 'active', '2023-01'),
('TM2.21', 'TM2-C001', 'Digestive fire weakness pattern', 'Pattern of weak digestive capacity in traditional systems', 'TM2.20', 'category', 'http://id.who.int/icd/entity/1234567911', 'en', 'active', '2023-01'),
('TM2.22', 'TM2-C002', 'Toxic accumulation pattern', 'Pattern of metabolic toxin accumulation', 'TM2.20', 'category', 'http://id.who.int/icd/entity/1234567912', 'en', 'active', '2023-01'),
('TM2.23', 'TM2-C003', 'Spleen-stomach disharmony pattern', 'Pattern of digestive organ functional imbalance', 'TM2.20', 'category', 'http://id.who.int/icd/entity/1234567913', 'en', 'active', '2023-01'),
('TM2.24', 'TM2-C004', 'Liver qi stagnation affecting digestion', 'Pattern where emotional stress affects digestive function', 'TM2.20', 'category', 'http://id.who.int/icd/entity/1234567914', 'en', 'active', '2023-01'),

-- Mental-emotional patterns
('TM2.30', 'TM2-D000', 'Mental-emotional patterns in traditional medicine', 'Mental and emotional health patterns in traditional medicine', NULL, 'category', 'http://id.who.int/icd/entity/1234567920', 'en', 'active', '2023-01'),
('TM2.31', 'TM2-D001', 'Spirit-mind disquietude pattern', 'Pattern of mental restlessness and emotional instability', 'TM2.30', 'category', 'http://id.who.int/icd/entity/1234567921', 'en', 'active', '2023-01'),
('TM2.32', 'TM2-D002', 'Constitutional mental weakness pattern', 'Pattern of inherent mental-emotional fragility', 'TM2.30', 'category', 'http://id.who.int/icd/entity/1234567922', 'en', 'active', '2023-01'),
('TM2.33', 'TM2-D003', 'Meditation-related disturbances', 'Mental disturbances arising from contemplative practices', 'TM2.30', 'category', 'http://id.who.int/icd/entity/1234567923', 'en', 'active', '2023-01'),
('TM2.34', 'TM2-D004', 'Energy awakening syndromes', 'Physical and mental symptoms from spiritual energy practices', 'TM2.30', 'category', 'http://id.who.int/icd/entity/1234567924', 'en', 'active', '2023-01');

-- ICD-11 Synonyms
INSERT INTO icd11_synonyms (icd11_code_id, synonym, language, type) VALUES 
((SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.1'), 'Energy blockage', 'en', 'synonym'),
((SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.1'), 'Vital force obstruction', 'en', 'synonym'),
((SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.2'), 'Energy deficiency', 'en', 'synonym'),
((SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.2'), 'Vital force weakness', 'en', 'synonym'),
((SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.21'), 'Agni mandya', 'en', 'synonym'),
((SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.21'), 'Digestive fire insufficiency', 'en', 'synonym'),
((SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.22'), 'Ama accumulation', 'en', 'synonym'),
((SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.22'), 'Metabolic toxin buildup', 'en', 'synonym');

-- Code Mappings between NAMASTE and ICD-11 TM2
INSERT INTO code_mappings (namaste_code_id, icd11_code_id, mapping_type, confidence_score, mapping_method, validation_status, comments, created_by) VALUES 
-- Ayurvedic mappings
((SELECT id FROM namaste_codes WHERE code = 'NAM-004'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.21'), 'equivalent', 0.95, 'expert_validated', 'validated', 'Direct correspondence - both refer to weak digestive capacity', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),
((SELECT id FROM namaste_codes WHERE code = 'NAM-005'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.22'), 'equivalent', 0.90, 'expert_validated', 'validated', 'Both concepts describe metabolic toxin accumulation', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),
((SELECT id FROM namaste_codes WHERE code = 'NAM-001'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.1'), 'related', 0.75, 'ai_suggested', 'needs_review', 'Vata imbalance often involves energy stagnation', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),
((SELECT id FROM namaste_codes WHERE code = 'NAM-001'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.2'), 'related', 0.70, 'ai_suggested', 'needs_review', 'Vata disorders can also involve energy deficiency', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),

-- Unani mappings
((SELECT id FROM namaste_codes WHERE code = 'NAM-101'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.11'), 'equivalent', 0.88, 'expert_validated', 'validated', 'Both describe hot constitutional tendency', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),
((SELECT id FROM namaste_codes WHERE code = 'NAM-102'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.12'), 'equivalent', 0.88, 'expert_validated', 'validated', 'Both describe cold constitutional tendency', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),
((SELECT id FROM namaste_codes WHERE code = 'NAM-104'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.14'), 'related', 0.65, 'ai_suggested', 'pending', 'Phlegmatic temperament relates to damp constitution', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),

-- Yoga and energy medicine mappings
((SELECT id FROM namaste_codes WHERE code = 'NAM-402'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.1'), 'related', 0.72, 'manual', 'validated', 'Chakra imbalances often manifest as energy blockages', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),
((SELECT id FROM namaste_codes WHERE code = 'NAM-404'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.33'), 'equivalent', 0.92, 'expert_validated', 'validated', 'Direct mapping for meditation-related disorders', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),
((SELECT id FROM namaste_codes WHERE code = 'NAM-405'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.34'), 'equivalent', 0.94, 'expert_validated', 'validated', 'Both describe spiritual energy awakening symptoms', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),

-- Naturopathy mappings
((SELECT id FROM namaste_codes WHERE code = 'NAM-501'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.22'), 'related', 0.78, 'manual', 'validated', 'Toxic overload similar to metabolic toxin pattern', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000')),
((SELECT id FROM namaste_codes WHERE code = 'NAM-502'), (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.2'), 'related', 0.80, 'manual', 'validated', 'Vital force depletion corresponds to energy deficiency', (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000'));

-- Sample Patient Data
INSERT INTO patients (user_id, abha_id, abha_number, patient_reference, external_id) VALUES 
((SELECT id FROM users WHERE abha_id = '91-0000-0000-0000'), '91-0000-0000-0000', '91-000-000-000-000', 'Patient/admin-001', 'EXT-001');

-- Sample Visit
INSERT INTO patient_visits (patient_id, visit_date, visit_type, healthcare_provider, provider_id, encounter_reference, status) VALUES 
((SELECT id FROM patients WHERE abha_id = '91-0000-0000-0000'), CURRENT_DATE, 'consultation', 'AIIMS Ayurveda Department', 'AIIMS-AYU-001', 'Encounter/demo-001', 'active');

-- Sample Diagnosis
INSERT INTO diagnoses (patient_id, visit_id, namaste_code_id, icd11_code_id, primary_diagnosis, diagnosis_date, diagnosis_text, confidence_level, practitioner, practitioner_id, created_by) VALUES 
((SELECT id FROM patients WHERE abha_id = '91-0000-0000-0000'),
 (SELECT id FROM patient_visits ORDER BY created_at DESC LIMIT 1),
 (SELECT id FROM namaste_codes WHERE code = 'NAM-004'),
 (SELECT id FROM icd11_tm2_codes WHERE icd11_id = 'TM2.21'),
 TRUE,
 CURRENT_DATE,
 'Patient presents with chronic digestive weakness and poor appetite, consistent with Agnimandya pattern',
 'confirmed',
 'Dr. Ayurvedic Practitioner',
 'AYU-PRAC-001',
 (SELECT id FROM users WHERE abha_id = '91-0000-0000-0000'));

-- Sample Activity Logs
INSERT INTO activity_logs (user_id, activity_type, resource_type, action, ip_address, user_agent, request_method, request_url, response_status, response_time_ms) VALUES 
((SELECT id FROM users WHERE abha_id = '91-0000-0000-0000'), 'authentication', 'user', 'login', '127.0.0.1', 'Mozilla/5.0 (Test Browser)', 'POST', '/api/auth/abha/verify', 200, 245),
((SELECT id FROM users WHERE abha_id = '91-0000-0000-0000'), 'search', 'codes', 'search', '127.0.0.1', 'Mozilla/5.0 (Test Browser)', 'GET', '/api/codes/search?query=digestive', 200, 156),
((SELECT id FROM users WHERE abha_id = '91-0000-0000-0000'), 'diagnosis', 'patient', 'create', '127.0.0.1', 'Mozilla/5.0 (Test Browser)', 'POST', '/api/patients/diagnoses', 201, 324);

-- Sample System Metrics
INSERT INTO system_metrics (metric_name, metric_value, metric_unit, tags) VALUES 
('api_requests_total', 1250, 'count', '{"service": "api-gateway", "method": "GET", "status": "200"}'),
('response_time_avg', 234.5, 'milliseconds', '{"service": "api-gateway", "endpoint": "/api/codes/search"}'),
('active_users', 42, 'count', '{"timeframe": "last_24h"}'),
('database_connections', 8, 'count', '{"pool": "main", "status": "active"}'),
('cache_hit_rate', 0.85, 'ratio', '{"service": "redis", "type": "code_lookup"}');

COMMIT;
