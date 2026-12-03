// Recipe Box: all page interactivity.
// One file is shared by the three pages, so each section first checks
// that its elements exist on the current page.

// ---------- Dark mode (all pages) ----------

const themeBtn = document.querySelector("#themeBtn");

// Switch data-bs-theme on <html> and update the button text and aria-pressed.
themeBtn.addEventListener("click", () => {
  const root = document.documentElement;
  const goDark = root.getAttribute("data-bs-theme") !== "dark";
  root.setAttribute("data-bs-theme", goDark ? "dark" : "light");
  themeBtn.textContent = goDark ? "Light mode" : "Dark mode";
  themeBtn.setAttribute("aria-pressed", goDark);
});

// ---------- Recipe cards, saving, filter and search (index.html) ----------

const recipeList = document.querySelector("#recipeList");

if (recipeList) {
  const savedCount = document.querySelector("#savedCount");
  const count = document.querySelector("#count");
  const searchBox = document.querySelector("#searchBox");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const savedIds = [];
  let activeCategory = "All";
  let query = "";

  // Turn an array of text into list items.
  function listItems(list) {
    return list.map(text => `<li>${text}</li>`).join("");
  }

  // Return the HTML for the dialog that belongs to one recipe.
  function dialogHTML(recipe) {
    let fullPage = "";
    if (recipe.id === 1) {
      fullPage = `<a class="btn-solid theme-primary" href="detail.html">Full recipe page</a>`;
    }
    return `
      <dialog class="dialog dialog-scrollable" id="recipeDialog${recipe.id}" aria-labelledby="recipeDialogLabel${recipe.id}">
        <div class="dialog-header">
          <h4 class="dialog-title" id="recipeDialogLabel${recipe.id}">${recipe.title}</h4>
          <button type="button" class="btn-close" data-bs-dismiss="dialog" aria-label="Close"></button>
        </div>
        <div class="dialog-body">
          <h5>Ingredients</h5>
          <ul>${listItems(recipe.ingredients)}</ul>
          <h5>Method</h5>
          <ol>${listItems(recipe.steps)}</ol>
          <p class="small">Photo by ${recipe.credit} on Unsplash</p>
        </div>
        <div class="dialog-footer">
          ${fullPage}
          <button type="button" class="btn-solid theme-secondary" data-bs-dismiss="dialog">Close</button>
        </div>
      </dialog>`;
  }

  // Return the HTML for one card. A saved recipe stays marked when redrawn.
  // Only our own data from data.js goes into innerHTML.
  function cardHTML(recipe) {
    const isSaved = savedIds.includes(recipe.id);
    return `
      <div class="col-12 md:col-6 lg:col-4">
        <div class="card h-100">
          <img src="${recipe.image}" class="card-img-top recipe-img" alt="${recipe.alt}">
          <div class="card-body d-flex flex-column">
            <h3 class="card-title h5">${recipe.title}</h3>
            <div class="card-meta">
              <span class="category-tag">${recipe.category}</span>
              <span>${recipe.minutes} min</span>
              <span>Serves ${recipe.servings}</span>
            </div>
            <p>${recipe.description}</p>
            <div class="d-flex gap-2 mt-auto">
              <button type="button" class="btn-outline theme-primary" data-bs-toggle="dialog"
                      data-bs-target="#recipeDialog${recipe.id}" aria-label="Details for ${recipe.title}">Details</button>
              <button type="button" class="btn-solid theme-primary save-btn${isSaved ? " is-saved" : ""}"
                      data-id="${recipe.id}" aria-pressed="${isSaved}">${isSaved ? "Saved" : "Save"}</button>
            </div>
          </div>
        </div>
        ${dialogHTML(recipe)}
      </div>`;
  }

  // Draw a list of recipes and update the result count.
  function renderRecipes(list) {
    if (list.length === 0) {
      recipeList.innerHTML = `<p>No results. Try another search or category.</p>`;
    } else {
      recipeList.innerHTML = list.map(cardHTML).join("");
    }
    count.textContent = `Showing ${list.length} of ${recipes.length} recipes`;
  }

  // Filter by category and search text together, then redraw.
  function update() {
    const shown = recipes.filter(recipe =>
      (activeCategory === "All" || recipe.category === activeCategory) &&
      recipe.title.toLowerCase().includes(query)
    );
    renderRecipes(shown);
  }

  // One listener on the container handles every Save button.
  recipeList.addEventListener("click", event => {
    const btn = event.target.closest(".save-btn");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const isSaved = btn.classList.toggle("is-saved");
    btn.textContent = isSaved ? "Saved" : "Save";
    btn.setAttribute("aria-pressed", isSaved);

    if (isSaved) {
      savedIds.push(id);
    } else {
      savedIds.splice(savedIds.indexOf(id), 1);
    }
    savedCount.textContent = savedIds.length;
  });

  // Category buttons: remember the choice and mark the active button.
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      filterButtons.forEach(b => {
        const isActive = b === btn;
        b.classList.toggle("is-active", isActive);
        b.setAttribute("aria-pressed", isActive);
      });
      update();
    });
  });

  // Live search: runs on every keystroke and ignores capital letters.
  searchBox.addEventListener("input", event => {
    query = event.target.value.toLowerCase();
    update();
  });

  update();
}

