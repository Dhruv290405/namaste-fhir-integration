-- NAMASTE-FHIR Integration Database Schema
-- PostgreSQL 15+ compatible

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- =============================================================================
-- USERS AND AUTHENTICATION
-- =============================================================================

-- Users table for ABHA authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    abha_id VARCHAR(20) UNIQUE NOT NULL,
    abha_address VARCHAR(100),
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255),
    mobile VARCHAR(15),
    gender CHAR(1) CHECK (gender IN ('M', 'F', 'O')),
    date_of_birth DATE,
    profile_photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    mobile_verified BOOLEAN DEFAULT FALSE
);

-- User sessions table
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255) UNIQUE,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- =============================================================================
-- TERMINOLOGY SYSTEMS
-- =============================================================================

-- NAMASTE AYUSH Codes
CREATE TABLE namaste_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    display VARCHAR(500) NOT NULL,
    definition TEXT,
    system_name VARCHAR(100) DEFAULT 'NAMASTE',
    category VARCHAR(100),
    subcategory VARCHAR(100),
    language VARCHAR(5) DEFAULT 'en',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'deprecated')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    version VARCHAR(20) DEFAULT '1.0'
);

-- NAMASTE multilingual translations
CREATE TABLE namaste_translations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    namaste_code_id UUID NOT NULL REFERENCES namaste_codes(id) ON DELETE CASCADE,
    language VARCHAR(5) NOT NULL,
    display VARCHAR(500) NOT NULL,
    definition TEXT,
    script VARCHAR(20), -- Devanagari, Arabic, Tamil, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(namaste_code_id, language)
);

-- WHO ICD-11 TM2 Codes
CREATE TABLE icd11_tm2_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    icd11_id VARCHAR(50) UNIQUE NOT NULL,
    code VARCHAR(50),
    display VARCHAR(500) NOT NULL,
    definition TEXT,
    parent_id VARCHAR(50),
    classification_kind VARCHAR(50),
    foundation_uri TEXT,
    browser_url TEXT,
    language VARCHAR(5) DEFAULT 'en',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'deprecated')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    version VARCHAR(20) DEFAULT '2023-01'
);

-- ICD-11 synonyms and translations
CREATE TABLE icd11_synonyms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    icd11_code_id UUID NOT NULL REFERENCES icd11_tm2_codes(id) ON DELETE CASCADE,
    synonym VARCHAR(500) NOT NULL,
    language VARCHAR(5) NOT NULL DEFAULT 'en',
    type VARCHAR(50) DEFAULT 'synonym', -- synonym, abbreviation, preferred
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- CODE MAPPINGS
-- =============================================================================

-- NAMASTE to ICD-11 TM2 mappings
CREATE TABLE code_mappings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    namaste_code_id UUID NOT NULL REFERENCES namaste_codes(id),
    icd11_code_id UUID NOT NULL REFERENCES icd11_tm2_codes(id),
    mapping_type VARCHAR(50) NOT NULL DEFAULT 'equivalent' CHECK (
        mapping_type IN ('equivalent', 'wider', 'narrower', 'related', 'inexact')
    ),
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0.0 AND confidence_score <= 1.0),
    mapping_method VARCHAR(50) DEFAULT 'manual' CHECK (
        mapping_method IN ('manual', 'automatic', 'ai_suggested', 'expert_validated')
    ),
    validation_status VARCHAR(20) DEFAULT 'pending' CHECK (
        validation_status IN ('pending', 'validated', 'rejected', 'needs_review')
    ),
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    validated_by UUID REFERENCES users(id),
    validated_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(namaste_code_id, icd11_code_id)
);

-- Mapping validation history
CREATE TABLE mapping_validation_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mapping_id UUID NOT NULL REFERENCES code_mappings(id) ON DELETE CASCADE,
    previous_status VARCHAR(20),
    new_status VARCHAR(20),
    validator_id UUID REFERENCES users(id),
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- FHIR RESOURCES
-- =============================================================================

-- FHIR CodeSystem resources
CREATE TABLE fhir_code_systems (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    url TEXT UNIQUE NOT NULL,
    identifier VARCHAR(100),
    version VARCHAR(50),
    name VARCHAR(100) NOT NULL,
    title VARCHAR(200),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'retired', 'unknown')),
    experimental BOOLEAN DEFAULT FALSE,
    publisher VARCHAR(200),
    description TEXT,
    copyright TEXT,
    content TEXT, -- JSON content of the CodeSystem
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- FHIR ConceptMap resources
CREATE TABLE fhir_concept_maps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    url TEXT UNIQUE NOT NULL,
    identifier VARCHAR(100),
    version VARCHAR(50),
    name VARCHAR(100) NOT NULL,
    title VARCHAR(200),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'retired', 'unknown')),
    experimental BOOLEAN DEFAULT FALSE,
    source_uri TEXT,
    target_uri TEXT,
    content TEXT, -- JSON content of the ConceptMap
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- PATIENTS AND CLINICAL DATA
-- =============================================================================

-- Patients (linked to ABHA)
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    abha_id VARCHAR(20) NOT NULL,
    abha_number VARCHAR(17),
    patient_reference VARCHAR(100),
    external_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(abha_id)
);

