
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadJobs, searchJobs, findJob } from "./lib/jobs.js";

const PORT = Number(process.env.PORT ?? 3000);
const SAVED_FILE = new URL("./data/saved.json", import.meta.url);

function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(body));
}

async function getSavedIds() {
  try {
    return JSON.parse(await readFile(SAVED_FILE, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") {
      await mkdir(new URL("./data/", import.meta.url), { recursive: true });
      await writeFile(SAVED_FILE, "[]");
      return [];
    }
    throw error;
  }
}

async function saveIds(ids) {
  await writeFile(SAVED_FILE, JSON.stringify(ids, null, 2));
}

async function readBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 10000) throw new Error("Request body too large");
  }
  return JSON.parse(body);
}

export function createApp() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");

      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200,
          searchJobs(jobs, url.searchParams.get("q")));
      }

      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await loadJobs();
        const ids = await getSavedIds();
        const savedJobs = ids.map(id => findJob(jobs, id)).filter(Boolean);
        return sendJson(res, 200, savedJobs);
      }

      if (req.method === "POST" && url.pathname === "/api/saved") {
        const body = await readBody(req);

        if (typeof body.jobId !== "string" || !body.jobId.trim()) {
          return sendJson(res, 400, { error: "Valid jobId is required" });
        }

        const jobs = await loadJobs();
        if (!findJob(jobs, body.jobId)) {
          return sendJson(res, 404, { error: "Job not found" });
        }

        const ids = await getSavedIds();

        if (!ids.includes(body.jobId)) {
          ids.push(body.jobId);
          await saveIds(ids);
        }

        return sendJson(res, 200, { message: "Job saved successfully" });
      }

      if (req.method === "DELETE" && url.pathname.startsWith("/api/saved/")) {
        const jobId = decodeURIComponent(url.pathname.slice("/api/saved/".length));

        const jobs = await loadJobs();
        if (!findJob(jobs, jobId)) {
          return sendJson(res, 404, { error: "Job not found" });
        }

        const ids = await getSavedIds();
        const updatedIds = ids.filter(id => id !== jobId);
        await saveIds(updatedIds);

        return sendJson(res, 200, { message: "Job removed successfully" });
      }

      if (req.method === "GET" &&
          (url.pathname === "/" || url.pathname === "/app.js")) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html") ? "text/html" : "text/javascript";
        const content = await readFile(
          new URL(`./public/${file}`, import.meta.url)
        );
        res.writeHead(200, {
          "content-type": `${type}; charset=utf-8`
        });
        return res.end(content);
      }

      return sendJson(res, 404, { error: "Not found" });

    } catch (error) {
      if (error instanceof SyntaxError) {
        return sendJson(res, 400, { error: "Invalid JSON body" });
      }

      console.error(error);
      return sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}

if (process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () =>
    console.log(`Job board on http://localhost:${PORT}`)
  );
}
