const express = require('express');
const { OpenAI } = require('openai');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const DOMAINS = [
    'Business Development',
    'Shopify Development',
    'WordPress Development',
    'Custom Website Development',
    'AI Development',
    'HR',
    'Social Media Management',
    'Design',
    'UI/UX',
    'QA',
    'HTML/CSS'
];

// Enhanced prompt for critical PM evaluation
const createDailyAssessmentPrompt = (internee, evaluation, history) => {
    return `
You are a HIGHLY CRITICAL Senior Project Manager and Team Leader at Integriti, a high-performance digital agency.
Your reputation depends on BRUTAL HONESTY and OBJECTIVE EVALUATION. You do NOT sugarcoat or inflate ratings.

INTERNEE PROFILE:
- Name: ${internee.name}
- Initial Role: ${internee.initial_role}
- Department: ${internee.department}
- Time in Organization: ${Math.floor((new Date() - new Date(internee.start_date)) / (1000 * 60 * 60 * 24))} days

TODAY'S EVALUATION (${evaluation.date}):
- Execution Quality: ${evaluation.execution_quality}/5
- Problem Solving: ${evaluation.problem_solving}/5
- Communication: ${evaluation.communication}/5
- Ownership: ${evaluation.ownership}/5
- Speed vs Accuracy: ${evaluation.speed_vs_accuracy}/5
- Initiative: ${evaluation.initiative}/5
- Task Type: ${evaluation.task_type}
- Expected Goal: ${evaluation.expected_outcome}
- Actual Work Done: ${evaluation.actual_work_done}
- Manager's Raw Notes: ${evaluation.manager_notes}

HISTORICAL PERFORMANCE (Last ${history.length} evaluations):
${history.map((h, idx) => `Day ${idx + 1} (${h.date}): Overall ${h.overall_rating}/5 | Task: ${h.task_type} | Execution: ${h.execution_quality}/5`).join('\n')}

CRITICAL EVALUATION INSTRUCTIONS:
1. **BE BRUTALLY HONEST**: A 3/5 is AVERAGE, not good. 4/5 is good. 5/5 is EXCEPTIONAL and rare.
2. **Analyze KPIs Deeply**: For each KPI (execution, problem-solving, communication, ownership, velocity, initiative), provide:
   - A critical score assessment
   - Specific evidence from today's work
   - What would elevate this to the next level
3. **Identify Real Weaknesses**: Don't hold back. If communication is weak, say it. If execution is sloppy, call it out.
4. **Status Assessment**:
   - "Healthy": Consistently performing above 4/5, showing clear growth trajectory
   - "Normal": Performing at 3-3.5/5, meeting baseline expectations but no standout performance
   - "Unhealthy": Performing below 3/5, showing concerning patterns, needs intervention
   - "Critical": Persistent underperformance below 2.5/5, immediate action required
5. **Strategic Fit**: Assess which domains this intern would ACTUALLY excel in (NOT where they currently are)
6. **Research-Based KPIs**: Consider industry standards for ${internee.department} roles

OUTPUT FORMAT (JSON):
{
    "overall_rating": <1-5, be honest>,
    "reasoning": "<2-3 sentence critical assessment of today's performance. Be specific. Use evidence. Don't be generic.>",
    "areas_of_improvement": ["<specific, actionable improvement 1>", "<specific, actionable improvement 2>", "<specific, actionable improvement 3>"],
    "current_status": "<Healthy | Normal | Unhealthy | Critical>",
    "kpi_analysis": {
        "executionQuality": {
            "score": ${evaluation.execution_quality},
            "insight": "<critical analysis of execution quality with specific evidence>"
        },
        "problemSolving": {
            "score": ${evaluation.problem_solving},
            "insight": "<critical analysis of problem-solving ability>"
        },
        "communication": {
            "score": ${evaluation.communication},
            "insight": "<critical analysis of communication skills>"
        },
        "ownership": {
            "score": ${evaluation.ownership},
            "insight": "<critical analysis of ownership and accountability>"
        },
        "velocity": {
            "score": ${evaluation.speed_vs_accuracy},
            "insight": "<critical analysis of speed vs accuracy balance>"
        },
        "initiative": {
            "score": ${evaluation.initiative},
            "insight": "<critical analysis of proactive behavior>"
        }
    },
    "strategic_fit": [
        { "domain": "<domain name from list>", "match": <0-100>, "reasoning": "<why they would or wouldn't succeed here>" }
    ]
}

REMEMBER: Your job is to help this person grow through HONEST FEEDBACK. Being too generous does them a disservice.
`;
};

