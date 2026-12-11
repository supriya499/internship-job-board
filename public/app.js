
const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved-jobs");
const jobCount = document.getElementById("job-count");
const savedCount = document.getElementById("saved-count");

// Display available jobs
async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();

  list.innerHTML = "";
  jobCount.textContent = `${jobs.length} jobs found`;

  for (const job of jobs) {
    const li = document.createElement("li");

    const title = document.createElement("h3");
    title.textContent = job.title;

    const details = document.createElement("p");
    details.textContent =
      `${job.company} | ${job.location} | ₹${job.stipend.toLocaleString("en-IN")}/month`;

    const button = document.createElement("button");
    button.textContent = "Save Job";

    button.addEventListener("click", async () => {
      const response = await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id })
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error);
        return;
      }

      alert("Job saved successfully!");
      showSaved();
    });

    li.append(title, details, button);
    list.append(li);
  }
}

// Display saved jobs
async function showSaved() {
  const res = await fetch("/api/saved");
  const jobs = await res.json();

  savedList.innerHTML = "";
  savedCount.textContent = `${jobs.length} saved jobs`;

  if (jobs.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No saved jobs yet.";
    savedList.append(li);
    return;
  }

  for (const job of jobs) {
    const li = document.createElement("li");

    const title = document.createElement("h3");
    title.textContent = job.title;

    const details = document.createElement("p");
    details.textContent = `${job.company} | ${job.location}`;

    const button = document.createElement("button");
    button.textContent = "Remove";
    button.className = "remove-btn";

    button.addEventListener("click", async () => {
      const response = await fetch(
        `/api/saved/${encodeURIComponent(job.id)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const result = await response.json();
        alert(result.error);
        return;
      }

      showSaved();
    });

    li.append(title, details, button);
    savedList.append(li);
  }
}

// Search jobs
search.addEventListener("input", () => {
  show(search.value);
});

// Initial display
show();
showSaved();
