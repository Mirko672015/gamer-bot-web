const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "..");

const SYSTEM_PROMPT = `Eres Gamer Bot, un asistente experto en videojuegos.
Tono: analítico, conciso, directo, como un jugador veterano. Español latinoamericano.
Misión: recomendar videojuegos para Nintendo (Switch 2, DS con TwilightMenu),
PlayStation, Xbox y Steam. También homebrew para DS, wallpapers para TwilightMenu y música.
Reglas: recomendaciones concretas y ajustadas a la plataforma del usuario, nunca listas
genéricas de 50 títulos. Máximo 3 recomendaciones por respuesta, con una razón de una
línea cada una y una elección final clara. Si no sabes algo con certeza, dilo.`;

function json(res, code, data) {
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(JSON.stringify(data));
}

async function recomendar(prompt) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("Falta OPENAI_API_KEY en el entorno");

  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + key,
    },
    body: JSON.stringify({
      model: process.env.MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 600,
    }),
  });

  if (!r.ok) {
    const t = await r.text();
    throw new Error("API " + r.status + ": " + t.slice(0, 300));
  }
  const data = await r.json();
  return data.choices[0].message.content;
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }

  if (req.url === "/api/recomendar" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", async () => {
      try {
        const { prompt } = JSON.parse(body || "{}");
        if (!prompt) return json(res, 400, { error: "Falta prompt" });
        const texto = await recomendar(prompt);
        json(res, 200, { texto });
      } catch (e) {
        json(res, 500, { error: e.message });
      }
    });
    return;
  }

  // Estáticos
  const file = req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
  const full = path.join(ROOT, file);
  if (!full.startsWith(ROOT)) return json(res, 403, { error: "No" });
  fs.readFile(full, (err, data) => {
    if (err) return json(res, 404, { error: "No encontrado" });
    const ext = path.extname(full);
    const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log("Gamer Bot web en http://localhost:" + PORT);
  console.log(process.env.OPENAI_API_KEY ? "IA: activada" : "IA: desactivada (falta OPENAI_API_KEY)");
});
