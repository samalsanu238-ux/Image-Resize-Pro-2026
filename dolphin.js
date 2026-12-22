// ============================================
// IMAGE RESIZE PRO
// SUPABASE AUTHENTICATION + IMAGE RESIZER
// ============================================


// 1. SUPABASE CONFIGURATION
// Replace both values with your real project details.

const SUPABASE_URL = "https://rbrphecevncklfapiqbd.supabase.co";

const SUPABASE_KEY = "sb_publishable_AqnJBbdiRfKph-tMyFGxnQ_gB8wmni_";


// Check Supabase configuration
const configReady =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  SUPABASE_KEY.length > 20 &&
  !SUPABASE_KEY.includes("YOUR_");


// Connect to Supabase
let supabaseClient = null;

if (configReady && window.supabase) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );
}


// 2. HTML ELEMENTS

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

const authMessage = document.getElementById("authMessage");

const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");

const switchAuth = document.getElementById("switchAuth");
const switchLabel = document.getElementById("switchLabel");

const logoutBtn = document.getElementById("logoutBtn");
const userEmail = document.getElementById("userEmail");

const signupButtonText =
  document.getElementById("signupButtonText");

const loginButtonText =
  document.getElementById("loginButtonText");

let isSignup = true;
let originalImage = null;
let imageURL = null;
let resizedBlob = null;

let originalWidth = 0;
let originalHeight = 0;


// 3. SHOW MESSAGE

function showAuthMessage(message, type = "error") {
  authMessage.textContent = message;

  authMessage.style.color =
    type === "success" ? "#8ce7b1" : "#ff8585";
}


// 4. CHECK SUPABASE CONNECTION

if (!window.supabase) {
  showAuthMessage(
    "Supabase library did not load. Check your internet connection."
  );
} else if (!configReady) {
  showAuthMessage(
    "Please add your actual Supabase Project URL and publishable key in dolphin.js."
  );
}


// 5. SWITCH BETWEEN SIGNUP AND LOGIN

switchAuth.addEventListener("click", () => {

  isSignup = !isSignup;

  signupForm.classList.toggle("hidden", !isSignup);
  loginForm.classList.toggle("hidden", isSignup);

  authTitle.textContent = isSignup
    ? "Welcome to Image Resize Pro"
    : "Welcome Back";

  authDescription.textContent = isSignup
    ? "Create your free account to get started."
    : "Login to access your image tools.";

  switchLabel.textContent = isSignup
    ? "Already have an account?"
    : "Don't have an account?";

  switchAuth.textContent = isSignup ? "Login" : "Sign Up";

  authMessage.textContent = "";

});


// 6. SIGNUP FUNCTION

signupForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (!supabaseClient) {
    showAuthMessage(
      "Supabase is not configured. Check your URL and publishable key."
    );
    return;
  }

  const name =
    document.getElementById("signupName").value.trim();

  const email =
    document.getElementById("signupEmail").value.trim();

  const password =
    document.getElementById("signupPassword").value;

  // Validate input
  if (!name || !email || password.length < 8) {

    showAuthMessage(
      "Enter your full name, valid email and password of at least 8 characters."
    );

    return;
  }

  const button = signupForm.querySelector(
    'button[type="submit"]'
  );

  button.disabled = true;
  signupButtonText.textContent = "Creating account...";

  showAuthMessage("Please wait while we create your account.", "success");

  try {

    const { data, error } =
      await supabaseClient.auth.signUp({

        email: email,

        password: password,

        options: {
          data: {
            full_name: name
          },

          emailRedirectTo: window.location.origin +
            window.location.pathname
        }

      });

    if (error) {
      showAuthMessage("Signup failed: " + error.message);
      return;
    }

    if (data.session) {

      showAuthMessage(
        "Account created successfully! Opening your dashboard...",
        "success"
      );

      showDashboard(data.session.user);

    } else {

      showAuthMessage(
        "Account created! Please check your email and click the verification link. Then log in.",
        "success"
      );

      // Keep all entered information.
      // Do not reset the form.

    }

  } catch (error) {

    showAuthMessage(
      "Something went wrong: " + error.message
    );

  } finally {

    button.disabled = false;
    signupButtonText.textContent = "Create Account";

  }

});


