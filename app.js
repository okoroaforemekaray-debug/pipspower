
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

  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === "page-" + name);
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === name);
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
    el.className = "toast";
    document.body.appendChild(el);
  }

  el.textContent = message;
  el.classList.add("show");

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 2600);
}

document.addEventListener("click", event => {
  const pageBtn = event.target.closest("[data-page]");

  if (pageBtn) {
    showPage(pageBtn.dataset.page);
    return;
  }

  const course = event.target.closest("[data-course]");
  if (course) {
    toast(course.dataset.course + " lessons will be added soon.");
  }

  const filter = event.target.closest(".filter");
  if (filter) {
    document.querySelectorAll(".filter").forEach(item => {
      item.classList.remove("active");
    });

    filter.classList.add("active");
    toast("News categories will connect to live sources soon.");
  }
});

// PipsPower account system
function setupAccounts() {
  if (!window.supabase || !window.PIPSPower_SUPABASE_URL ||
      !window.PIPSPower_SUPABASE_KEY) {
    toast("Account service could not load. Please check configuration.");
    return;
  }

  const client = window.supabase.createClient(
    window.PIPSPower_SUPABASE_URL,
    window.PIPSPower_SUPABASE_KEY
  );

  const style = document.createElement("style");
  style.textContent = `
    #pp-account-button {
      position: fixed; right: 18px; bottom: 20px; z-index: 900;
      background: #1257d6; color: white; border: 0;
      border-radius: 30px; padding: 14px 20px;
      font-weight: bold; cursor: pointer;
      box-shadow: 0 4px 15px #0003;
    }
    #pp-account-panel {
      display: none; position: fixed; inset: 0; z-index: 1000;
      background: #0008; align-items: center; justify-content: center;
      padding: 18px;
    }
    #pp-account-card {
      background: white; color: #172033; width: 100%;
      max-width: 390px; padding: 25px; border-radius: 18px;
      box-sizing: border-box; font-family: Arial, sans-serif;
    }
    #pp-account-card input {
      display: block; width: 100%; box-sizing: border-box;
      padding: 13px; margin: 12px 0; border: 1px solid #ddd;
      border-radius: 8px; font-size: 15px;
    }
    #pp-account-card button {
      padding: 12px; border: 0; border-radius: 8px;
      cursor: pointer; font-weight: bold;
    }
    #pp-auth-submit {
      width: 100%; background: #1257d6; color: white;
    }
    #pp-auth-switch {
      background: none; color: #1257d6; margin-top: 10px;
    }
    #pp-auth-close {
      float: right; background: #eee;
    }
    #pp-auth-message {
      font-size: 13px; line-height: 1.5; overflow-wrap: anywhere;
    }
  `;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "pp-account-button";
  button.textContent = "Sign in";
  document.body.appendChild(button);

  const panel = document.createElement("div");
  panel.id = "pp-account-panel";
  panel.innerHTML = `
    <div id="pp-account-card">
      <button id="pp-auth-close">Close</button>
      <h2 style="color:#1257d6">PipsPower</h2>
      <h3 id="pp-auth-heading">Welcome back</h3>
      <p id="pp-auth-description">Sign in to your account.</p>
      <form id="pp-auth-form">
        <input id="pp-auth-email" type="email"
          placeholder="Email address" required>
        <input id="pp-auth-password" type="password"
          placeholder="Password (at least 6 characters)"
          minlength="6" required>
        <button id="pp-auth-submit" type="submit">Sign in</button>
      </form>
      <button id="pp-auth-switch">Create a new account</button>
      <p id="pp-auth-message"></p>
    </div>
  `;
  document.body.appendChild(panel);

  let isSignup = false;

  const heading = document.getElementById("pp-auth-heading");
  const description = document.getElementById("pp-auth-description");
  const submit = document.getElementById("pp-auth-submit");
  const switchButton = document.getElementById("pp-auth-switch");
  const message = document.getElementById("pp-auth-message");

  function updateMode() {
    heading.textContent = isSignup ? "Create your account" : "Welcome back";
    description.textContent = isSignup
      ? "Join PipsPower for free."
      : "Sign in to your account.";
    submit.textContent = isSignup ? "Create account" : "Sign in";
    switchButton.textContent = isSignup
      ? "Already have an account? Sign in"
      : "Create a new account";
    message.textContent = "";
  }

  button.addEventListener("click", () => {
    panel.style.display = "flex";
  });

  document.getElementById("pp-auth-close").addEventListener("click", () => {
    panel.style.display = "none";
  });

  panel.addEventListener("click", event => {
    if (event.target === panel) panel.style.display = "none";
  });

  switchButton.addEventListener("click", () => {
    isSignup = !isSignup;
    updateMode();
  });

  document.getElementById("pp-auth-form").addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("pp-auth-email").value.trim();
    const password = document.getElementById("pp-auth-password").value;

    submit.disabled = true;
    submit.textContent = "Please wait...";
    message.textContent = "";

    try {
      let result;

      if (isSignup) {
        result = await client.auth.signUp({ email, password });
      } else {
        result = await client.auth.signInWithPassword({ email, password });
      }

      if (result.error) throw result.error;

      if (isSignup && !result.data.session) {
        message.textContent =
          "Account created! Check your email for a confirmation link.";
      } else {
        message.textContent = "You are signed in!";
        await refreshAccount();
        setTimeout(() => panel.style.display = "none", 1200);
      }
    } catch (error) {
      message.textContent = error.message || "Something went wrong.";
    } finally {
      submit.disabled = false;
      updateMode();
    }
  });

  async function refreshAccount() {
    const { data } = await client.auth.getUser();
    const user = data.user;

    if (user) {
      button.textContent = "My account";
      description.textContent = "Signed in as " + user.email;
      heading.textContent = "Your PipsPower account";
      submit.style.display = "none";
      document.getElementById("pp-auth-email").style.display = "none";
      document.getElementById("pp-auth-password").style.display = "none";
      switchButton.style.display = "none";
      message.textContent = "You are signed in.";

      let logout = document.getElementById("pp-logout");
      if (!logout) {
        logout = document.createElement("button");
        logout.id = "pp-logout";
        logout.textContent = "Sign out";
        logout.style.cssText =
          "width:100%;background:#e8eef9;color:#1257d6;margin-top:12px";
        document.getElementById("pp-account-card").appendChild(logout);

        logout.addEventListener("click", async () => {
          const { error } = await client.auth.signOut();
          if (error) {
            message.textContent = error.message;
            return;
          }
          panel.style.display = "none";
          restoreLogin();
          toast("You have signed out.");
        });
      }
      logout.style.display = "block";
    } else {
      restoreLogin();
    }
  }

  function restoreLogin() {
    button.textContent = "Sign in";
    heading.textContent = "Welcome back";
    description.textContent = "Sign in to your account.";
    submit.style.display = "block";
    document.getElementById("pp-auth-email").style.display = "block";
    document.getElementById("pp-auth-password").style.display = "block";
    switchButton.style.display = "block";
    const logout = document.getElementById("pp-logout");
    if (logout) logout.style.display = "none";
    isSignup = false;
    updateMode();
  }

  client.auth.onAuthStateChange(() => {
    refreshAccount();
  });

  refreshAccount();
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupAccounts);
} else {
  setupAccounts();
}