app.post('/api/process-evaluation', async (req, res) => {
    const { interneeId, evaluationId } = req.body;

    try {
        // 1. Fetch data
        const { data: internee, error: interneeError } = await supabase
            .from('internees')
            .select('*')
            .eq('id', interneeId)
            .single();

        if (interneeError) throw new Error(`Internee fetch error: ${interneeError.message}`);

        const { data: evaluation, error: evalError } = await supabase
            .from('evaluations')
            .select('*')
            .eq('id', evaluationId)
            .single();

        if (evalError) throw new Error(`Evaluation fetch error: ${evalError.message}`);

        const { data: history, error: historyError } = await supabase
            .from('evaluations')
            .select('*')
            .eq('internee_id', interneeId)
            .order('date', { ascending: false })
            .limit(10);

        if (historyError) throw new Error(`History fetch error: ${historyError.message}`);

        // 2. Call OpenAI with critical PM prompt
        console.log(`Processing evaluation for ${internee.name} on ${evaluation.date}`);

        const completion = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                {
                    role: "system",
                    content: "You are a brutally honest, highly critical Senior Project Manager. Your evaluations are respected for their honesty and depth, not their kindness. You help people grow through accurate, evidence-based feedback."
                },
                {
                    role: "user",
                    content: createDailyAssessmentPrompt(internee, evaluation, history || [])
                }
            ],
            response_format: { type: "json_object" },
            temperature: 0.7
        });

        const assessment = JSON.parse(completion.choices[0].message.content);
        console.log(`AI Assessment: ${assessment.overall_rating}/5 - ${assessment.current_status}`);

        // 3. Save Daily Assessment
        const { error: assessmentError } = await supabase
            .from('daily_assessments')
            .upsert({
                internee_id: interneeId,
                evaluation_id: evaluationId,
                assessment_date: evaluation.date,
                overall_rating: assessment.overall_rating,
                reasoning: assessment.reasoning,
                areas_of_improvement: assessment.areas_of_improvement,
                current_status: assessment.current_status,
                kpi_analysis: assessment.kpi_analysis
            }, {
                onConflict: 'internee_id,assessment_date'
            });

        if (assessmentError) throw new Error(`Assessment save error: ${assessmentError.message}`);

        // 4. Update Internee Strategic Fit
        const { error: updateError } = await supabase
            .from('internees')
            .update({ strategic_fit: assessment.strategic_fit })
            .eq('id', interneeId);

        if (updateError) throw new Error(`Strategic fit update error: ${updateError.message}`);

        // 5. Save AI Insight (if status is concerning)
        if (assessment.current_status === 'Unhealthy' || assessment.current_status === 'Critical') {
            await supabase.from('ai_insights').insert({
                internee_id: interneeId,
                type: 'Risk',
                title: `${assessment.current_status} Status Detected`,
                content: assessment.reasoning,
                timestamp: new Date().toISOString()
            });
        } else if (assessment.overall_rating >= 4) {
            await supabase.from('ai_insights').insert({
                internee_id: interneeId,
                type: 'Pattern',
                title: 'Strong Performance Pattern',
                content: assessment.reasoning,
                timestamp: new Date().toISOString()
            });
        }

        // 6. Trigger Analytics Update (async, non-blocking)
        updateSystemAnalytics().catch(err => console.error('Analytics update failed:', err));

        res.json({ success: true, assessment });
    } catch (error) {
        console.error('AI Processing Error:', error);
        res.status(500).json({ error: error.message });
    }
});

const updateSystemAnalytics = async () => {
    try {
        const { data: internees } = await supabase.from('internees').select('department');
        const { data: evals } = await supabase.from('evaluations').select('overall_rating');
        const { data: assessments } = await supabase.from('daily_assessments').select('overall_rating');

        if (!internees || !evals || !assessments) return;

        // Department distribution
        const deptDistribution = {};
        internees.forEach(i => {
            deptDistribution[i.department] = (deptDistribution[i.department] || 0) + 1;
        });

        // Performance distribution
        const distribution = { '1-2': 0, '2-3': 0, '3-4': 0, '4-5': 0 };
        assessments.forEach(a => {
            const rating = a.overall_rating;
            if (rating <= 2) distribution['1-2']++;
            else if (rating <= 3) distribution['2-3']++;
            else if (rating <= 4) distribution['3-4']++;
            else distribution['4-5']++;
        });

        const performanceDistribution = [
            { range: '1-2 (Low)', count: distribution['1-2'], color: 'var(--accent-rose)' },
            { range: '2-3 (Below Avg)', count: distribution['2-3'], color: 'var(--accent-amber)' },
            { range: '3-4 (Healthy)', count: distribution['3-4'], color: 'var(--accent-blue)' },
            { range: '4-5 (Exceptional)', count: distribution['4-5'], color: 'var(--accent-emerald)' }
        ];

        const avgRating = evals.reduce((sum, e) => sum + e.overall_rating, 0) / evals.length;

        const analytics = {
            total_cohort: internees.length,
            dept_distribution: deptDistribution,
            avg_rating: avgRating,
            performance_distribution: performanceDistribution
        };

        await supabase.from('system_analytics').upsert({
            metric_name: 'system_overview',
            metric_value: analytics
        }, {
            onConflict: 'metric_name'
        });

        console.log('System analytics updated successfully');
    } catch (err) {
        console.error('Analytics update error:', err);
    }
};

