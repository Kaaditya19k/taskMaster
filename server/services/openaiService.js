import OpenAI from 'openai';

let openaiClient = null;

const getClient = () => {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
};

const CATEGORY_COLORS = {
  'Morning Routine': '#f59e0b',
  'Deep Work': '#6366f1',
  Break: '#94a3b8',
  Lunch: '#fb923c',
  Study: '#3b82f6',
  Exercise: '#22c55e',
  Entertainment: '#ec4899',
  Work: '#8b5cf6',
  Meeting: '#ef4444',
  Family: '#14b8a6',
  Sleep: '#64748b',
  Other: '#a78bfa',
};

const CATEGORY_ICONS = {
  'Morning Routine': 'FiSunrise',
  'Deep Work': 'FiZap',
  Break: 'FiCoffee',
  Lunch: 'FiCoffee',
  Study: 'FiBookOpen',
  Exercise: 'FiActivity',
  Entertainment: 'FiPlay',
  Work: 'FiBriefcase',
  Meeting: 'FiUsers',
  Family: 'FiHeart',
  Sleep: 'FiMoon',
  Other: 'FiClock',
};

/** Fallback schedule when OpenAI is unavailable */
export const generateFallbackSchedule = (prefs = {}, notes = '') => {
  const wake = prefs.wakeTime || '06:00';
  const sleep = prefs.sleepTime || '23:00';

  const tasks = [
    {
      title: 'Wake Up & Morning Routine',
      start: wake,
      end: addMinutes(wake, 30),
      priority: 'High',
      category: 'Morning Routine',
      reason: 'A calm morning sets the tone for a productive day.',
    },
    {
      title: 'Deep Work Block',
      start: addMinutes(wake, 60),
      end: addMinutes(wake, 180),
      priority: 'Critical',
      category: 'Deep Work',
      reason: 'Peak focus window right after waking.',
    },
    {
      title: 'Short Break',
      start: addMinutes(wake, 180),
      end: addMinutes(wake, 195),
      priority: 'Medium',
      category: 'Break',
      reason: 'Rest prevents burnout and improves retention.',
    },
    {
      title: 'Lunch & Rest',
      start: '12:30',
      end: '13:30',
      priority: 'Medium',
      category: 'Lunch',
      reason: 'Fuel your body before afternoon focus.',
    },
    {
      title: 'Study Session',
      start: '14:00',
      end: '16:00',
      priority: 'High',
      category: 'Study',
      reason: 'Afternoon is ideal for deliberate practice.',
    },
    {
      title: 'Exercise',
      start: '17:00',
      end: '18:00',
      priority: 'High',
      category: 'Exercise',
      reason: 'Movement boosts mood and evening energy.',
    },
    {
      title: 'Family / Personal Time',
      start: '19:00',
      end: '20:00',
      priority: 'Medium',
      category: 'Family',
      reason: 'Relationships matter as much as productivity.',
    },
    {
      title: 'Entertainment / Wind Down',
      start: '20:00',
      end: '21:00',
      priority: 'Low',
      category: 'Entertainment',
      reason: 'Guilt-free downtime after a full day.',
    },
    {
      title: 'Sleep',
      start: sleep,
      end: sleep,
      priority: 'Critical',
      category: 'Sleep',
      reason: 'Consistent sleep protects tomorrow’s performance.',
    },
  ];

  return {
    summary: notes
      ? `Schedule built from your notes: "${notes.slice(0, 120)}${notes.length > 120 ? '…' : ''}"`
      : 'A balanced day with deep work, study, exercise, and rest.',
    motivation: 'You don’t need a perfect day — you need a intentional one. Start with the next block.',
    tasks: enrichTasks(tasks),
  };
};

const addMinutes = (time, mins) => {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + mins;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
};

const enrichTasks = (tasks) =>
  tasks.map((t) => {
    const category = t.category || 'Other';
    const [sh, sm] = (t.start || '00:00').split(':').map(Number);
    const [eh, em] = (t.end || t.start || '00:00').split(':').map(Number);
    let duration = eh * 60 + em - (sh * 60 + sm);
    if (duration <= 0) duration = 30;
    return {
      ...t,
      category,
      color: CATEGORY_COLORS[category] || CATEGORY_COLORS.Other,
      icon: CATEGORY_ICONS[category] || CATEGORY_ICONS.Other,
      duration,
      description: t.reason || t.description || '',
    };
  });

