const form = document.querySelector("#analyzer-form");
const fileInput = document.querySelector("#resume");
const fileLabel = document.querySelector("#file-label");
const fileSubtitle = document.querySelector("#file-subtitle");
const button = document.querySelector("#analyze-button");
const errorBox = document.querySelector("#error-message");
const results = document.querySelector("#results");

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  fileLabel.textContent = file ? file.name : "Choose your resume";
  fileSubtitle.textContent = file ? `${(file.size / 1024 / 1024).toFixed(2)} MB · Ready to analyze` : "Click to browse · Maximum 5 MB";
});

function renderChips(id, items, type) {
  const target = document.getElementById(id);
  target.className = `chips ${type || ""}`;
  target.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("span");
    empty.className = "empty";
    empty.textContent = "No skills detected.";
    target.append(empty);
    return;
  }
  items.forEach(item => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = item;
    target.append(chip);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  errorBox.textContent = "";
  results.classList.add("hidden");
  button.disabled = true;
  button.innerHTML = "Analyzing…";
  try {
    const response = await fetch("/analyze", { method: "POST", body: new FormData(form) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Analysis failed. Please try again.");
    document.querySelector("#score").textContent = `${data.score}%`;
    document.querySelector("#score-ring").style.setProperty("--progress", `${data.score}%`);
    document.querySelector("#matched-count").textContent = data.matched.length;
    document.querySelector("#missing-count").textContent = data.missing.length;
    document.querySelector("#score-title").textContent = data.score >= 75 ? "Strong skill overlap" : data.score >= 40 ? "A useful starting point" : "Room to strengthen your match";
    document.querySelector("#score-message").textContent = `${data.matched.length} of ${data.job_skill_count} detected job skills appear in your resume.`;
    renderChips("matched-skills", data.matched);
    renderChips("missing-skills", data.missing, "missing");
    renderChips("extra-skills", data.extra, "extra");
    results.classList.remove("hidden");
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    errorBox.textContent = error.message;
  } finally {
    button.disabled = false;
    button.innerHTML = 'Analyze match <span>↗</span>';
  }
});

document.querySelector("#reset-button").addEventListener("click", () => {
  form.reset();
  fileLabel.textContent = "Choose your resume";
  fileSubtitle.textContent = "Click to browse · Maximum 5 MB";
  results.classList.add("hidden");
  errorBox.textContent = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
});