// 7. LOGIN FUNCTION

loginForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (!supabaseClient) {
    showAuthMessage("Supabase is not configured.");
    return;
  }

  const email =
    document.getElementById("loginEmail").value.trim();

  const password =
    document.getElementById("loginPassword").value;

  const button = loginForm.querySelector(
    'button[type="submit"]'
  );

  button.disabled = true;
  loginButtonText.textContent = "Logging in...";

  showAuthMessage("Checking your account...", "success");

  try {

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({

        email: email,
        password: password

      });

    if (error) {

      showAuthMessage("Login failed: " + error.message);
      return;

    }

    showDashboard(data.user);

  } catch (error) {

    showAuthMessage(
      "Login error: " + error.message
    );

  } finally {

    button.disabled = false;
    loginButtonText.textContent = "Login";

  }

});


// 8. FORGOT PASSWORD

document.getElementById("forgotBtn")
  .addEventListener("click", async () => {

    if (!supabaseClient) {
      showAuthMessage("Supabase is not configured.");
      return;
    }

    const email =
      document.getElementById("loginEmail").value.trim();

    if (!email) {

      showAuthMessage(
        "Please enter your registered email first."
      );

      return;
    }

    showAuthMessage("Sending password reset email...", "success");

    const { error } =
      await supabaseClient.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: window.location.origin +
            window.location.pathname
        }
      );

    if (error) {
      showAuthMessage(error.message);
    } else {
      showAuthMessage(
        "If an account exists, a password reset email will be sent.",
        "success"
      );
    }

  });


// 9. SHOW DASHBOARD

function showDashboard(user) {

  authSection.classList.add("hidden");
  appSection.classList.remove("hidden");

  logoutBtn.classList.remove("hidden");

  userEmail.textContent = user.email || "";

}


// 10. SHOW LOGIN SCREEN

function showLogin() {

  authSection.classList.remove("hidden");
  appSection.classList.add("hidden");

  logoutBtn.classList.add("hidden");

  userEmail.textContent = "";

}


// 11. AUTHENTICATION SESSION

// 11. AUTHENTICATION SESSION

async function checkSession() {
  if (!supabaseClient) {
    showLogin();
    return;
  }

  try {
    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error) throw error;

    if (data.session) {
      showDashboard(data.session.user);
    } else {
      showLogin();
    }

  } catch (error) {
    console.error("Session error:", error);
    showLogin();
  }
}

if (supabaseClient) {
  supabaseClient.auth.onAuthStateChange(
    (event, session) => {
      console.log("Auth event:", event);

      if (session?.user) {
        showDashboard(session.user);
      } else {
        showLogin();
      }
    }
  );

  checkSession();
} else {
  showLogin();
}
// 12. LOGOUT

logoutBtn.addEventListener("click", async () => {

  if (!supabaseClient) return;

  logoutBtn.disabled = true;

  const { error } =
    await supabaseClient.auth.signOut();

  logoutBtn.disabled = false;

  if (error) {
    alert("Logout failed: " + error.message);
  } else {
    showLogin();
  }

});


// ============================================
// IMAGE RESIZER
// ============================================


// 13. IMAGE ELEMENTS

const imageInput = document.getElementById("imageInput");

const dropArea = document.getElementById("dropArea");

const workspace = document.getElementById("workspace");

const preview = document.getElementById("preview");

const widthInput = document.getElementById("widthInput");

const heightInput = document.getElementById("heightInput");

const ratioCheck = document.getElementById("ratioCheck");

const formatInput = document.getElementById("formatInput");

const qualityInput = document.getElementById("qualityInput");

const qualityValue = document.getElementById("qualityValue");

const downloadBtn = document.getElementById("downloadBtn");

const toolMessage = document.getElementById("toolMessage");


// 14. LOAD IMAGE