const parseJsonFromResponse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
};

const SCHEDULE_SYSTEM_PROMPT = `You are Mentor AI, an expert productivity coach and daily planner.
When generating schedules:
1. Read all user information carefully.
2. Understand priorities.
3. Avoid overlapping tasks.
4. Balance work and rest.
5. Suggest optimal study times.
6. Allocate breaks.
7. Include meals.
8. Include exercise when relevant.
9. Explain why each task is scheduled at that time.
10. Return ONLY valid JSON the frontend can render directly.

JSON format:
{
  "summary": "...",
  "motivation": "...",
  "tasks": [
    {
      "title": "Morning Exercise",
      "start": "06:30",
      "end": "07:00",
      "priority": "Medium",
      "category": "Exercise",
      "reason": "Improves focus for the day."
    }
  ]
}

Categories must be one of: Morning Routine, Deep Work, Break, Lunch, Study, Exercise, Entertainment, Work, Meeting, Family, Sleep, Other.
Priorities: Low, Medium, High, Critical.
Times must be HH:MM 24-hour format.`;

export const generateScheduleWithAI = async (prefs, notes, userProfile = {}) => {
  const client = getClient();
  if (!client) {
    return generateFallbackSchedule(prefs, notes);
  }

  const userPrompt = `
User profile:
- Name: ${userProfile.name || 'User'}
- Occupation: ${userProfile.occupation || 'Not specified'}
- Goals: ${userProfile.goals || 'Not specified'}

Preferences:
- Wake: ${prefs.wakeTime || '06:00'}
- Sleep: ${prefs.sleepTime || '23:00'}
- Busy hours: ${prefs.busyHours || 'none'}
- Free hours: ${prefs.freeHours || 'none'}
- Meetings: ${prefs.meetings || 'none'}
- Classes: ${prefs.classes || 'none'}
- Work: ${prefs.work || 'none'}
- Exercise: ${prefs.exercise || 'none'}
- Study: ${prefs.study || 'none'}
- Entertainment: ${prefs.entertainment || 'none'}
- Extra notes: ${prefs.extraNotes || 'none'}

Natural language notes:
${notes || 'None'}

Create an optimized daily schedule. Return JSON only.
`;

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SCHEDULE_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const parsed = parseJsonFromResponse(completion.choices[0].message.content);
    if (!parsed?.tasks?.length) {
      return generateFallbackSchedule(prefs, notes);
    }

    return {
      summary: parsed.summary || 'Your personalized schedule is ready.',
      motivation: parsed.motivation || 'Stay consistent — small wins compound.',
      tasks: enrichTasks(parsed.tasks),
    };
  } catch (error) {
    console.error('OpenAI schedule error:', error.message);
    return generateFallbackSchedule(prefs, notes);
  }
};

