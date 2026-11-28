const pages = ["home", "news", "markets", "learn", "community", "profile"];

const labels = {
  home: "Home",
  news: "Financial News",
  markets: "Markets",
  learn: "Learn",
  community: "Community",
  profile: "Profile"
};

function showPage(name) {
  if (!pages.includes(name)) name = "home";

  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active", p.id === "page-" + name);
  });

  document.querySelectorAll(".nav-item").forEach(b => {
    b.classList.toggle("active", b.dataset.page === name);
  });

  const breadcrumb = document.getElementById("breadcrumb");
  if (breadcrumb) {
    breadcrumb.innerHTML = labels[name] + " <span>/</span> Overview";
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toast(message) {
  let el = document.getElementById("toast");

  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    document.body.appendChild(el);
  }

  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3000);
}

document.addEventListener("click", event => {
  const pageBtn = event.target.closest("[data-page]");
  if (pageBtn) {
    showPage(pageBtn.dataset.page);
    return;
  }

  const course = event.target.closest("[data-course]");
  if (course) toast(course.dataset.course + " lessons coming soon.");

  const filter = event.target.closest(".filter");
  if (filter) {
    document.querySelectorAll(".filter").forEach(x => x.classList.remove("active"));
    filter.classList.add("active");
    toast("News categories coming soon.");
  }
});

// PipsPower account system
function setupAccounts() {
  const style = document.createElement("style");
  style.textContent = `
    #pp-login {
      position:fixed;right:18px;bottom:20px;z-index:9999;
      background:#1257d6;color:white;border:0;border-radius:30px;
      padding:14px 22px;font-weight:bold;font-size:15px;
    }
    #pp-panel {
      display:none;position:fixed;inset:0;background:#0009;
      z-index:10000;align-items:center;justify-content:center;padding:18px;
    }
    #pp-card {
      background:white;color:#172033;padding:24px;border-radius:16px;
      width:100%;max-width:380px;box-sizing:border-box;font-family:Arial;
    }
    #pp-card input {
      width:100%;box-sizing:border-box;padding:13px;margin:9px 0;
      border:1px solid #ddd;border-radius:8px;
    }
    #pp-submit {
      width:100%;padding:13px;background:#1257d6;color:white;
      border:0;border-radius:8px;font-weight:bold;
    }
    #pp-switch,#pp-close {
      padding:10px;margin-top:10px;border:0;border-radius:7px;
    }
  `;
  document.head.appendChild(style);

  const login = document.createElement("button");
  login.id = "pp-login";
  login.textContent = "Sign in";
  document.body.appendChild(login);

  const panel = document.createElement("div");
  panel.id = "pp-panel";
  panel.innerHTML = `
    <div id="pp-card">
      <button id="pp-close">Close</button>
      <h2 style="color:#1257d6">PipsPower</h2>
      <h3 id="pp-heading">Welcome back</h3>
      <form id="pp-form">
        <input id="pp-email" type="email" placeholder="Email address" required>
        <input id="pp-password" type="password" placeholder="Password (minimum 6 characters)" minlength="6" required>
        <button id="pp-submit" type="submit">Sign in</button>
      </form>
      <button id="pp-switch">Create a new account</button>
      <p id="pp-message"></p>
    </div>
  `;
  document.body.appendChild(panel);

  let signup = false;
  let client = null;

  login.onclick = () => {
    panel.style.display = "flex";
    if (!window.supabase || !window.PIPSPower_SUPABASE_URL || !window.PIPSPower_SUPABASE_KEY) {
      document.getElementById("pp-message").textContent =
        "Account service is not connected yet. Please try again later.";
    }
  };

  document.getElementById("pp-close").onclick = () => {
    panel.style.display = "none";
  };

  document.getElementById("pp-switch").onclick = () => {
    signup = !signup;
    document.getElementById("pp-heading").textContent =
      signup ? "Create your account" : "Welcome back";
    document.getElementById("pp-submit").textContent =
      signup ? "Create account" : "Sign in";
    document.getElementById("pp-switch").textContent =
      signup ? "Already have an account? Sign in" : "Create a new account";
    document.getElementById("pp-message").textContent = "";
  };

  document.getElementById("pp-form").onsubmit = async event => {
    event.preventDefault();

    if (!window.supabase || !window.PIPSPower_SUPABASE_URL || !window.PIPSPower_SUPABASE_KEY) {
      document.getElementById("pp-message").textContent =
        "Supabase connection is not ready. We need to check the configuration.";
      return;
    }

    if (!client) {
      client = window.supabase.createClient(
        window.PIPSPower_SUPABASE_URL,
        window.PIPSPower_SUPABASE_KEY
      );
    }

    const email = document.getElementById("pp-email").value.trim();
    const password = document.getElementById("pp-password").value;
    const message = document.getElementById("pp-message");
    const submit = document.getElementById("pp-submit");

    submit.disabled = true;
    submit.textContent = "Please wait...";

    try {
      const result = signup
        ? await client.auth.signUp({ email, password })
  ? await client.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.origin + window.location.pathname
    }
  })

      if (result.error) throw result.error;

      message.textContent = signup
        ? "Account created. Check your email for confirmation."
        : "You are signed in successfully!";
    } catch (error) {
      message.textContent = error.message;
    }

    submit.disabled = false;
    submit.textContent = signup ? "Create account" : "Sign in";
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupAccounts);
} else {
  setupAccounts();
                          }