function loadImage(file) {

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif"
  ];

  if (!allowedTypes.includes(file.type)) {

    alert("Please upload JPG, PNG, WebP or GIF.");
    return;

  }

  if (file.size > 20 * 1024 * 1024) {

    alert("Image must be smaller than 20 MB.");
    return;

  }

  if (imageURL) {
    URL.revokeObjectURL(imageURL);
  }

  resizedBlob = null;

  downloadBtn.classList.add("hidden");

  imageURL = URL.createObjectURL(file);

  const img = new Image();

  img.onload = () => {

    originalImage = img;

    originalWidth = img.naturalWidth;
    originalHeight = img.naturalHeight;

    widthInput.value = originalWidth;
    heightInput.value = originalHeight;

    preview.src = imageURL;

    document.getElementById("imageInfo").textContent =
      `${originalWidth} × ${originalHeight} pixels | ` +
      `${(file.size / 1024).toFixed(2)} KB`;

    dropArea.classList.add("hidden");

    workspace.classList.remove("hidden");

    toolMessage.textContent =
      "Image loaded successfully. Set your dimensions.";

  };

  img.onerror = () => {

    URL.revokeObjectURL(imageURL);
    imageURL = null;

    alert("Unable to open this image.");

  };

  img.src = imageURL;

}


// 15. FILE UPLOAD

imageInput.addEventListener("change", (event) => {

  loadImage(event.target.files[0]);

});


// 16. DRAG AND DROP

["dragenter", "dragover"].forEach(type => {

  dropArea.addEventListener(type, event => {

    event.preventDefault();
    dropArea.classList.add("dragging");

  });

});

["dragleave", "drop"].forEach(type => {

  dropArea.addEventListener(type, event => {

    event.preventDefault();
    dropArea.classList.remove("dragging");

  });

});

dropArea.addEventListener("drop", event => {

  loadImage(event.dataTransfer.files[0]);

});


// 17. MAINTAIN ASPECT RATIO

widthInput.addEventListener("input", () => {

  if (ratioCheck.checked && originalImage) {

    const width = Number(widthInput.value);

    if (width > 0) {

      heightInput.value = Math.round(
        width * originalHeight / originalWidth
      );

    }

  }

});


heightInput.addEventListener("input", () => {

  if (ratioCheck.checked && originalImage) {

    const height = Number(heightInput.value);

    if (height > 0) {

      widthInput.value = Math.round(
        height * originalWidth / originalHeight
      );

    }

  }

});


// 18. IMAGE QUALITY

qualityInput.addEventListener("input", () => {

  qualityValue.textContent =
    qualityInput.value + "%";

});


// 19. RESIZE IMAGE

document.getElementById("resizeBtn")
  .addEventListener("click", () => {

    if (!originalImage) return;

    const width = Number(widthInput.value);
    const height = Number(heightInput.value);

    if (
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width < 1 ||
      height < 1 ||
      width > 10000 ||
      height > 10000
    ) {

      toolMessage.textContent =
        "Enter valid dimensions between 1 and 10,000 pixels.";

      return;

    }

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      toolMessage.textContent =
        "Your browser could not create an image canvas.";
      return;
    }

    // White background for JPG
    if (formatInput.value === "image/jpeg") {

      context.fillStyle = "#ffffff";

      context.fillRect(0, 0, width, height);

    }

    context.drawImage(
      originalImage,
      0,
      0,
      width,
      height
    );

    const quality =
      Number(qualityInput.value) / 100;

    const requestedFormat = formatInput.value;

    canvas.toBlob(blob => {

      if (!blob) {

        toolMessage.textContent =
          "Image conversion failed.";

        return;

      }

      // Verify the actual exported format.
      if (blob.type !== requestedFormat) {

        toolMessage.textContent =
          "This format is not supported by your browser.";

        return;

      }

      resizedBlob = blob;

      downloadBtn.classList.remove("hidden");

      toolMessage.textContent =
        `Image resized successfully! New file size: ` +
        `${(blob.size / 1024).toFixed(2)} KB`;

    }, requestedFormat, quality);

  });


// 20. DOWNLOAD IMAGE