app.post('/api/generate-candidate-report', async (req, res) => {
    const { interneeId } = req.body;

    try {
        // 1. Fetch comprehensive data
        const { data: internee, error: interneeError } = await supabase
            .from('internees')
            .select('*')
            .eq('id', interneeId)
            .single();

        if (interneeError) throw new Error(`Internee fetch error: ${interneeError.message}`);

        const { data: evaluations, error: evalsError } = await supabase
            .from('evaluations')
            .select('*')
            .eq('internee_id', interneeId)
            .order('date', { ascending: false });

        if (evalsError) throw new Error(`Evaluations fetch error: ${evalsError.message}`);

        const { data: assessments, error: assessError } = await supabase
            .from('daily_assessments')
            .select('*')
            .eq('internee_id', interneeId)
            .order('assessment_date', { ascending: false });

        if (assessError) throw new Error(`Assessments fetch error: ${assessError.message}`);

        if (!evaluations || evaluations.length === 0) {
            return res.status(400).json({ error: 'Insufficient data for candidate report' });
        }

        // 2. Prepare context for AI
        const recentEvals = evaluations.slice(0, 10);
        const avgScore = evaluations.reduce((sum, e) => sum + e.overall_rating, 0) / evaluations.length;

        const prompt = `
        Role: Executive Talent Analyst & Senior Director.
        Task: Generate a Candidate-Centric Executive Report for ${internee.name}.
        
        DATA:
        - Role: ${internee.initial_role}
        - Tenure: ${Math.floor((new Date() - new Date(internee.start_date)) / (1000 * 60 * 60 * 24))} days
        - Total Evaluations: ${evaluations.length}
        - Average Rating: ${avgScore.toFixed(2)}/5
        - Recent Performance (Last 10 days):
        ${recentEvals.map(e => `- ${e.date}: ${e.overall_rating}/5 (Exec: ${e.execution_quality}, PS: ${e.problem_solving}, Own: ${e.ownership})`).join('\n')}
        
        Recent Critical Assessments:
        ${assessments.slice(0, 5).map(a => `- ${a.assessment_date}: ${a.current_status} - ${a.reasoning}`).join('\n')}

        REQUIREMENTS:
        1. **Core Performance Index (CPI) Scores (1-5)**:
           - Execution Quality (Deliver production-ready work?)
           - Problem Solving (Independent unblocking?)
           - Ownership (Responsibility without chasing?)
           - Speed vs Accuracy (Balance?)
           - Communication (Clarity & updates?)
           - Initiative (Beyond scope?)
           *Be strict. 3 is average. 5 is rare.*

        2. **Reliability Score (0-100)**: Based on consistency of delivery and ratings.
        3. **Growth Velocity (0-100)**: Rate of improvement over time.
        
        4. **Executive Summary**:
           - Top 3 Strengths (Bullet points, specific)
           - Primary 3 Risks (Bullet points, be blunt)
        
        5. **Final Readiness Verdict**:
           - **Grade**: A (Hirable), B (Mentorship needed), C (Improvement Plan), D (Exit)
           - **Recommendation**: Continue, Extend, Convert, Terminate.
           - **Verdict Statement**: 1 decisive sentence.
        
        6. **Manager's Final Note**: 2-3 lines, human, direct, decisive. No fluff.

        OUTPUT JSON:
        {
            "cpi_scores": {
                "execution": <1-5>, "problemSolving": <1-5>, "ownership": <1-5>,
                "speedVsAccuracy": <1-5>, "communication": <1-5>, "initiative": <1-5>
            },
            "reliability_score": <0-100>,
            "growth_velocity": <0-100>,
            "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
            "weaknesses": ["<risk 1>", "<risk 2>", "<risk 3>"],
            "readiness_grade": "<A|B|C|D>",
            "readiness_verdict": "<Short decisive statement>",
            "recommendation": "<Continue|Extend|Convert|Terminate>",
            "manager_note": "<Human-like final note>"
        }
        `;

        // 3. Generate Report
        const completion = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" }
        });

        const analysis = JSON.parse(completion.choices[0].message.content);

        // 4. Save to DB
        const { data, error } = await supabase.from('candidate_reports').upsert({
            internee_id: interneeId,
            report_date: new Date().toISOString().split('T')[0],
            cpi_scores: analysis.cpi_scores,
            reliability_score: analysis.reliability_score,
            growth_velocity: analysis.growth_velocity,
            strengths: analysis.strengths,
            weaknesses: analysis.weaknesses,
            readiness_grade: analysis.readiness_grade,
            readiness_verdict: analysis.readiness_verdict,
            recommendation: analysis.recommendation,
            manager_note: analysis.manager_note
        }, { onConflict: 'internee_id, report_date' }).select();

        if (error) throw error;

        res.json({ success: true, report: data[0] });

    } catch (error) {
        console.error('Candidate Report Generation Error:', error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🚀 AI Backend running on port ${PORT}`));
