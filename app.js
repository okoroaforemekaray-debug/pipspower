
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

  document.querySelectorAll("[data-page]").forEach(button => {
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
    document.body.appendChild(el);
  }

  el.textContent = message;
  el.classList.add("show");

  setTimeout(() => el.classList.remove("show"), 3000);
}

// Navigation
document.addEventListener("click", event => {
  const target = event.target;

  if (!(target instanceof Element)) return;

  const pageButton = target.closest("[data-page]");

  if (pageButton) {
    event.preventDefault();
    showPage(pageButton.dataset.page);
    return;
  }

  const course = target.closest("[data-course]");

  if (course) {
    toast(course.dataset.course + " lessons coming soon.");
    return;
  }

  const filter = target.closest(".filter");

  if (filter) {
    document.querySelectorAll(".filter").forEach(item => {
      item.classList.remove("active");
    });

    filter.classList.add("active");
    toast("News categories coming soon.");
  }
});

// Account system
function setupAccounts() {
  if (document.getElementById("pp-login")) return;

  const style = document.createElement("style");

  style.textContent = `
    #pp-login {
      position:static;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      flex-shrink:0;
      margin-left:10px;
      background:#1257d6;
      color:white;
      border:0;
      border-radius:30px;
      padding:10px 18px;
      font-weight:bold;
      font-size:14px;
      white-space:nowrap;
      cursor:pointer;
      z-index:20;
    }

    #pp-login:hover {
      background:#0d45ad;
    }

    #pp-panel {
      display:none;
      position:fixed;
      inset:0;
      background:#0009;
      z-index:10000;
      align-items:center;
      justify-content:center;
      padding:18px;
    }

    #pp-card {
      background:white;
      color:#172033;
      padding:24px;
      border-radius:16px;
      width:100%;
      max-width:380px;
      box-sizing:border-box;
      font-family:Arial;
    }

    #pp-card input {
      width:100%;
      box-sizing:border-box;
      padding:13px;
      margin:9px 0;
      border:1px solid #ddd;
      border-radius:8px;
    }

    #pp-submit {
      width:100%;
      padding:13px;
      background:#1257d6;
      color:white;
      border:0;
      border-radius:8px;
      font-weight:bold;
    }

    #pp-switch,#pp-close {
      padding:10px;
      margin-top:10px;
      border:0;
      border-radius:7px;
      cursor:pointer;
    }

    @media(max-width:600px) {
      #pp-login {
        padding:9px 13px;
        font-size:13px;
        margin-left:6px;
      }
    }
  `;

  document.head.appendChild(style);

  const login = document.createElement("button");
  login.id = "pp-login";
  login.type = "button";
  login.textContent = "Sign in";

  // Place Sign in beside Preview mode
  function placeLoginButton() {
    const elements = Array.from(document.querySelectorAll("body *"));

    const preview = elements.find(element =>
      element.children.length === 0 &&
      element.textContent.trim() === "Preview mode"
    );

    if (preview && preview.parentElement) {
      const holder = preview.parentElement;

      holder.style.display = "flex";
      holder.style.alignItems = "center";
      holder.style.flexWrap = "wrap";
      holder.style.gap = "8px";

      preview.insertAdjacentElement("afterend", login);
      return;
    }

    const topbar = document.querySelector(
      ".topbar, .top-bar, header"
    );

    if (topbar) {
      topbar.appendChild(login);
      topbar.style.display = "flex";
      topbar.style.alignItems = "center";
      topbar.style.flexWrap = "wrap";
    } else {
      document.body.appendChild(login);
    }
  }

  placeLoginButton();

  const panel = document.createElement("div");
  panel.id = "pp-panel";

  panel.innerHTML = `
    <div id="pp-card">
      <button id="pp-close" type="button">Close</button>
      <h2 style="color:#1257d6">PipsPower</h2>
      <h3 id="pp-heading">Welcome back</h3>

      <form id="pp-form">
        <input id="pp-email" type="email"
          placeholder="Email address" required>

        <input id="pp-password" type="password"
          placeholder="Password (minimum 6 characters)"
          minlength="6" required>

        <button id="pp-submit" type="submit">Sign in</button>
      </form>

      <button id="pp-switch" type="button">
        Create a new account
      </button>

      <p id="pp-message"></p>
    </div>
  `;

  document.body.appendChild(panel);

  let signup = false;
  let client = null;
  let currentUser = null;

  function getClient() {
    if (
      !window.supabase ||
      !window.PIPSPower_SUPABASE_URL ||
      !window.PIPSPower_SUPABASE_KEY
    ) {
      throw new Error(
        "Supabase is not ready. Please check your configuration."
      );
    }

    if (!client) {
      client = window.supabase.createClient(
        window.PIPSPower_SUPABASE_URL,
        window.PIPSPower_SUPABASE_KEY
      );
    }

    return client;
  }

  function updateAccountUI(user) {
    currentUser = user || null;

    const email = user ? user.email : "Guest account";
    const initial = user && user.email
      ? user.email.charAt(0).toUpperCase()
      : "G";

    login.textContent = user ? "Sign out" : "Sign in";

    const sidebarName = document.querySelector(".user-mini b");
    const sidebarStatus = document.querySelector(".user-mini small");
    const sidebarAvatar = document.querySelector(".user-mini .avatar");

    if (sidebarName) sidebarName.textContent = email;

    if (sidebarStatus) {
      sidebarStatus.textContent = user ? "Signed in" : "Preview mode";
    }

    if (sidebarAvatar) sidebarAvatar.textContent = initial;

    const profile = document.querySelector(".profile-card");

    if (profile) {
      const heading = profile.querySelector("h2");
      const description = profile.querySelector("p");
      const badge = profile.querySelector(".pill");
      const avatar = profile.querySelector(".profile-avatar");

      if (heading) {
        heading.textContent = user ? email : "Guest learner";
      }

      if (description) {
        description.textContent = user
          ? "Your PipsPower account"
          : "Preview account · Not connected to a database";
      }

      if (badge) badge.textContent = user ? "ACCOUNT" : "PREVIEW";
      if (avatar) avatar.textContent = initial;
    }
  }

  login.addEventListener("click", async () => {
    if (currentUser) {
      try {
        const { error } = await getClient().auth.signOut();

        if (error) throw error;

        updateAccountUI(null);
        panel.style.display = "none";
        toast("You have signed out.");
      } catch (error) {
        toast(error.message);
      }

      return;
    }

    panel.style.display = "flex";
  });

  document.getElementById("pp-close").addEventListener("click", () => {
    panel.style.display = "none";
  });

  document.getElementById("pp-switch").addEventListener("click", () => {
    signup = !signup;

    document.getElementById("pp-heading").textContent =
      signup ? "Create your account" : "Welcome back";

    document.getElementById("pp-submit").textContent =
      signup ? "Create account" : "Sign in";

    document.getElementById("pp-switch").textContent =
      signup
        ? "Already have an account? Sign in"
        : "Create a new account";

    document.getElementById("pp-message").textContent = "";
  });

  document.getElementById("pp-form").addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("pp-email").value.trim();
    const password = document.getElementById("pp-password").value;
    const message = document.getElementById("pp-message");
    const submit = document.getElementById("pp-submit");

    submit.disabled = true;
    submit.textContent = "Please wait...";
    message.textContent = "";

    try {
      const supabase = getClient();
      let result;

      if (signup) {
        result = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              window.location.origin + window.location.pathname
          }
        });
      } else {
        result = await supabase.auth.signInWithPassword({
          email,
          password
        });
      }

      if (result.error) throw result.error;

      if (signup) {
        message.textContent = result.data.session
          ? "Your account has been created successfully!"
          : "Account created. Please check your email for confirmation.";
      } else {
        updateAccountUI(result.data.user);
        panel.style.display = "none";
        toast("Welcome to PipsPower!");
      }

    } catch (error) {
      message.textContent = error.message;
    }

    submit.disabled = false;
    submit.textContent = signup ? "Create account" : "Sign in";
  });

  try {
    const supabase = getClient();

    supabase.auth.getSession().then(({ data, error }) => {
      if (!error) {
        updateAccountUI(data.session ? data.session.user : null);
      }
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      updateAccountUI(session ? session.user : null);
    });

  } catch (error) {
    console.log("PipsPower account setup:", error.message);
  }
}

// Start PipsPower
function startPipsPower() {
  showPage("home");
  setupAccounts();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startPipsPower);
} else {
  startPipsPower();
}
