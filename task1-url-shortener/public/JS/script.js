const form = document.getElementById("form");
const input = document.getElementById("url");
const result = document.getElementById("result");

form.addEventListener("submit", async (e) => {
  e.preventDefault(); // stop the page reload

  try {
    const res = await fetch("/shorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: input.value.trim() }),
    });
    const data = await res.json();

    if (!res.ok) {
      result.textContent = data.error;
      return;
    }

    const link = document.createElement("a");
    link.href = data.shortUrl;
    link.textContent = data.shortUrl;
    link.target = "_blank";
    result.replaceChildren(link);
  } catch {
    result.textContent = "Can't reach the server";
  }
});
