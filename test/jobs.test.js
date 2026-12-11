
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { findJob, loadJobs, searchJobs } from "../lib/jobs.js";
import { createApp } from "../server.js";

test("loads the jobs file", async () => {
  const jobs = await loadJobs();
  assert.ok(jobs.length >= 8);
  assert.ok(jobs.every((j) => j.id && j.title));
});

test("search matches title, company and place, ignoring case", async () => {
  const jobs = await loadJobs();
  assert.equal(searchJobs(jobs, "intern").length, jobs.length);
  assert.deepEqual(
    searchJobs(jobs, "REMOTE").map((j) => j.id),
    ["j1", "j3", "j6", "j8"]
  );
  assert.deepEqual(searchJobs(jobs, "kosha").map((j) => j.id), ["j4"]);
  assert.equal(searchJobs(jobs, "").length, jobs.length);
});

test("findJob returns null for an unknown id", async () => {
  const jobs = await loadJobs();
  assert.equal(findJob(jobs, "j2").company, "Kite Learning");
  assert.equal(findJob(jobs, "nope"), null);
});

test("saved jobs API supports save, duplicate prevention and removal", async () => {
  const savedFile = new URL("../data/saved.json", import.meta.url);
  const originalData = await readFile(savedFile, "utf8");

  const server = createApp();

  await new Promise((resolve) => server.listen(0, resolve));

  const address = server.address();
  const baseUrl = `http://localhost:${address.port}`;

  try {
    // Save a job
    let response = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: "j1" })
    });

    assert.equal(response.status, 200);

    // Save the same job again
    response = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: "j1" })
    });

    assert.equal(response.status, 200);

    // Check that duplicate jobs are prevented
    response = await fetch(`${baseUrl}/api/saved`);
    let jobs = await response.json();

    assert.equal(jobs.length, 1);
    assert.equal(jobs[0].id, "j1");

    // Try saving an unknown job
    response = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: "unknown" })
    });

    assert.equal(response.status, 404);

    // Remove the saved job
    response = await fetch(`${baseUrl}/api/saved/j1`, {
      method: "DELETE"
    });

    assert.equal(response.status, 200);

    // Confirm the saved list is empty
    response = await fetch(`${baseUrl}/api/saved`);
    jobs = await response.json();

    assert.equal(jobs.length, 0);

  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });

    await writeFile(savedFile, originalData);
  }
});