-- Patient visits/encounters
CREATE TABLE patient_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    visit_date DATE NOT NULL,
    visit_type VARCHAR(50),
    healthcare_provider VARCHAR(200),
    provider_id VARCHAR(100),
    encounter_reference VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Diagnoses with dual coding
CREATE TABLE diagnoses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    visit_id UUID REFERENCES patient_visits(id),
    namaste_code_id UUID REFERENCES namaste_codes(id),
    icd11_code_id UUID REFERENCES icd11_tm2_codes(id),
    primary_diagnosis BOOLEAN DEFAULT FALSE,
    diagnosis_date DATE NOT NULL,
    diagnosis_text TEXT,
    confidence_level VARCHAR(20) DEFAULT 'confirmed',
    practitioner VARCHAR(200),
    practitioner_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);

-- =============================================================================
-- ACTIVITY LOGGING AND AUDIT
-- =============================================================================

-- Activity logs
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    session_id UUID,
    activity_type VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50),
    resource_id UUID,
    action VARCHAR(50) NOT NULL,
    ip_address INET,
    user_agent TEXT,
    request_method VARCHAR(10),
    request_url TEXT,
    request_body TEXT,
    response_status INTEGER,
    response_time_ms INTEGER,
    error_message TEXT,
    correlation_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- System metrics
CREATE TABLE system_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,4),
    metric_unit VARCHAR(20),
    tags JSONB,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- SEARCH AND INDEXING
-- =============================================================================

-- Full-text search indices
CREATE INDEX idx_namaste_codes_search ON namaste_codes 
    USING gin(to_tsvector('english', display || ' ' || COALESCE(definition, '')));

CREATE INDEX idx_namaste_translations_search ON namaste_translations 
    USING gin(to_tsvector('english', display || ' ' || COALESCE(definition, '')));

CREATE INDEX idx_icd11_codes_search ON icd11_tm2_codes 
    USING gin(to_tsvector('english', display || ' ' || COALESCE(definition, '')));

CREATE INDEX idx_icd11_synonyms_search ON icd11_synonyms 
    USING gin(to_tsvector('english', synonym));

-- Similarity indices for fuzzy matching
CREATE INDEX idx_namaste_codes_trigram ON namaste_codes 
    USING gin(display gin_trgm_ops);

CREATE INDEX idx_icd11_codes_trigram ON icd11_tm2_codes 
    USING gin(display gin_trgm_ops);

-- =============================================================================
-- REGULAR INDICES
-- =============================================================================

-- Users and authentication
CREATE INDEX idx_users_abha_id ON users(abha_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_mobile ON users(mobile);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_expires ON user_sessions(expires_at);

-- Terminology codes
CREATE INDEX idx_namaste_codes_code ON namaste_codes(code);
CREATE INDEX idx_namaste_codes_category ON namaste_codes(category);
CREATE INDEX idx_namaste_codes_status ON namaste_codes(status);
CREATE INDEX idx_namaste_translations_lang ON namaste_translations(language);

CREATE INDEX idx_icd11_codes_icd11_id ON icd11_tm2_codes(icd11_id);
CREATE INDEX idx_icd11_codes_parent ON icd11_tm2_codes(parent_id);
CREATE INDEX idx_icd11_codes_status ON icd11_tm2_codes(status);

-- Code mappings
CREATE INDEX idx_mappings_namaste_code ON code_mappings(namaste_code_id);
CREATE INDEX idx_mappings_icd11_code ON code_mappings(icd11_code_id);
CREATE INDEX idx_mappings_type ON code_mappings(mapping_type);
CREATE INDEX idx_mappings_status ON code_mappings(validation_status);
CREATE INDEX idx_mappings_confidence ON code_mappings(confidence_score);

-- Patients and clinical data
CREATE INDEX idx_patients_abha_id ON patients(abha_id);
CREATE INDEX idx_patients_user_id ON patients(user_id);
CREATE INDEX idx_visits_patient_id ON patient_visits(patient_id);
CREATE INDEX idx_visits_date ON patient_visits(visit_date);
CREATE INDEX idx_diagnoses_patient_id ON diagnoses(patient_id);
CREATE INDEX idx_diagnoses_date ON diagnoses(diagnosis_date);

-- Activity logs
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_type ON activity_logs(activity_type);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at);
CREATE INDEX idx_activity_logs_correlation ON activity_logs(correlation_id);

-- Metrics
CREATE INDEX idx_metrics_name ON system_metrics(metric_name);
CREATE INDEX idx_metrics_recorded ON system_metrics(recorded_at);

