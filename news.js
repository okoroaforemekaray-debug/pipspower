
const NEWS_FUNCTION_URL =
  "https://rxdtwxtjvmtmoddjvnly.supabase.co/functions/v1/marketaux-news";

let pipsPowerNews = [];
let activeNewsCategory = "Top stories";

function newsCategory(article) {
  const entities = Array.isArray(article.entities)
    ? article.entities
    : [];

  const text = [
    article.title,
    article.description,
    article.snippet,
    ...entities.map(entity =>
      [entity.name, entity.symbol, entity.industry].join(" ")
    )
  ].join(" ").toLowerCase();

  if (
    /\b(forex|fx|currency|currencies|exchange rate|exchange rates|usd|eur|gbp|jpy|ngn|euro|dollar|yen|pound|sterling)\b/.test(text)
  ) {
    return "Forex";
  }

  if (
    /\b(technology|artificial intelligence|ai|software|semiconductor|chip maker|cybersecurity|robotics|cloud computing|data center|smartphone|tech company)\b/.test(text)
  ) {
    return "Technology";
  }

  if (
    /\b(inflation|interest rate|central bank|federal reserve|fed|ecb|bank of england|gdp|economy|economic|recession|employment|unemployment|monetary policy|fiscal policy|bond yield|government debt)\b/.test(text)
  ) {
    return "World economy";
  }

  return "Business";
}

function normalizeNewsCategory(value) {
  const text = String(value || "")
    .trim()
    .toLowerCase();

  if (text.includes("top")) return "Top stories";
  if (text.includes("forex") || text === "fx") return "Forex";
  if (text.includes("technology") || text.includes("tech")) {
    return "Technology";
  }
  if (text.includes("world") || text.includes("economy")) {
    return "World economy";
  }
  if (text.includes("business")) return "Business";

  return value.trim();
}

function formatNewsDate(date) {
  if (!date) return "Recently published";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Recently published";
  }

  return parsed.toLocaleString("en", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function createNewsElement(article) {
  const row = document.createElement("article");
  row.className = "news-row";

  const category = newsCategory(article);

  const thumb = document.createElement("div");
  thumb.className = "news-thumb thumb-one";
  thumb.textContent = category.toUpperCase();

  if (article.image_url) {
    const image = document.createElement("img");
    image.src = article.image_url;
    image.alt = "";
    image.loading = "lazy";
    image.style.width = "100%";
    image.style.height = "100%";
    image.style.objectFit = "cover";
    image.onerror = () => image.remove();

    thumb.textContent = "";
    thumb.appendChild(image);
  }

  const content = document.createElement("div");

  const label = document.createElement("span");
  label.className = "category";
  label.textContent =
    category.toUpperCase() + " · " +
    (article.source || "MARKETAUX");

  const heading = document.createElement("h3");
  heading.textContent = article.title || "Financial news update";

  const description = document.createElement("p");
  description.textContent =
    article.description ||
    article.snippet ||
    "Open the article to read the full story.";

  const details = document.createElement("small");
  details.textContent = formatNewsDate(article.published_at);

  content.append(label, heading, description, details);

  if (article.url) {
    const link = document.createElement("a");
    link.href = article.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Read full story →";
    link.style.display = "inline-block";
    link.style.marginTop = "9px";
    link.style.color = "#155bd5";
    link.style.fontWeight = "bold";
    link.style.fontSize = "13px";
    content.appendChild(link);
  }

  row.append(thumb, content);

  return row;
}

function renderPipsPowerNews() {
  const list = document.querySelector("#page-news .news-list");

  if (!list) return;

  list.innerHTML = "";

  const filtered =
    activeNewsCategory === "Top stories"
      ? pipsPowerNews
      : pipsPowerNews.filter(article =>
          newsCategory(article) === activeNewsCategory
        );

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent =
      pipsPowerNews.length
        ? "No stories found in this category yet. Try Top stories to see all available news."
        : "No news articles are available right now.";

    list.appendChild(empty);
    return;
  }

  filtered.forEach(article => {
    list.appendChild(createNewsElement(article));
  });
}

async function loadPipsPowerNews() {
  const list = document.querySelector("#page-news .news-list");

  if (!list) return;

  list.innerHTML =
    "<p class='muted'>Loading global financial news...</p>";

  try {
    const key = window.PIPSPower_SUPABASE_KEY;

    if (!key) {
      throw new Error("Supabase configuration could not be found.");
    }

    const response = await fetch(NEWS_FUNCTION_URL, {
      method: "GET",
      headers: {
        "apikey": key,
        "Authorization": "Bearer " + key
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error ||
        "News service returned status " + response.status
      );
    }

    if (!Array.isArray(result.data)) {
      throw new Error(
        "The news service returned an unexpected response."
      );
    }

    pipsPowerNews = result.data;

    renderPipsPowerNews();

  } catch (error) {
    console.error("PipsPower news error:", error);

    list.innerHTML = "";

    const message = document.createElement("p");
    message.className = "muted";
    message.textContent =
      "We couldn't load financial news right now. Please try again.";

    const retry = document.createElement("button");
    retry.className = "button primary";
    retry.textContent = "Try again";
    retry.addEventListener("click", loadPipsPowerNews);

    list.append(message, retry);
  }
}

function setupPipsPowerNews() {
  const newsPage = document.getElementById("page-news");

  if (!newsPage) return;

  const filters = newsPage.querySelectorAll(".filter");

  filters.forEach(button => {
    button.addEventListener("click", () => {
      filters.forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");

      activeNewsCategory = normalizeNewsCategory(
        button.textContent
      );

      renderPipsPowerNews();
    });
  });

  loadPipsPowerNews();
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    setupPipsPowerNews
  );
} else {
  setupPipsPowerNews();
}