// ---------- Read more / Show less (detail.html) ----------

const readMoreBtn = document.querySelector("#readMoreBtn");

if (readMoreBtn) {
  const moreText = document.querySelector("#moreText");

  // Show or hide the extra paragraph and update the button.
  readMoreBtn.addEventListener("click", () => {
    const isHidden = moreText.classList.toggle("d-none");
    readMoreBtn.textContent = isHidden ? "Read more" : "Show less";
    readMoreBtn.setAttribute("aria-expanded", !isHidden);
  });
}

// ---------- Character counter and form validation (contact.html) ----------

const form = document.querySelector("#contactForm");

if (form) {
  const message = document.querySelector("#message");
  const messageCount = document.querySelector("#messageCount");
  const confirmBox = document.querySelector("#confirmBox");

  // Show how many characters are in the message.
  function updateCount() {
    messageCount.textContent = `${message.value.length} / ${message.maxLength} characters`;
  }

  // Show an error message under a field and mark the field as invalid.
  function showError(input, text) {
    input.classList.add("is-invalid");
    document.querySelector(`#${input.id}Feedback`).textContent = text;
  }

  // Remove the error message and the invalid mark from a field.
  function clearError(input) {
    input.classList.remove("is-invalid");
    document.querySelector(`#${input.id}Feedback`).textContent = "";
  }

  // Return a clear message for a required field that is empty.
  function missingMessage(input) {
    if (input.id === "firstName") {
      return "Please enter your first name.";
    } else if (input.id === "lastName") {
      return "Please enter your last name.";
    } else if (input.id === "email") {
      return "Please enter your email address.";
    } else if (input.id === "topic") {
      return "Please choose a topic.";
    } else if (input.id === "message") {
      return "Please write a message.";
    }
    return "Please tick this box so we can contact you.";
  }

  // Check one field. Show a message and return false if it has a problem.
  function checkField(input) {
    clearError(input);
    if (input.validity.valueMissing) {
      showError(input, missingMessage(input));
      return false;
    }
    if (input.validity.typeMismatch) {
      showError(input, "Enter a valid email address, such as name@example.com.");
      return false;
    }
    if (input.validity.tooShort) {
      showError(input, `Please write at least ${input.minLength} characters.`);
      return false;
    }
    return true;
  }

  message.addEventListener("input", updateCount);

  // On submit: stop the reload, check every field, then focus a problem or confirm.
  form.addEventListener("submit", event => {
    event.preventDefault();
    confirmBox.classList.add("d-none");

    let allGood = true;
    form.querySelectorAll("[required]").forEach(field => {
      if (!checkField(field)) allGood = false;
    });

    if (!allGood) {
      form.querySelector(".is-invalid").focus();
      return;
    }

    // textContent (not innerHTML) because the visitor typed the name.
    const firstName = document.querySelector("#firstName");
    confirmBox.textContent = `Thanks, ${firstName.value}! We will reply soon.`;
    confirmBox.classList.remove("d-none");
    form.reset();
    updateCount();
  });

  // Re-check a field that is marked invalid so its message clears once fixed.
  form.addEventListener("input", event => {
    if (event.target.classList.contains("is-invalid")) {
      checkField(event.target);
    }
  });
}
