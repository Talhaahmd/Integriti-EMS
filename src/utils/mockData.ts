import type { Internee, Evaluation, AIInsight } from '../types';

export const mockInternees: Internee[] = [
    {
        id: '1',
        name: 'Sarah Chen',
        initialRole: 'Frontend Developer',
        department: 'Engineering',
        startDate: '2025-11-01',
        status: 'Active',
        managerNotes: 'Strong React skills, shows great interest in system architecture.',
        email: 'sarah.chen@integriti.com',
        location: 'HQ'
    },
    {
        id: '2',
        name: 'Marcus Thorne',
        initialRole: 'UX Researcher',
        department: 'Product',
        startDate: '2025-11-15',
        status: 'Active',
        managerNotes: 'Analytical mind, very thorough with user interviews.',
        email: 'marcus.thorne@integriti.com',
        location: 'Remote'
    },
    {
        id: '3',
        name: 'Elena Rodriguez',
        initialRole: 'QA Engineer',
        department: 'Engineering',
        startDate: '2025-12-01',
        status: 'Observing',
        managerNotes: 'Highly attentive to detail, found 3 critical bugs in first week.',
        email: 'elena.rodriguez@integriti.com',
        location: 'HQ'
    },
    {
        id: '4',
        name: 'Julian Vane',
        initialRole: 'Project Coordinator',
        department: 'Operations',
        startDate: '2025-12-10',
        status: 'Transitioning',
        managerNotes: 'Excellent communication, potentially moving to a leadership role.',
        email: 'julian.vane@integriti.com',
        location: 'Hybrid'
    }
];

export const mockEvaluations: Evaluation[] = [
    {
        id: 'e1',
        interneeId: '1',
        date: '2026-01-15',
        executionQuality: 5,
        problemSolving: 4,
        communication: 5,
        ownership: 5,
        speedVsAccuracy: 4,
        initiative: 5,
        taskType: 'Dev',
        expectedOutcome: 'Complete the landing page component',
        actualWorkDone: 'Completed landing page and added mobile responsiveness.',
        managerNotes: 'Sarah exceeded expectations today. Her code was clean and well-documented.',
        overallRating: 5,
    },
    {
        id: 'e2',
        interneeId: '1',
        date: '2026-01-16',
        executionQuality: 4,
        problemSolving: 5,
        communication: 4,
        ownership: 4,
        speedVsAccuracy: 5,
        initiative: 4,
        taskType: 'Dev',
        expectedOutcome: 'Debug the search filter',
        actualWorkDone: 'Fixed the search filter and optimized the filtering logic.',
        managerNotes: 'Good logical approach to the bug.',
        overallRating: 4,
    }
];

export const mockAIInsights: AIInsight[] = [
    {
        id: 'ai1',
        interneeId: '1',
        type: 'Pattern',
        title: 'Leadership Streak Detected',
        content: 'Sarah has consistently taken ownership of peer code reviews this week. Suggesting potential for Team Lead path.',
        timestamp: '2026-01-18T10:00:00Z'
    },
    {
        id: 'ai2',
        interneeId: '2',
        type: 'Risk',
        title: 'Task Ambiguity Sensitivity',
        content: 'Marcus shows lower execution scores when task descriptions are under 100 words. May need more detailed briefs.',
        timestamp: '2026-01-17T14:30:00Z'
    },
    {
        id: 'ai3',
        type: 'Intelligence',
        title: 'Department Fit Optimization',
        content: 'Analysis shows 3 Engineering interns have strong Ops coordination skills. Possible internal rotation opportunity.',
        timestamp: '2026-01-19T09:00:00Z'
    }
];
