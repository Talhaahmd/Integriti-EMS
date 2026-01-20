-- Create candidate_reports table for individual executive analysis
CREATE TABLE IF NOT EXISTS candidate_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    internee_id UUID REFERENCES internees(id) ON DELETE CASCADE,
    report_date DATE NOT NULL,
    cpi_scores JSONB NOT NULL, -- { execution, problemSolving, ownership, speedVsAccuracy, communication, initiative }
    reliability_score INTEGER NOT NULL,
    growth_velocity INTEGER NOT NULL,
    strengths TEXT[],
    weaknesses TEXT[],
    readiness_grade TEXT NOT NULL, -- 'A', 'B', 'C', 'D'
    readiness_verdict TEXT NOT NULL,
    recommendation TEXT NOT NULL, -- 'Continue', 'Extend', 'Convert', 'Terminate'
    manager_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(internee_id, report_date)
);

-- RLS Policies
ALTER TABLE candidate_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON candidate_reports
    FOR SELECT USING (true);

CREATE POLICY "Enable insert for all users" ON candidate_reports
    FOR INSERT WITH CHECK (true);