-- =============================================================================
-- TRIGGERS AND FUNCTIONS
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_namaste_codes_updated_at BEFORE UPDATE ON namaste_codes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_icd11_codes_updated_at BEFORE UPDATE ON icd11_tm2_codes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_code_mappings_updated_at BEFORE UPDATE ON code_mappings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patient_visits_updated_at BEFORE UPDATE ON patient_visits
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_diagnoses_updated_at BEFORE UPDATE ON diagnoses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function for fuzzy text search
CREATE OR REPLACE FUNCTION fuzzy_search_codes(
    search_term TEXT,
    similarity_threshold REAL DEFAULT 0.3,
    max_results INTEGER DEFAULT 20
) RETURNS TABLE (
    table_name TEXT,
    id UUID,
    code TEXT,
    display TEXT,
    similarity_score REAL
) AS $$
BEGIN
    RETURN QUERY
    (
        SELECT 
            'namaste_codes'::TEXT as table_name,
            nc.id,
            nc.code,
            nc.display,
            similarity(nc.display, search_term) as similarity_score
        FROM namaste_codes nc
        WHERE similarity(nc.display, search_term) > similarity_threshold
        AND nc.status = 'active'
        
        UNION ALL
        
        SELECT 
            'icd11_tm2_codes'::TEXT as table_name,
            icd.id,
            icd.code,
            icd.display,
            similarity(icd.display, search_term) as similarity_score
        FROM icd11_tm2_codes icd
        WHERE similarity(icd.display, search_term) > similarity_threshold
        AND icd.status = 'active'
    )
    ORDER BY similarity_score DESC
    LIMIT max_results;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- VIEWS FOR COMMON QUERIES
-- =============================================================================

-- Complete mapping view
CREATE VIEW v_code_mappings AS
SELECT 
    cm.id as mapping_id,
    cm.mapping_type,
    cm.confidence_score,
    cm.validation_status,
    nc.code as namaste_code,
    nc.display as namaste_display,
    nc.category as namaste_category,
    icd.icd11_id as icd11_id,
    icd.code as icd11_code,
    icd.display as icd11_display,
    cm.created_at as mapped_at,
    u1.name as created_by_name,
    u2.name as validated_by_name
FROM code_mappings cm
JOIN namaste_codes nc ON cm.namaste_code_id = nc.id
JOIN icd11_tm2_codes icd ON cm.icd11_code_id = icd.id
LEFT JOIN users u1 ON cm.created_by = u1.id
LEFT JOIN users u2 ON cm.validated_by = u2.id;

-- Patient diagnosis summary view
CREATE VIEW v_patient_diagnoses AS
SELECT 
    p.id as patient_id,
    p.abha_id,
    u.name as patient_name,
    d.diagnosis_date,
    nc.code as namaste_code,
    nc.display as namaste_diagnosis,
    icd.icd11_id as icd11_id,
    icd.display as icd11_diagnosis,
    d.primary_diagnosis,
    d.confidence_level,
    pv.healthcare_provider,
    d.created_at
FROM diagnoses d
JOIN patients p ON d.patient_id = p.id
JOIN users u ON p.user_id = u.id
LEFT JOIN namaste_codes nc ON d.namaste_code_id = nc.id
LEFT JOIN icd11_tm2_codes icd ON d.icd11_code_id = icd.id
LEFT JOIN patient_visits pv ON d.visit_id = pv.id;

-- =============================================================================
-- INITIAL DATA
-- =============================================================================

-- Insert default FHIR CodeSystems
INSERT INTO fhir_code_systems (url, name, title, status, publisher, description) VALUES 
(
    'http://namaste.gov.in/fhir/CodeSystem/namaste-ayush',
    'NAMASTE-AYUSH',
    'NAMASTE AYUSH Traditional Medicine Codes',
    'active',
    'Ministry of Health & Family Welfare, India',
    'Traditional Indian medicine classification system for AYUSH practices'
),
(
    'http://id.who.int/icd/release/11/mms/tm2',
    'ICD-11-TM2',
    'WHO ICD-11 Traditional Medicine Module 2',
    'active',
    'World Health Organization',
    'International classification of diseases for traditional medicine'
);

-- Insert default ConceptMap
INSERT INTO fhir_concept_maps (
    url, 
    name, 
    title, 
    status, 
    source_uri, 
    target_uri,
    content
) VALUES (
    'http://namaste-fhir.org/ConceptMap/namaste-to-icd11-tm2',
    'NAMASTE-to-ICD11-TM2',
    'NAMASTE AYUSH to WHO ICD-11 TM2 Concept Map',
    'active',
    'http://namaste.gov.in/fhir/CodeSystem/namaste-ayush',
    'http://id.who.int/icd/release/11/mms/tm2',
    '{
        "resourceType": "ConceptMap",
        "id": "namaste-to-icd11-tm2",
        "url": "http://namaste-fhir.org/ConceptMap/namaste-to-icd11-tm2",
        "version": "1.0.0",
        "name": "NAMASTEToICD11TM2",
        "title": "NAMASTE AYUSH to WHO ICD-11 TM2 Concept Map",
        "status": "active",
        "experimental": false,
        "publisher": "NAMASTE-FHIR Integration Platform",
        "description": "Mapping between NAMASTE AYUSH codes and WHO ICD-11 Traditional Medicine Module 2"
    }'
);

-- Create admin user (for testing)
INSERT INTO users (abha_id, name, email, mobile, gender, is_active, email_verified, mobile_verified) 
VALUES ('91-0000-0000-0000', 'System Admin', 'admin@namaste-fhir.org', '+91-9876543210', 'O', TRUE, TRUE, TRUE);

COMMIT;
