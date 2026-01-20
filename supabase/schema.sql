-- Create Internees table
CREATE TABLE IF NOT EXISTS internees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    initial_role TEXT NOT NULL,
    department TEXT NOT NULL,
    start_date DATE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Active', 'Observing', 'Transitioning')),
    manager_notes TEXT,
    email TEXT UNIQUE NOT NULL,
    location TEXT NOT NULL CHECK (location IN ('Remote', 'HQ', 'Hybrid')),
    strategic_fit JSONB, -- Stores AI assessment of fit across domains
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Evaluations table
CREATE TABLE IF NOT EXISTS evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    internee_id UUID REFERENCES internees(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    execution_quality INTEGER CHECK (execution_quality >= 1 AND execution_quality <= 5),
    problem_solving INTEGER CHECK (problem_solving >= 1 AND problem_solving <= 5),
    communication INTEGER CHECK (communication >= 1 AND communication <= 5),
    ownership INTEGER CHECK (ownership >= 1 AND ownership <= 5),
    speed_vs_accuracy INTEGER CHECK (speed_vs_accuracy >= 1 AND speed_vs_accuracy <= 5),
    initiative INTEGER CHECK (initiative >= 1 AND initiative <= 5),
    task_type TEXT NOT NULL,
    expected_outcome TEXT,
    actual_work_done TEXT,
    manager_notes TEXT,
    overall_rating INTEGER CHECK (overall_rating >= 1 AND overall_rating <= 5),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create AI Insights table
CREATE TABLE IF NOT EXISTS ai_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    internee_id UUID REFERENCES internees(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('Pattern', 'Risk', 'Suggestion', 'Intelligence')),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create a function to update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_internees_updated_at BEFORE UPDATE ON internees FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_evaluations_updated_at BEFORE UPDATE ON evaluations FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Enable RLS (Optional, can be disabled if not needed for local dev)
ALTER TABLE internees ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;

-- Allow public access for now (Development)
CREATE POLICY "Public full access internees" ON internees FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access evaluations" ON evaluations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access ai_insights" ON ai_insights FOR ALL USING (true) WITH CHECK (true);

-- System Analytics Cache
CREATE TABLE IF NOT EXISTS system_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name TEXT NOT NULL UNIQUE,
    metric_value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Executive Reports
CREATE TABLE IF NOT EXISTS executive_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    key_findings JSONB,
    recommendations JSONB,
    report_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE system_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE executive_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public full access system_analytics" ON system_analytics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access executive_reports" ON executive_reports FOR ALL USING (true) WITH CHECK (true);

-- Daily AI Assessments Table
CREATE TABLE IF NOT EXISTS daily_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    internee_id UUID REFERENCES internees(id) ON DELETE CASCADE,
    evaluation_id UUID REFERENCES evaluations(id) ON DELETE CASCADE,
    assessment_date DATE NOT NULL,
    overall_rating INTEGER NOT NULL CHECK (overall_rating >= 1 AND overall_rating <= 5),
    reasoning TEXT NOT NULL,
    areas_of_improvement JSONB NOT NULL,
    current_status TEXT NOT NULL CHECK (current_status IN ('Healthy', 'Normal', 'Unhealthy', 'Critical')),
    kpi_analysis JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(internee_id, assessment_date)
);

CREATE TRIGGER update_daily_assessments_updated_at BEFORE UPDATE ON daily_assessments
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

ALTER TABLE daily_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public full access daily_assessments" ON daily_assessments FOR ALL USING (true) WITH CHECK (true);