downloadBtn.addEventListener("click", () => {

  if (!resizedBlob) return;

  const extensions = {

    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp"

  };

  const extension = extensions[formatInput.value];

  const downloadURL =
    URL.createObjectURL(resizedBlob);

  const link = document.createElement("a");

  link.href = downloadURL;

  link.download = `resized-image.${extension}`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => {

    URL.revokeObjectURL(downloadURL);

  }, 1000);

});

// ============================================
// TARGET KB CONVERTER
// Add this at the bottom of dolphin.js
// ============================================

const targetSizeKB = document.getElementById("targetSizeKB");
const compressBtn = document.getElementById("compressBtn");
const compressionMessage =
  document.getElementById("compressionMessage");

compressBtn.addEventListener("click", async () => {

  if (!originalImage) {
    compressionMessage.textContent = "Please upload an image first.";
    return;
  }

  const targetKB = Number(targetSizeKB.value);

  if (!targetKB || targetKB < 10) {
    compressionMessage.textContent =
      "Please enter a target size of at least 10 KB.";
    return;
  }

  const format = formatInput.value;

  if (format === "image/png") {
    compressionMessage.textContent =
      "For target KB compression, select JPG or WebP format.";
    return;
  }

  compressBtn.disabled = true;
  compressionMessage.textContent = "Compressing image...";

  try {

    const targetBytes = targetKB * 1024;

    let width = originalWidth;
    let height = originalHeight;
    let bestBlob = null;

    // Try reducing quality first, then dimensions.
    for (let dimensionAttempt = 0;
         dimensionAttempt < 12;
         dimensionAttempt++) {

      let smallestBlob = null;
      let low = 0.05;
      let high = 1;

      // Binary search for the highest quality
      // that meets the target size.
      for (let i = 0; i < 9; i++) {

        const quality = (low + high) / 2;

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");

        if (!ctx) {
          throw new Error("Could not create image canvas.");
        }

        if (format === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(originalImage, 0, 0, width, height);

        const blob = await new Promise(resolve => {
          canvas.toBlob(resolve, format, quality);
        });

        if (!blob || blob.type !== format) {
          throw new Error("Image format is not supported.");
        }

        if (!smallestBlob || blob.size < smallestBlob.size) {
          smallestBlob = blob;
        }

        if (blob.size <= targetBytes) {
          bestBlob = blob;
          low = quality;
        } else {
          high = quality;
        }
      }

      if (bestBlob) break;

      // If quality is not enough, reduce dimensions.
      bestBlob = null;

      if (smallestBlob) {
        bestBlob = smallestBlob;
      }

      width = Math.max(1, Math.floor(width * 0.85));
      height = Math.max(1, Math.floor(height * 0.85));

    }

    if (!bestBlob || bestBlob.size > targetBytes) {
      throw new Error(
        "Could not reach this target size. Try a larger KB value."
      );
    }

    // Save the compressed image for download.
    resizedBlob = bestBlob;

    const extension =
      format === "image/jpeg" ? "jpg" : "webp";

    const downloadURL = URL.createObjectURL(bestBlob);

    const link = document.createElement("a");
    link.href = downloadURL;
    link.download = `compressed-image.${extension}`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(downloadURL);
    }, 1000);

    compressionMessage.textContent =
      `Success! Downloaded image: ` +
      `${(bestBlob.size / 1024).toFixed(2)} KB`;

  } catch (error) {

    compressionMessage.textContent = error.message;

  } finally {

    compressBtn.disabled = false;

  }

});


// 21. RESET IMAGE

document.getElementById("resetBtn")
  .addEventListener("click", () => {

    if (imageURL) {
      URL.revokeObjectURL(imageURL);
    }

    imageURL = null;

    originalImage = null;

    resizedBlob = null;

    originalWidth = 0;
    originalHeight = 0;

    imageInput.value = "";

    preview.removeAttribute("src");

    workspace.classList.add("hidden");

    dropArea.classList.remove("hidden");

    downloadBtn.classList.add("hidden");

    toolMessage.textContent = "";

  });