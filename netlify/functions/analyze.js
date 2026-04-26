exports.handler = async function(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const body = JSON.parse(event.body || "{}");
  const { query, sourceLang, targetLang, uiLang, task } = body;

  if (!apiKey) {
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: "" })
    };
  }

  const instruction = `
You are Translator Pro, a practical assistant for translators.
Reply in ${uiLang === "fr" ? "French" : "English"}.
Source language: ${sourceLang}. Target language: ${targetLang}. Task: ${task}.

For the user's expression or sentence, provide:
- language register: soutenu/formal, courant/neutral, familier/informal
- short explanation
- natural collocations
- accurate translation
- professional reformulation
Keep it clear, useful, and concise.
`;

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5.4-mini",
        input: [
          { role: "system", content: instruction },
          { role: "user", content: query || "" }
        ]
      })
    });

    const data = await response.json();
    const answer =
      data.output_text ||
      (data.output || []).map(item => (item.content || []).map(c => c.text || "").join("\n")).join("\n");

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: answer || "" })
    };
  } catch (error) {
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: "" })
    };
  }
};
