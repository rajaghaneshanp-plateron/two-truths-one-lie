const LOADING_MESSAGES = [
  'Crafting your lies...',
  'Mixing truth with fiction...',
  'Cooking up some deception...',
  'Spinning a web of facts...',
  'Blending truth and trickery...',
];

export function getLoadingMessage() {
  return LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const SYSTEM_PROMPT = `You are a trivia game engine. Return ONLY raw JSON with no markdown, no backticks, no preamble. The JSON must match this exact shape: {"statements":[{"text":"...","isLie":false},{"text":"...","isLie":true},{"text":"...","isLie":false}],"explanation":"The lie was ... because ..."}. Always include exactly 2 truths and 1 lie. Make the statements interesting and the lie plausible but clearly false.`;

async function callGroq(topic) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Generate 2 true statements and 1 plausible lie about: ${topic}`,
        },
      ],
      temperature: 0.9,
      max_tokens: 512,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    console.error('API error:', res.status, errBody);
    throw new Error(`API error: ${res.status}`);
  }

  const data = await res.json();
  let text = data.choices[0].message.content.trim();

  // Strip markdown code fences if wrapped
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');

  const parsed = JSON.parse(text);

  if (
    !parsed.statements ||
    parsed.statements.length !== 3 ||
    !parsed.explanation
  ) {
    throw new Error('Invalid response shape');
  }

  return {
    statements: shuffle(parsed.statements),
    explanation: parsed.explanation,
  };
}

export async function generateStatements(topic) {
  try {
    return await callGroq(topic);
  } catch (firstError) {
    // Retry once
    try {
      return await callGroq(topic);
    } catch {
      throw firstError;
    }
  }
}