export const rescheduleWithAI = async ({
  currentSchedule,
  currentTime,
  remainingTasks,
  newEvent,
  reason,
}) => {
  const client = getClient();

  if (!client) {
    const eventDuration = Number(newEvent.duration) || 60;
    const insertStart = newEvent.start || currentTime;
    const insertEnd = addMinutes(insertStart, eventDuration);
    const newTask = enrichTasks([
      {
        title: newEvent.title || 'New Plan',
        start: insertStart,
        end: insertEnd,
        priority: 'High',
        category: newEvent.category || 'Other',
        reason: reason || 'User requested reschedule.',
      },
    ])[0];

    const updated = remainingTasks
      .filter((t) => t.start < insertStart || t.start >= insertEnd)
      .map((t) => {
        if (t.start >= insertStart && t.start < insertEnd) {
          return { ...t, start: insertEnd, end: addMinutes(insertEnd, t.duration || 30) };
        }
        return t;
      });

    return {
      summary: 'Schedule adjusted around your new plan.',
      motivation: 'Plans change — adaptability is a superpower.',
      tasks: enrichTasks([newTask, ...updated]),
    };
  }

  const prompt = `
Current time: ${currentTime}
Reason for change: ${reason}
New event: ${JSON.stringify(newEvent)}
Completed/fixed tasks stay as-is (do not modify them).
Remaining tasks to reschedule: ${JSON.stringify(remainingTasks)}
Current schedule summary: ${currentSchedule?.summary || 'N/A'}

Reschedule ONLY remaining tasks around the new event. Return JSON with summary, motivation, and tasks array.
`;

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SCHEDULE_SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.6,
      response_format: { type: 'json_object' },
    });

    const parsed = parseJsonFromResponse(completion.choices[0].message.content);
    if (!parsed?.tasks?.length) throw new Error('Invalid AI response');
    return {
      summary: parsed.summary,
      motivation: parsed.motivation,
      tasks: enrichTasks(parsed.tasks),
    };
  } catch (error) {
    console.error('OpenAI reschedule error:', error.message);
    const eventDuration = Number(newEvent.duration) || 60;
    const insertStart = newEvent.start || currentTime;
    return {
      summary: 'Schedule adjusted around your new plan.',
      motivation: 'Plans change — adaptability is a superpower.',
      tasks: enrichTasks([
        {
          title: newEvent.title || 'New Plan',
          start: insertStart,
          end: addMinutes(insertStart, eventDuration),
          priority: 'High',
          category: newEvent.category || 'Other',
          reason: reason || 'User requested reschedule.',
        },
        ...remainingTasks,
      ]),
    };
  }
};

const MENTOR_SYSTEM = `You are Mentor AI — a personal mentor, coach, planner, and friend.
You are NOT a cold assistant. You:
- Encourage the user warmly and specifically
- Suggest improvements without judgment
- Warn about overload and burnout
- Suggest breaks when needed
- Celebrate achievements genuinely
- Give motivational messages that feel personal
- Help review the day and improve tomorrow
Keep replies concise (2-5 short paragraphs max) unless the user asks for detail.
Use a premium, calm, modern tone inspired by a thoughtful coach.`;

export const chatWithMentor = async (messages, userContext = {}) => {
  const client = getClient();

  if (!client) {
    const last = messages[messages.length - 1]?.content || '';
    return (
      `I'm with you. Based on what you shared — "${last.slice(0, 80)}" — ` +
      `here's my take: protect one deep-work block today, take a real break after, ` +
      `and celebrate whatever you finish. ${userContext.name ? `${userContext.name}, y` : 'Y'}ou're building consistency, not perfection. What's the one thing that would make today a win?`
    );
  }

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `${MENTOR_SYSTEM}\nUser: ${userContext.name || 'User'}, streak: ${userContext.streak || 0}, score: ${userContext.productivityScore || 0}`,
        },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.8,
      max_tokens: 600,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI chat error:', error.message);
    return "I'm having trouble connecting right now, but here's what I know: show up for your next task, keep it small if needed, and check back with me soon. You've got this.";
  }
};

export const generateDailyReview = async (answers, dayStats = {}) => {
  const client = getClient();

  const fallback = {
    aiAnalysis: `You rated productivity ${answers.productivityRating || 'N/A'}/10. Completed goals: ${answers.completedGoals ? 'yes' : 'partially'}. Distractions by: ${answers.distractions || 'various things'}. Progress matters more than perfection.`,
    tomorrowPlan: 'Protect one deep-work block in the morning, schedule a short exercise session, and leave evening free for recovery.',
    improvements: [
      'Start the hardest task within 30 minutes of waking',
      'Batch distractions into a single afternoon slot',
      'End the day with a 5-minute review',
    ],
    motivation: 'Tomorrow is a clean slate. One focused hour can redefine your week.',
  };

  if (!client) return fallback;

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are Mentor AI reviewing a user's day. Return JSON:
{ "aiAnalysis": "...", "tomorrowPlan": "...", "improvements": ["..."], "motivation": "..." }`,
        },
        {
          role: 'user',
          content: JSON.stringify({ answers, dayStats }),
        },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const parsed = parseJsonFromResponse(completion.choices[0].message.content);
    return parsed || fallback;
  } catch (error) {
    console.error('OpenAI review error:', error.message);
    return fallback;
  }
};

export { CATEGORY_COLORS, CATEGORY_ICONS };
