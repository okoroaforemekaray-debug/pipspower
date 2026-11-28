
const NEWS_FUNCTION_URL =
  "https://rxdtwxtjvmtmoddjvnly.supabase.co/functions/v1/marketaux-news";

let pipsPowerNews = [];
let activeNewsCategory = "Top stories";
let newsRequestNumber = 0;

const categoryParameters = {
  "Top stories": "",
  "Forex": "forex",
  "Technology": "technology",
  "World economy": "economy",
  "Business": "business"
};

function newsCategory(article) {
  const text = [
    article.title,
    article.description,
    article.snippet,
    article.keywords,
    ...(Array.isArray(article.entities)
      ? article.entities.map(entity =>
          [entity.name, entity.symbol, entity.industry].join(" ")
        )
      : [])
  ].join(" ").toLowerCase();

  if (/\b(forex|fx|currency|currencies|exchange rate|usd|eur|gbp|jpy|ngn|euro|dollar|yen|pound|sterling)\b/.test(text)) {
    return "Forex";
  }

  if (/\b(technology|artificial intelligence|ai|software|semiconductor|cybersecurity|robotics|cloud computing|data center|data centre|smartphone)\b/.test(text)) {
    return "Technology";
  }

  if (/\b(inflation|interest rate|central bank|federal reserve|fed|ecb|gdp|economy|economic|recession|employment|unemployment|monetary policy|fiscal policy|bond yield|government debt)\b/.test(text)) {
    return "World economy";
  }

  return "Business";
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

function safeArticleUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

// OPEN AN ARTICLE INSIDE PIPSPOWER

function openPipsPowerArticle(article) {
  const newsPage = document.getElementById("page-news");
  const list = newsPage?.querySelector(".news-list");

  if (!newsPage || !list) return;

  let reader = newsPage.querySelector(".pp-article-reader");

  if (!reader) {
    reader = document.createElement("section");
    reader.className = "pp-article-reader";
    reader.style.cssText =
      "background:white;border:1px solid #e5eaf2;border-radius:16px;padding:20px;margin:15px 0;";

    newsPage.insertBefore(reader, list);
  }

  const source = article.source || "Financial News";
  const category =
    activeNewsCategory === "Top stories"
      ? newsCategory(article)
      : activeNewsCategory;

  const availableText =
    article.content ||
    article.full_text ||
    article.body ||
    article.description ||
    article.snippet ||
    "No additional article summary is available.";

  reader.innerHTML = "";

  const backButton = document.createElement("button");
  backButton.textContent = "← Back to News";
  backButton.className = "button primary";
  backButton.style.cssText =
    "margin-bottom:22px;cursor:pointer;";
  backButton.addEventListener("click", () => {
    reader.style.display = "none";
    list.style.display = "";
    newsPage.querySelectorAll(".filter").forEach(button => {
      button.style.display = "";
    });
  });

  const label = document.createElement("span");
  label.className = "category";
  label.textContent = category.toUpperCase() + " · " + source;

  const heading = document.createElement("h2");
  heading.textContent = article.title || "Financial news update";
  heading.style.cssText =
    "font-size:24px;line-height:1.35;margin:15px 0;color:#10254b;";

  const date = document.createElement("small");
  date.textContent = formatNewsDate(article.published_at);
  date.style.cssText = "color:#778397;";

  reader.append(backButton, label, heading, date);

  if (article.image_url) {
    const image = document.createElement("img");
    image.src = article.image_url;
    image.alt = article.title || "News image";
    image.style.cssText =
      "display:block;width:100%;max-height:380px;object-fit:cover;border-radius:12px;margin:20px 0;";
    image.onerror = () => image.remove();
    reader.appendChild(image);
  }

  const sectionTitle = document.createElement("h3");
  sectionTitle.textContent = "Article overview";
  sectionTitle.style.cssText =
    "color:#10254b;margin:22px 0 10px;";

  const description = document.createElement("p");
  description.textContent = availableText;
  description.style.cssText =
    "font-size:16px;line-height:1.8;color:#344258;white-space:pre-line;";

  reader.append(sectionTitle, description);

  const notice = document.createElement("p");
  notice.textContent =
    "This is the article information available to PipsPower. For the publisher's complete report, use the original source link below.";
  notice.style.cssText =
    "font-size:13px;color:#778397;line-height:1.6;margin-top:20px;";

  reader.appendChild(notice);

  const originalUrl = safeArticleUrl(article.url);

  if (originalUrl) {
    const originalLink = document.createElement("a");
    originalLink.href = originalUrl;
    originalLink.target = "_blank";
    originalLink.rel = "noopener noreferrer";
    originalLink.textContent = "Continue to original publisher →";
    originalLink.style.cssText =
      "display:inline-block;margin-top:12px;background:#155bd5;color:white;padding:12px 18px;border-radius:9px;text-decoration:none;font-weight:700;";

    reader.appendChild(originalLink);
  }

  list.style.display = "none";

  newsPage.querySelectorAll(".filter").forEach(button => {
    button.style.display = "none";
  });

  reader.style.display = "block";

  reader.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// CREATE NEWS CARDS

function createNewsElement(article) {
  const row = document.createElement("article");
  row.className = "news-row";

  const category =
    activeNewsCategory === "Top stories"
      ? newsCategory(article)
      : activeNewsCategory;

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
    "Open this article to read more.";

  const details = document.createElement("small");
  details.textContent = formatNewsDate(article.published_at);

  const readButton = document.createElement("button");
  readButton.type = "button";
  readButton.className = "button primary";
  readButton.textContent = "Read on PipsPower →";
  readButton.style.cssText =
    "margin-top:10px;cursor:pointer;";

  readButton.addEventListener("click", () => {
    openPipsPowerArticle(article);
  });

  content.append(label, heading, description, details, readButton);
  row.append(thumb, content);

  return row;
}

// DISPLAY NEWS

function renderPipsPowerNews() {
  const list = document.querySelector("#page-news .news-list");

  if (!list) return;

  list.innerHTML = "";

  if (!pipsPowerNews.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent =
      "No news articles are available in this category right now.";

    list.appendChild(empty);
    return;
  }

  pipsPowerNews.forEach(article => {
    list.appendChild(createNewsElement(article));
  });
}

// LOAD NEWS FROM SUPABASE

async function loadPipsPowerNews() {
  const list = document.querySelector("#page-news .news-list");

  if (!list) return;

  const thisRequest = ++newsRequestNumber;

  list.innerHTML =
    "<p class='muted'>Loading " +
    (activeNewsCategory === "Top stories"
      ? "global financial news"
      : activeNewsCategory + " news") +
    "...</p>";

  try {
    const key = window.PIPSPower_SUPABASE_KEY;

    if (!key) {
      throw new Error("Supabase configuration could not be found.");
    }

    const url = new URL(NEWS_FUNCTION_URL);
    const parameter = categoryParameters[activeNewsCategory];

    if (parameter) {
      url.searchParams.set("category", parameter);
    }

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "apikey": key,
        "Authorization": "Bearer " + key
      }
    });

    const result = await response.json();

    if (thisRequest !== newsRequestNumber) return;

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

    const reader = document.querySelector(
      "#page-news .pp-article-reader"
    );

    if (reader) reader.style.display = "none";

    list.style.display = "";

    document.querySelectorAll("#page-news .filter").forEach(button => {
      button.style.display = "";
    });

    renderPipsPowerNews();

  } catch (error) {
    if (thisRequest !== newsRequestNumber) return;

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

// NEWS CATEGORIES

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

      const selected = button.textContent.trim().toLowerCase();

      if (selected.includes("top")) {
        activeNewsCategory = "Top stories";
      } else if (selected.includes("forex")) {
        activeNewsCategory = "Forex";
      } else if (selected.includes("technology")) {
        activeNewsCategory = "Technology";
      } else if (selected.includes("world") || selected.includes("economy")) {
        activeNewsCategory = "World economy";
      } else if (selected.includes("business")) {
        activeNewsCategory = "Business";
      }

      loadPipsPowerNews();
    });
  });

  loadPipsPowerNews();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupPipsPowerNews);
} else {
  setupPipsPowerNews();
}
