
const pages = ["home", "news", "markets", "learn", "community", "profile"];

const labels = {
  home: "Home",
  news: "Financial News",
  markets: "Markets",
  learn: "Learn",
  community: "Community",
  profile: "Profile"
};

const LAST_PAGE_KEY = "pipspower_last_page";
const PROFILE_PHOTO_KEY = "pipspower_profile_photo";

function getSavedPage() {
  const hashPage = window.location.hash.replace("#", "");

  if (pages.includes(hashPage)) return hashPage;

  try {
    const saved = localStorage.getItem(LAST_PAGE_KEY);
    return pages.includes(saved) ? saved : "home";
  } catch {
    return "home";
  }
}

function showPage(name) {
  if (!pages.includes(name)) name = "home";

  try {
    localStorage.setItem(LAST_PAGE_KEY, name);
  } catch (error) {
    console.log("Could not save current page.");
  }

  if (window.location.hash !== "#" + name) {
    history.replaceState(null, "", "#" + name);
  }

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

  const login = document.getElementById("pp-login");
  if (login) login.hidden = name !== "home";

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

function setupAccounts() {
  if (document.getElementById("pp-login")) return;

  const style = document.createElement("style");

  style.textContent = `
    #pp-login {
      position:fixed !important;
      top:70px !important;
      right:16px !important;
      bottom:auto !important;
      z-index:9999 !important;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      background:#1257d6;
      color:white;
      border:0;
      border-radius:30px;
      padding:9px 16px;
      font-weight:bold;
      font-size:13px;
      white-space:nowrap;
      cursor:pointer;
    }

    #pp-login[hidden] {
      display:none !important;
    }

    #pp-panel {
      display:none;
      position:fixed;
      inset:0;
      background:#0009;
      z-index:10000;
      align-items:center;
      justify-content:center;
      padding:15px;
      overflow-y:auto;
    }

    #pp-card {
      background:white;
      color:#172033;
      padding:23px;
      border-radius:16px;
      width:100%;
      max-width:420px;
      max-height:90vh;
      overflow-y:auto;
      box-sizing:border-box;
      font-family:Arial,sans-serif;
    }

    #pp-card input,
    #pp-card textarea {
      width:100%;
      box-sizing:border-box;
      padding:13px;
      margin:7px 0;
      border:1px solid #ddd;
      border-radius:8px;
      font:14px Arial;
    }

    #pp-card label {
      display:block;
      margin-top:10px;
      font-size:12px;
      font-weight:bold;
      color:#34445e;
    }

    #pp-card textarea {
      min-height:65px;
      resize:vertical;
    }

    .pp-password-wrap {
      position:relative;
      width:100%;
    }

    .pp-password-wrap input {
      padding-right:52px !important;
    }

    .pp-eye {
      position:absolute;
      right:10px;
      top:50%;
      transform:translateY(-50%);
      border:0;
      background:transparent;
      color:#53627b;
      font-size:20px;
      cursor:pointer;
      padding:6px;
      z-index:2;
    }

    #pp-submit {
      width:100%;
      padding:13px;
      background:#1257d6;
      color:white;
      border:0;
      border-radius:8px;
      font-weight:bold;
      margin-top:12px;
      cursor:pointer;
    }

    #pp-switch,#pp-close {
      padding:10px;
      margin-top:10px;
      border:0;
      border-radius:7px;
      cursor:pointer;
    }

    #pp-switch {
      background:#edf4ff;
      color:#1257d6;
    }

    #pp-message {
      font-size:12px;
      line-height:1.5;
      overflow-wrap:anywhere;
    }

    #pp-profile-details {
      margin-top:15px;
      padding:18px;
      background:#f5f8fd;
      border-radius:12px;
      font-size:13px;
      line-height:2;
      color:#53627b;
    }

    #pp-profile-details b {
      color:#17243b;
    }

    #pp-profile-tools {
      margin-top:15px;
      padding:18px;
      background:white;
      border:1px solid #e8edf5;
      border-radius:14px;
    }

    #pp-profile-tools h3 {
      margin:0 0 12px;
      color:#17243b;
    }

    .pp-photo-area {
      display:flex;
      align-items:center;
      gap:16px;
      flex-wrap:wrap;
      margin-bottom:15px;
    }

    .pp-photo-preview {
      width:90px;
      height:90px;
      border-radius:50%;
      background:#eaf1ff;
      color:#155bd5;
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:30px;
      font-weight:bold;
      overflow:hidden;
      border:3px solid #e8edf5;
      flex-shrink:0;
    }

    .pp-photo-preview img {
      width:100%;
      height:100%;
      object-fit:cover;
    }

    .pp-action-button {
      padding:10px 14px;
      background:#155bd5;
      color:white;
      border:0;
      border-radius:8px;
      font-weight:bold;
      cursor:pointer;
    }

    .pp-secondary-button {
      padding:10px 14px;
      background:#edf4ff;
      color:#155bd5;
      border:0;
      border-radius:8px;
      font-weight:bold;
      cursor:pointer;
    }

    #pp-profile-tools input,
    #pp-profile-tools textarea {
      width:100%;
      box-sizing:border-box;
      padding:12px;
      margin:6px 0 12px;
      border:1px solid #dce3ef;
      border-radius:8px;
      font:14px Arial;
    }

    #pp-profile-tools label {
      display:block;
      color:#34445e;
      font-size:12px;
      font-weight:bold;
    }

    #pp-profile-tools textarea {
      min-height:80px;
      resize:vertical;
    }

    #pp-edit-form {
      margin-top:18px;
      padding-top:15px;
      border-top:1px solid #e8edf5;
    }

    .pp-edit-actions {
      display:flex;
      gap:10px;
      flex-wrap:wrap;
    }

    .pp-profile-note {
      font-size:11px;
      color:#758198;
      line-height:1.5;
      margin-top:10px;
    }
  `;

  document.head.appendChild(style);

  const login = document.createElement("button");
  login.id = "pp-login";
  login.type = "button";
  login.textContent = "Sign in";

  const topActions = document.querySelector(".topbar .top-actions");
  const topbar = document.querySelector(".topbar");

  if (topActions) {
    topActions.appendChild(login);
  } else if (topbar) {
    topbar.appendChild(login);
  } else {
    document.body.appendChild(login);
  }

  login.hidden = !document.getElementById("page-home")?.classList.contains("active");

  const panel = document.createElement("div");
  panel.id = "pp-panel";

  panel.innerHTML = `
    <div id="pp-card">
      <button id="pp-close" type="button">Close</button>

      <h2 style="color:#1257d6;margin-top:12px">PipsPower</h2>
      <h3 id="pp-heading">Welcome back</h3>

      <form id="pp-form">
        <div id="pp-signup-fields" hidden>
          <label for="pp-firstname">First name *</label>
          <input id="pp-firstname" type="text"
            placeholder="Enter your first name"
            autocomplete="given-name">

          <label for="pp-lastname">Last name *</label>
          <input id="pp-lastname" type="text"
            placeholder="Enter your last name"
            autocomplete="family-name">

          <label for="pp-username">Username *</label>
          <input id="pp-username" type="text"
            placeholder="Choose a username"
            autocomplete="username">

          <label for="pp-dob">Date of birth *</label>
          <input id="pp-dob" type="date">

          <label for="pp-country">Country (optional)</label>
          <input id="pp-country" type="text"
            placeholder="Your country"
            autocomplete="country-name">

          <label for="pp-bio">Short bio (optional)</label>
          <textarea id="pp-bio"
            placeholder="Tell us a little about yourself"></textarea>
        </div>

        <label for="pp-email">Email address *</label>
        <input id="pp-email" type="email"
          placeholder="Email address"
          autocomplete="email" required>

        <label for="pp-password">Password *</label>
        <div class="pp-password-wrap">
          <input id="pp-password" type="password"
            placeholder="Password (minimum 6 characters)"
            minlength="6" autocomplete="new-password" required>

          <button class="pp-eye" type="button"
            data-password-toggle="pp-password"
            aria-label="Show password"
            aria-pressed="false">👁</button>
        </div>

        <button id="pp-submit" type="submit">Sign in</button>
      </form>

      <button id="pp-switch" type="button">
        Create a new account
      </button>

      <p id="pp-message"></p>
    </div>
  `;

  document.body.appendChild(panel);

  panel.querySelectorAll("[data-password-toggle]").forEach(button => {
    button.addEventListener("click", () => {
      const passwordInput = document.getElementById(
        button.dataset.passwordToggle
      );

      const showing = passwordInput.type === "password";

      passwordInput.type = showing ? "text" : "password";
      button.textContent = showing ? "🙈" : "👁";
      button.setAttribute("aria-label", showing ? "Hide password" : "Show password");
      button.setAttribute("aria-pressed", String(showing));
    });
  });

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

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function getProfilePhoto() {
    try {
      return localStorage.getItem(PROFILE_PHOTO_KEY) || "";
    } catch {
      return "";
    }
  }

  function applyProfilePhoto(photo) {
    const avatar = document.querySelector(".profile-card .profile-avatar");

    if (!avatar) return;

    avatar.innerHTML = "";

    if (photo) {
      const image = document.createElement("img");
      image.src = photo;
      image.alt = "Profile picture";
      image.style.width = "100%";
      image.style.height = "100%";
      image.style.objectFit = "cover";
      image.style.borderRadius = "50%";
      avatar.appendChild(image);
    } else {
      const metadata = currentUser?.user_metadata || {};
      const name = metadata.first_name || metadata.username || currentUser?.email || "G";
      avatar.textContent = name.charAt(0).toUpperCase();
    }
  }

  function createProfileTools() {
    let tools = document.getElementById("pp-profile-tools");

    if (tools) return tools;

    const profile = document.querySelector(".profile-card");
    if (!profile) return null;

    tools = document.createElement("div");
    tools.id = "pp-profile-tools";

    tools.innerHTML = `
      <h3>Profile picture</h3>

      <div class="pp-photo-area">
        <div class="pp-photo-preview" id="pp-photo-preview">G</div>

        <div>
          <input type="file" id="pp-photo-input"
            accept="image/*" hidden>

          <button type="button" class="pp-action-button"
            id="pp-upload-photo">Upload photo</button>

          <button type="button" class="pp-secondary-button"
            id="pp-remove-photo">Remove</button>
        </div>
      </div>

      <p class="pp-profile-note">
        Your photo is currently saved on this device and browser.
      </p>

      <button type="button" class="pp-action-button"
        id="pp-edit-profile">Edit profile</button>

      <form id="pp-edit-form" hidden>
        <label for="pp-edit-firstname">First name</label>
        <input id="pp-edit-firstname" type="text" required>

        <label for="pp-edit-lastname">Last name</label>
        <input id="pp-edit-lastname" type="text" required>

        <label for="pp-edit-username">Username</label>
        <input id="pp-edit-username" type="text" required>

        <label for="pp-edit-dob">Date of birth</label>
        <input id="pp-edit-dob" type="date">

        <label for="pp-edit-country">Country</label>
        <input id="pp-edit-country" type="text">

        <label for="pp-edit-bio">Short bio</label>
        <textarea id="pp-edit-bio"
          placeholder="Tell us a little about yourself"></textarea>

        <div class="pp-edit-actions">
          <button type="submit" class="pp-action-button"
            id="pp-save-profile">Save changes</button>

          <button type="button" class="pp-secondary-button"
            id="pp-cancel-edit">Cancel</button>
        </div>
      </form>
    `;

    const details = document.getElementById("pp-profile-details");

    if (details) {
      details.insertAdjacentElement("afterend", tools);
    } else {
      profile.insertAdjacentElement("afterend", tools);
    }

    const photoInput = tools.querySelector("#pp-photo-input");

    tools.querySelector("#pp-upload-photo").addEventListener("click", () => {
      if (!currentUser) {
        toast("Please sign in before uploading a profile photo.");
        return;
      }

      photoInput.click();
    });

    photoInput.addEventListener("change", async () => {
      const file = photoInput.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        toast("Please select an image.");
        photoInput.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast("Please choose an image smaller than 5 MB.");
        photoInput.value = "";
        return;
      }

      try {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        image.onload = () => {
          const canvas = document.createElement("canvas");
          const size = 320;

          canvas.width = size;
          canvas.height = size;

          const context = canvas.getContext("2d");
          const scale = Math.max(size / image.width, size / image.height);
          const width = image.width * scale;
          const height = image.height * scale;

          context.drawImage(
            image,
            (size - width) / 2,
            (size - height) / 2,
            width,
            height
          );

          const photo = canvas.toDataURL("image/jpeg", 0.78);

          try {
            localStorage.setItem(PROFILE_PHOTO_KEY, photo);
            updateAccountUI(currentUser);
            toast("Profile picture updated.");
          } catch {
            toast("Could not save this picture. Try a smaller image.");
          }

          URL.revokeObjectURL(imageURL);
          photoInput.value = "";
        };

        image.onerror = () => {
          URL.revokeObjectURL(imageURL);
          photoInput.value = "";
          toast("Could not open that image.");
        };

        image.src = imageURL;
      } catch {
        toast("Could not process that image.");
      }
    });

    tools.querySelector("#pp-remove-photo").addEventListener("click", () => {
      try {
        localStorage.removeItem(PROFILE_PHOTO_KEY);
      } catch {}

      updateAccountUI(currentUser);
      toast("Profile picture removed.");
    });

    tools.querySelector("#pp-edit-profile").addEventListener("click", () => {
      if (!currentUser) {
        toast("Please sign in to edit your profile.");
        return;
      }

      const metadata = currentUser.user_metadata || {};

      tools.querySelector("#pp-edit-firstname").value = metadata.first_name || "";
      tools.querySelector("#pp-edit-lastname").value = metadata.last_name || "";
      tools.querySelector("#pp-edit-username").value = metadata.username || "";
      tools.querySelector("#pp-edit-dob").value = metadata.date_of_birth || "";
      tools.querySelector("#pp-edit-country").value = metadata.country || "";
      tools.querySelector("#pp-edit-bio").value = metadata.bio || "";

      tools.querySelector("#pp-edit-form").hidden = false;
    });

    tools.querySelector("#pp-cancel-edit").addEventListener("click", () => {
      tools.querySelector("#pp-edit-form").hidden = true;
    });

    tools.querySelector("#pp-edit-form").addEventListener("submit", async event => {
      event.preventDefault();

      if (!currentUser) {
        toast("Please sign in to edit your profile.");
        return;
      }

      const saveButton = tools.querySelector("#pp-save-profile");
      saveButton.disabled = true;
      saveButton.textContent = "Saving...";

      const metadata = {
        ...(currentUser.user_metadata || {}),
        first_name: tools.querySelector("#pp-edit-firstname").value.trim(),
        last_name: tools.querySelector("#pp-edit-lastname").value.trim(),
        username: tools.querySelector("#pp-edit-username").value.trim(),
        date_of_birth: tools.querySelector("#pp-edit-dob").value,
        country: tools.querySelector("#pp-edit-country").value.trim(),
        bio: tools.querySelector("#pp-edit-bio").value.trim()
      };

      metadata.full_name = [
        metadata.first_name,
        metadata.last_name
      ].filter(Boolean).join(" ");

      try {
        const { data, error } = await getClient().auth.updateUser({
          data: metadata
        });

        if (error) throw error;

        updateAccountUI(data.user || currentUser);
        tools.querySelector("#pp-edit-form").hidden = true;
        toast("Your profile has been updated.");
      } catch (error) {
        toast(error.message || "Could not update your profile.");
      }

      saveButton.disabled = false;
      saveButton.textContent = "Save changes";
    });

    return tools;
  }

  function updateAccountUI(user) {
    currentUser = user || null;

    const metadata = user?.user_metadata || {};

    const firstName = metadata.first_name || "";
    const lastName = metadata.last_name || "";
    const fullName = [firstName, lastName].filter(Boolean).join(" ");

    const username = metadata.username || "";
    const displayName = fullName || username || user?.email || "Guest learner";
    const initial = displayName.charAt(0).toUpperCase();

    login.textContent = user ? "Sign out" : "Sign in";

    const sidebarName = document.querySelector(".user-mini b");
    const sidebarStatus = document.querySelector(".user-mini small");
    const sidebarAvatar = document.querySelector(".user-mini .avatar");

    if (sidebarName) sidebarName.textContent = displayName;
    if (sidebarStatus) sidebarStatus.textContent = user ? "Signed in" : "Preview mode";
    if (sidebarAvatar) sidebarAvatar.textContent = initial;

    const profile = document.querySelector(".profile-card");

    if (profile) {
      const heading = profile.querySelector("h2");
      const description = profile.querySelector("p");
      const badge = profile.querySelector(".pill");

      if (heading) heading.textContent = displayName;

      if (description) {
        description.textContent = user
          ? user.email
          : "Preview account · Not connected to a database";
      }

      if (badge) badge.textContent = user ? "ACCOUNT" : "PREVIEW";

      let details = document.getElementById("pp-profile-details");

      if (!details) {
        details = document.createElement("div");
        details.id = "pp-profile-details";
        profile.insertAdjacentElement("afterend", details);
      }

      if (user) {
        details.innerHTML = `
          <div><b>First name:</b> ${escapeHTML(firstName || "Not provided")}</div>
          <div><b>Last name:</b> ${escapeHTML(lastName || "Not provided")}</div>
          <div><b>Username:</b> ${escapeHTML(username || "Not provided")}</div>
          <div><b>Email:</b> ${escapeHTML(user.email || "")}</div>
          <div><b>Date of birth:</b> ${escapeHTML(metadata.date_of_birth || "Not provided")}</div>
          <div><b>Country:</b> ${escapeHTML(metadata.country || "Not provided")}</div>
          <div><b>Bio:</b> ${escapeHTML(metadata.bio || "No bio added")}</div>
        `;
      } else {
        details.innerHTML = `
          Sign in or create an account to complete your profile.
        `;
      }

      const tools = createProfileTools();

      if (tools) {
        const preview = tools.querySelector("#pp-photo-preview");
        const photo = getProfilePhoto();

        preview.innerHTML = "";

        if (photo) {
          const image = document.createElement("img");
          image.src = photo;
          image.alt = "Profile picture";
          preview.appendChild(image);
        } else {
          preview.textContent = initial;
        }

        applyProfilePhoto(photo);
      }
    }
  }

  function setSignupMode(enabled) {
    signup = enabled;

    document.getElementById("pp-signup-fields").hidden = !signup;

    const heading = document.getElementById("pp-heading");
    const submit = document.getElementById("pp-submit");
    const switchButton = document.getElementById("pp-switch");
    const password = document.getElementById("pp-password");

    heading.textContent = signup ? "Create your account" : "Welcome back";
    submit.textContent = signup ? "Create account" : "Sign in";

    switchButton.textContent = signup
      ? "Already have an account? Sign in"
      : "Create a new account";

    password.autocomplete = signup ? "new-password" : "current-password";

    document.getElementById("pp-firstname").required = signup;
    document.getElementById("pp-lastname").required = signup;
    document.getElementById("pp-username").required = signup;
    document.getElementById("pp-dob").required = signup;

    document.getElementById("pp-message").textContent = "";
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

    setSignupMode(false);
    panel.style.display = "flex";
  });

  document.getElementById("pp-close").addEventListener("click", () => {
    panel.style.display = "none";
  });

  panel.addEventListener("click", event => {
    if (event.target === panel) {
      panel.style.display = "none";
    }
  });

  document.getElementById("pp-switch").addEventListener("click", () => {
    setSignupMode(!signup);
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
        const firstName = document.getElementById("pp-firstname").value.trim();
        const lastName = document.getElementById("pp-lastname").value.trim();
        const username = document.getElementById("pp-username").value.trim();
        const dob = document.getElementById("pp-dob").value;
        const country = document.getElementById("pp-country").value.trim();
        const bio = document.getElementById("pp-bio").value.trim();

        if (!firstName || !lastName || !username || !dob) {
          throw new Error("Please complete all required registration fields.");
        }

        if (new Date(dob) >= new Date(new Date().toDateString())) {
          throw new Error("Please enter a valid date of birth.");
        }

        result = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              first_name: firstName,
              last_name: lastName,
              full_name: firstName + " " + lastName,
              username,
              date_of_birth: dob,
              country,
              bio
            },
            emailRedirectTo:
              window.location.origin + window.location.pathname
          }
        });

        if (result.error) throw result.error;

        if (result.data.session) {
          updateAccountUI(result.data.user);
          panel.style.display = "none";
          toast("Welcome to PipsPower, " + firstName + "!");
        } else {
          message.textContent =
            "Your account has been created! Please check your email to confirm your account before signing in.";
        }

      } else {
        result = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (result.error) throw result.error;

        updateAccountUI(result.data.user);
        panel.style.display = "none";

        const name = result.data.user.user_metadata?.first_name || "back";
        toast("Welcome " + name + " to PipsPower!");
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

function startPipsPower() {
  showPage(getSavedPage());
  setupAccounts();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startPipsPower);
} else {
  startPipsPower();
}
