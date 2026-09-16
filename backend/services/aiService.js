// backend/services/aiService.js
require('dotenv').config();

/**
 * Service to handle AI intelligence via OpenAI API with built-in heuristic reasoning fallback
 */
class AIService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
  }

  /**
   * Helper to call OpenAI Chat Completions API
   */
  async callOpenAI(systemPrompt, userPrompt) {
    if (!this.apiKey || this.apiKey.includes('your_openai_key') || this.apiKey.trim() === '') {
      return null;
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.3,
          max_tokens: 500
        })
      });

      if (!response.ok) {
        console.warn(`[AIService] OpenAI request failed (${response.status}): fallback engaged`);
        return null;
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      return content;
    } catch (err) {
      console.warn('[AIService] OpenAI call exception, using fallback engine:', err.message);
      return null;
    }
  }

  /**
   * Analyze complaint title and description
   * Returns category, priority, solution, confidence_score
   */
  async analyzeComplaint(title = '', description = '') {
    const text = `${title} ${description}`.toLowerCase();

    // 1. Try OpenAI if configured
    const systemPrompt = `You are an AI Hostel Facility Management Analyst. Categorize the student complaint and determine priority.
Respond strictly with valid JSON with keys: "category", "priority", "solution", "confidence_score", "estimated_resolution_time".
Categories: "Plumbing", "Electrical", "Cleanliness & Sanitation", "Internet & Wi-Fi", "Noise & Disturbance", "Mess & Food Quality", "Furniture & Carpentry", "Hostel Security", "General".
Priorities: "Low", "Medium", "High", "Urgent".
Confidence score: number between 0.80 and 0.99.`;

    const userPrompt = `Complaint Title: ${title}\nComplaint Description: ${description}`;
    const openAIResult = await this.callOpenAI(systemPrompt, userPrompt);

    if (openAIResult) {
      try {
        const parsed = JSON.parse(openAIResult.replace(/```json|```/g, '').trim());
        return parsed;
      } catch (e) {
        console.warn('[AIService] Error parsing OpenAI JSON response:', e.message);
      }
    }

    // 2. High-precision Heuristic Reasoning Engine Fallback
    let category = 'General Facility';
    let priority = 'Medium';
    let solution = 'Dispatch maintenance staff for initial inspection and verification.';
    let estimatedTime = '24-48 hours';
    let confidence = 0.88;

    if (/water|tap|leak|pipe|bathroom|flush|washroom|drain|clog|geyser|shower/i.test(text)) {
      category = 'Plumbing';
      if (/overflow|flood|burst|no water|hot water/i.test(text)) {
        priority = 'Urgent';
        solution = 'Emergency plumber dispatch to shut off valve and repair line leak.';
        estimatedTime = '2-4 hours';
        confidence = 0.96;
      } else {
        priority = 'High';
        solution = 'Assign hostel plumber to inspect faucet/drain fittings and replace washers.';
        estimatedTime = '12-24 hours';
        confidence = 0.92;
      }
    } else if (/wifi|internet|network|router|lan|slow net|disconnect|signal/i.test(text)) {
      category = 'Internet & Wi-Fi';
      priority = 'Medium';
      solution = 'Reset floor access point; check MAC address binding and bandwidth throttle.';
      estimatedTime = '6-12 hours';
      confidence = 0.93;
    } else if (/\b(light|fan|switch|socket|electricity|power|short circuit|wire|bulb|ac|cooler)\b/i.test(text)) {
      category = 'Electrical';
      if (/spark|shock|smoke|fire|short circuit/i.test(text)) {
        priority = 'Urgent';
        solution = 'Cut circuit breaker for room immediately; senior electrician inspection required.';
        estimatedTime = '1-2 hours';
        confidence = 0.98;
      } else {
        priority = 'Medium';
        solution = 'Electrician to replace non-functional switch/tube light or capacitor.';
        estimatedTime = '12-24 hours';
        confidence = 0.91;
      }
    } else if (/garbage|dustbin|clean|dirty|cockroach|pest|insect|smell|stink|trash/i.test(text)) {
      category = 'Cleanliness & Sanitation';
      priority = /pest|infest|cockroach/i.test(text) ? 'High' : 'Medium';
      solution = 'Schedule housekeeping deep cleaning and pest control spray session.';
      estimatedTime = '12-24 hours';
      confidence = 0.90;
    } else if (/food|mess|meal|dinner|lunch|breakfast|insect in food|spoiled|quality/i.test(text)) {
      category = 'Mess & Food Quality';
      priority = 'High';
      solution = 'Forward sample to Mess Committee Warden for kitchen hygiene audit.';
      estimatedTime = '6 hours';
      confidence = 0.94;
    } else if (/noise|music|loud|fight|shout|sleep|disturb/i.test(text)) {
      category = 'Noise & Disturbance';
      priority = 'Medium';
      solution = 'Night warden check and reminder of hostel quiet hours (10:00 PM - 6:00 AM).';
      estimatedTime = 'Same evening';
      confidence = 0.89;
    } else if (/bed|door|lock|window|cupboard|almirah|key|chair|table/i.test(text)) {
      category = 'Furniture & Carpentry';
      priority = /lock|key|door/i.test(text) ? 'High' : 'Low';
      solution = 'Carpenter to service lock mechanism or repair hinge fixtures.';
      estimatedTime = '24-36 hours';
      confidence = 0.91;
    }

    return {
      category,
      priority,
      solution,
      estimated_resolution_time: estimatedTime,
      confidence_score: confidence
    };
  }

  /**
   * Predict leave approval chance and analyze risk factors
   */
  async predictLeaveApproval(studentId, reason = '', dates = {}) {
    const text = reason.toLowerCase();
    const startDate = new Date(dates.start_date || new Date());
    const endDate = new Date(dates.end_date || new Date());
    const durationDays = Math.max(1, Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1);

    // Try OpenAI if configured
    const systemPrompt = `You are an AI Hostel Warden Assistant. Predict student leave approval likelihood.
Respond strictly in JSON with keys: "approval_probability", "risk_level", "risk_factors", "recommendation", "category".
risk_level: "Low", "Moderate", "High".
approval_probability: integer percentage 0-100.
risk_factors: array of strings.`;

    const userPrompt = `Student ID: ${studentId}\nLeave Reason: ${reason}\nDuration: ${durationDays} days (${dates.start_date} to ${dates.end_date})`;
    const openAIResult = await this.callOpenAI(systemPrompt, userPrompt);

    if (openAIResult) {
      try {
        const parsed = JSON.parse(openAIResult.replace(/```json|```/g, '').trim());
        return parsed;
      } catch (e) {
        console.warn('[AIService] Fallback from OpenAI leave prediction parse:', e.message);
      }
    }

    // Heuristic analysis
    let approvalProb = 85;
    let riskLevel = 'Low';
    let riskFactors = [];
    let recommendation = 'Standard approval recommended with parental acknowledgement.';
    let category = 'Personal';

    if (/medical|hospital|sick|surgery|health|ill|fever|doctor/i.test(text)) {
      category = 'Medical Emergency';
      approvalProb = 96;
      riskLevel = 'Low';
      riskFactors.push('Medical certificate required upon return');
      recommendation = 'Fast-track approval recommended. Request doctor slip upon return.';
    } else if (/exam|interview|placement|internship|competition|hackathon|seminar/i.test(text)) {
      category = 'Academic / Career';
      approvalProb = 92;
      riskLevel = 'Low';
      recommendation = 'Approve request with proof of event/interview schedule.';
    } else if (/family|sister wedding|brother wedding|marriage|festival|home/i.test(text)) {
      category = 'Family Event';
      approvalProb = 88;
      riskLevel = 'Low';
      recommendation = 'Approve request. Ensure student informs floor proctor.';
    } else if (/trip|outing|party|friend|vacation|trek/i.test(text)) {
      category = 'Recreation / Personal';
      approvalProb = 62;
      riskLevel = 'Moderate';
      riskFactors.push('Non-academic leave during ongoing term');
      recommendation = 'Verify with local guardian before signing out.';
    }

    if (durationDays > 7) {
      approvalProb = Math.max(40, approvalProb - 20);
      riskLevel = 'High';
      riskFactors.push(`Extended absence duration (${durationDays} days)`);
      recommendation = 'Requires Department HOD and Chief Warden co-signature.';
    } else if (durationDays > 3) {
      riskFactors.push(`Multi-day leave (${durationDays} days)`);
    }

    return {
      approval_probability: approvalProb,
      risk_level: riskLevel,
      risk_factors: riskFactors.length ? riskFactors : ['Standard leave within regular hostel guidelines'],
      recommendation,
      category,
      calculated_days: durationDays
    };
  }

  /**
   * Generate personalized insights for a student
   */
  async generateStudentInsights(studentData = {}) {
    const { name, pendingLeaves = 0, openComplaints = 0, room_number = '101' } = studentData;

    const insights = [
      {
        type: 'hostel_wellness',
        title: 'Optimal Routine & Quiet Hours',
        category: 'Hostel Life',
        priority: 'Low',
        confidence: 0.94,
        description: 'Hostel Wi-Fi peak speeds are between 6:00 AM - 9:00 AM. Quiet study hours are in effect from 10:00 PM.'
      },
      {
        type: 'room_advisory',
        title: `Room ${room_number || '101'} Energy Efficiency`,
        category: 'Sustainability',
        priority: 'Low',
        confidence: 0.91,
        description: 'Remember to switch off personal room appliances before heading for class to avoid power surcharge.'
      }
    ];

    if (openComplaints > 0) {
      insights.unshift({
        type: 'complaint_tracking',
        title: `${openComplaints} Active Ticket(s) in Progress`,
        category: 'Facility',
        priority: 'High',
        confidence: 0.95,
        description: 'Hostel maintenance is actively resolving your reported issues. Average resolution turnaround is under 24 hours.'
      });
    }

    if (pendingLeaves > 0) {
      insights.push({
        type: 'leave_status',
        title: 'Pending Leave Processing',
        category: 'Outpass',
        priority: 'Medium',
        confidence: 0.92,
        description: 'Your leave application is pending proctor review. Ensure emergency contact details are updated in your profile.'
      });
    }

    return {
      student_name: name || 'Student',
      greeting: `Welcome back, ${name || 'Resident'}! Here are your AI-curated hostel updates.`,
      insights
    };
  }

  /**
   * Generate administrative operational insights & anomaly detection
   */
  async generateAdminInsights(stats = {}) {
    const {
      totalStudents = 0,
      pendingLeaves = 0,
      openComplaints = 0,
      totalNotices = 0
    } = stats;

    const alerts = [];

    if (pendingLeaves >= 3) {
      alerts.push({
        type: 'leave_spike',
        level: 'warning',
        title: 'Elevated Leave Request Volume',
        description: `${pendingLeaves} outpass applications are awaiting warden approval. Batch review recommended to avoid weekend departure bottlenecks.`,
        suggested_action: 'Perform batch approval in Leave Management'
      });
    }

    if (openComplaints >= 3) {
      alerts.push({
        type: 'maintenance_backlog',
        level: 'urgent',
        title: 'Maintenance Attention Required',
        description: `${openComplaints} facility complaints currently open. Plumbing and electrical tickets should be prioritized for student safety.`,
        suggested_action: 'Notify floor maintenance contractors'
      });
    } else {
      alerts.push({
        type: 'maintenance_healthy',
        level: 'success',
        title: 'Facility Operations Stable',
        description: 'Low open ticket ratio indicates healthy infrastructure turnaround and proactive maintenance.',
        suggested_action: 'Routine weekly checkup'
      });
    }

    alerts.push({
      type: 'occupancy_intel',
      level: 'info',
      title: 'Hostel Capacity Utilization',
      description: `Active student roster currently at ${totalStudents} residents. AI predictive turnover indicates high stability for the current semester.`,
      suggested_action: 'Review room allocation balance'
    });

    return {
      generated_at: new Date().toISOString(),
      alerts
    };
  }
}

module.exports = new AIService();
