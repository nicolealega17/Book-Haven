const BOOKS_STORAGE_KEY = "bookHavenBooks";
const SESSIONS_STORAGE_KEY = "bookHavenSessions";

const pageTitles = {
  dashboard: "Dashboard",
  bookshelf: "Digital Bookshelf",
  "reading-room": "Reading Room",
  reading: "Reading Session",
  quotes: "Quote Vault",
  roulette: "TBR Roulette",
  recommendations: "Mood Finder",
  profile: "Reading Profile"
};

let books = loadStorage(BOOKS_STORAGE_KEY);
let sessions = loadStorage(SESSIONS_STORAGE_KEY);

let bookPendingDeletion = null;
let timerInterval = null;
let elapsedSeconds = 0;
let sessionStartedAt = null;
let sessionIsRunning = false;
let sessionIsPaused = false;
let activeReadingBookId = "";

const navigationButtons =
  document.querySelectorAll(".nav-button");

const pages =
  document.querySelectorAll(".page");

const pageTitle =
  document.getElementById("page-title");

const bookModal =
  document.getElementById("book-modal");

const deleteModal =
  document.getElementById("delete-modal");

const finishSessionModal =
  document.getElementById("finish-session-modal");

const addBookButton =
  document.getElementById("add-book-button");

const closeModalButton =
  document.getElementById("close-modal-button");

const cancelBookButton =
  document.getElementById("cancel-book-button");

const bookForm =
  document.getElementById("book-form");

const bookModalTitle =
  document.getElementById("book-modal-title");

const bookSearch =
  document.getElementById("book-search");

const statusFilter =
  document.getElementById("status-filter");

const sortBooks =
  document.getElementById("sort-books");

const bookshelfGrid =
  document.getElementById("bookshelf-grid");

const recentBooks =
  document.getElementById("recent-books");

const currentBookDisplay =
  document.getElementById("current-book-display");

const bookshelfSummaryText =
  document.getElementById("bookshelf-summary-text");

const completedBooksStat =
  document.getElementById("completed-books-stat");

const pagesReadStat =
  document.getElementById("pages-read-stat");

const readingTimeStat =
  document.getElementById("reading-time-stat");

const streakStat =
  document.getElementById("streak-stat");

const dailyPages =
  document.getElementById("daily-pages");

const goalMessage =
  document.getElementById("goal-message");

const goalCircle =
  document.getElementById("goal-circle");

const cancelDeleteButton =
  document.getElementById("cancel-delete-button");

const confirmDeleteButton =
  document.getElementById("confirm-delete-button");

const ambienceButton =
  document.getElementById("ambience-button");

const readingBookSelect =
  document.getElementById("reading-book-select");

const selectedReadingBook =
  document.getElementById("selected-reading-book");

const timerDisplay =
  document.getElementById("timer-display");

const startSessionButton =
  document.getElementById("start-session-button");

const pauseSessionButton =
  document.getElementById("pause-session-button");

const finishSessionButton =
  document.getElementById("finish-session-button");

const sessionStatus =
  document.getElementById("session-status");

const timerHelper =
  document.getElementById("timer-helper");

const todaySessionPages =
  document.getElementById("today-session-pages");

const todaySessionTime =
  document.getElementById("today-session-time");

const todaySessionCount =
  document.getElementById("today-session-count");

const sessionHistory =
  document.getElementById("session-history");

const finishSessionForm =
  document.getElementById("finish-session-form");

const closeFinishSessionButton =
  document.getElementById("close-finish-session-button");

const cancelFinishSessionButton =
  document.getElementById("cancel-finish-session-button");

const sessionStartPage =
  document.getElementById("session-start-page");

const sessionEndPage =
  document.getElementById("session-end-page");

const sessionNote =
  document.getElementById("session-note");

const finishSessionBookName =
  document.getElementById("finish-session-book-name");

const sessionRewardPreview =
  document.getElementById("session-reward-preview");

function loadStorage(key) {
  try {
    const savedValue = localStorage.getItem(key);

    return savedValue
      ? JSON.parse(savedValue)
      : [];
  } catch (error) {
    console.error(
      `Book Haven could not load ${key}.`,
      error
    );

    return [];
  }
}

function saveBooks() {
  localStorage.setItem(
    BOOKS_STORAGE_KEY,
    JSON.stringify(books)
  );
}

function saveSessions() {
  localStorage.setItem(
    SESSIONS_STORAGE_KEY,
    JSON.stringify(sessions)
  );
}

function openPage(pageName) {
  pages.forEach((page) => {
    page.classList.remove("active-page");
  });

  navigationButtons.forEach((button) => {
    button.classList.remove("active");
  });

  const selectedPage =
    document.getElementById(`${pageName}-page`);

  const selectedButton =
    document.querySelector(
      `[data-page="${pageName}"]`
    );

  if (!selectedPage || !selectedButton) {
    return;
  }

  selectedPage.classList.add("active-page");
  selectedButton.classList.add("active");

  pageTitle.textContent = pageTitles[pageName];

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function openBookModal(book = null) {
  bookForm.reset();
  uploadedCoverData = "";
  bookCoverFileInput.value = "";
  showCoverPreview("");
  document.getElementById("book-id").value = "";
  document.getElementById("book-current-page").value = 0;
  document.getElementById("book-status").value =
    "want-to-read";
  document.getElementById("book-rating").value = "0";

  bookModalTitle.textContent = "Add a New Book";

  if (book) {
    bookModalTitle.textContent = "Edit Book";

    document.getElementById("book-id").value =
      book.id;

    document.getElementById("book-title").value =
      book.title;

    document.getElementById("book-author").value =
      book.author;

    document.getElementById("book-genre").value =
      book.genre;

    document.getElementById("book-status").value =
      book.status;

    document.getElementById("book-rating").value =
      book.rating;

    document.getElementById("book-pages").value =
      book.totalPages;

    document.getElementById("book-current-page").value =
      book.currentPage;

      if (
        book.cover &&
        book.cover.startsWith("data:image/")
      ) {
        uploadedCoverData = book.cover;
      
        document.getElementById(
          "book-cover"
        ).value = "";
      
        showCoverPreview(book.cover);
      } else {
        document.getElementById(
          "book-cover"
        ).value = book.cover || "";
      
        showCoverPreview(book.cover || "");
      }

    document.getElementById("book-favorite").checked =
      Boolean(book.favorite);
  }

  bookModal.classList.remove("hidden");
}

function closeBookModal() {
  bookModal.classList.add("hidden");
  bookForm.reset();
}

function openDeleteModal(bookId) {
  bookPendingDeletion = bookId;
  deleteModal.classList.remove("hidden");
}

function closeDeleteModal() {
  bookPendingDeletion = null;
  deleteModal.classList.add("hidden");
}
function cleanCoverImageUrl(value) {
    let url = String(value || "")
      .trim()
      .replace(/^["']|["']$/g, "");
  
    if (!url) {
      return "";
    }
  
    if (url.startsWith("//")) {
      url = `https:${url}`;
    }
  
    if (url.startsWith("http://")) {
      url =
        `https://${url.slice(7)}`;
    }
  
    return url;
  }

  const bookCoverFileInput =
  document.getElementById("book-cover-file");

const coverPreview =
  document.getElementById("cover-preview");

const coverPreviewImage =
  document.getElementById(
    "cover-preview-image"
  );

const removeCoverImageButton =
  document.getElementById(
    "remove-cover-image"
  );

let uploadedCoverData = "";

function cleanCoverImageUrl(value) {
  let url = String(value || "")
    .trim()
    .replace(/^["']|["']$/g, "");

  if (!url) {
    return "";
  }

  if (url.startsWith("//")) {
    return `https:${url}`;
  }

  return url;
}

function resizeCoverImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => {
      reject(
        new Error("The image could not be read.")
      );
    };

    reader.onload = () => {
      const image = new Image();

      image.onerror = () => {
        reject(
          new Error("The selected file is not a valid image.")
        );
      };

      image.onload = () => {
        const canvas =
          document.createElement("canvas");

        const maximumWidth = 600;
        const maximumHeight = 900;

        const scale = Math.min(
          maximumWidth / image.width,
          maximumHeight / image.height,
          1
        );

        canvas.width = Math.round(
          image.width * scale
        );

        canvas.height = Math.round(
          image.height * scale
        );

        const context =
          canvas.getContext("2d");

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(
          canvas.toDataURL(
            "image/jpeg",
            0.82
          )
        );
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

function showCoverPreview(imageSource) {
  if (!imageSource) {
    coverPreview.classList.add("hidden");
    coverPreviewImage.removeAttribute("src");
    return;
  }

  coverPreviewImage.src = imageSource;
  coverPreview.classList.remove("hidden");
}

bookCoverFileInput.addEventListener(
  "change",
  async () => {
    const selectedFile =
      bookCoverFileInput.files[0];

    if (!selectedFile) {
      return;
    }

    try {
      uploadedCoverData =
        await resizeCoverImage(selectedFile);

      document.getElementById(
        "book-cover"
      ).value = "";

      showCoverPreview(
        uploadedCoverData
      );
    } catch (error) {
      alert(error.message);

      bookCoverFileInput.value = "";
      uploadedCoverData = "";
      showCoverPreview("");
    }
  }
);

removeCoverImageButton.addEventListener(
  "click",
  () => {
    uploadedCoverData = "";
    bookCoverFileInput.value = "";
    showCoverPreview("");
  }
);

function createBookFromForm() {
  const title =
    document.getElementById("book-title").value.trim();

  const author =
    document.getElementById("book-author").value.trim();

  const genre =
    document.getElementById("book-genre").value;

  const status =
    document.getElementById("book-status").value;

  const rating = Number(
    document.getElementById("book-rating").value
  );

  const totalPages = Number(
    document.getElementById("book-pages").value
  );

  let currentPage = Number(
    document.getElementById("book-current-page").value
  );

  const pastedCover = cleanCoverImageUrl(
    document.getElementById(
      "book-cover"
    ).value
  );
  
  const cover =
    uploadedCoverData || pastedCover;

  const favorite =
    document.getElementById("book-favorite").checked;

  currentPage = Math.max(0, currentPage);
  currentPage = Math.min(totalPages, currentPage);

  if (status === "completed") {
    currentPage = totalPages;
  }

  return {
    title,
    author,
    genre,
    status,
    rating,
    totalPages,
    currentPage,
    cover,
    favorite
  };
}

function handleBookSubmit(event) {
  event.preventDefault();

  const bookId =
    document.getElementById("book-id").value;

  const formBook = createBookFromForm();

  if (bookId) {
    books = books.map((book) => {
      if (book.id !== bookId) {
        return book;
      }

      return {
        ...book,
        ...formBook
      };
    });
  } else {
    books.unshift({
      id:
        typeof crypto !== "undefined" &&
        crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()),
      ...formBook,
      createdAt: Date.now()
    });
  }

  saveBooks();
  closeBookModal();
  renderEverything();
  openPage("bookshelf");
}

function deleteSelectedBook() {
  if (!bookPendingDeletion) {
    return;
  }

  books = books.filter(
    (book) => book.id !== bookPendingDeletion
  );

  if (activeReadingBookId === bookPendingDeletion) {
    resetTimer();
  }

  saveBooks();
  closeDeleteModal();
  renderEverything();
}

function editBook(bookId) {
  const selectedBook =
    books.find((book) => book.id === bookId);

  if (!selectedBook) {
    return;
  }

  openBookModal(selectedBook);
}

function statusLabel(status) {
  const labels = {
    "want-to-read": "Want to Read",
    "currently-reading": "Currently Reading",
    completed: "Completed",
    paused: "Paused"
  };

  return labels[status] || status;
}

function calculateProgress(book) {
  if (!book.totalPages) {
    return 0;
  }

  return Math.min(
    100,
    Math.round(
      (book.currentPage / book.totalPages) * 100
    )
  );
}

function ratingStars(rating) {
  const value = Number(rating);

  if (!value) {
    return "Not rated";
  }

  return "★".repeat(value) +
    "☆".repeat(5 - value);
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function coverMarkup(book) {
  if (book.cover) {
    return `
      <img
        src="${escapeHTML(book.cover)}"
        alt="${escapeHTML(book.title)} cover"
          loading="lazy"
  referrerpolicy="no-referrer"
        onerror="
          this.style.display='none';
          this.nextElementSibling.style.display='flex';
        "
      >

      <div
        class="generated-cover"
        style="display:none"
      >
        <strong>${escapeHTML(book.title)}</strong>
        <span>${escapeHTML(book.author)}</span>
      </div>
    `;
  }

  return `
    <div class="generated-cover">
      <strong>${escapeHTML(book.title)}</strong>
      <span>${escapeHTML(book.author)}</span>
    </div>
  `;
}

function renderBookshelf() {
  let filteredBooks = [...books];

  const searchText =
    bookSearch.value.trim().toLowerCase();

  const selectedStatus = statusFilter.value;
  const selectedSort = sortBooks.value;

  if (searchText) {
    filteredBooks = filteredBooks.filter((book) => {
      return (
        book.title.toLowerCase().includes(searchText) ||
        book.author.toLowerCase().includes(searchText) ||
        book.genre.toLowerCase().includes(searchText)
      );
    });
  }

  if (selectedStatus !== "all") {
    filteredBooks = filteredBooks.filter(
      (book) => book.status === selectedStatus
    );
  }

  if (selectedSort === "title") {
    filteredBooks.sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  }

  if (selectedSort === "author") {
    filteredBooks.sort((a, b) =>
      a.author.localeCompare(b.author)
    );
  }

  if (selectedSort === "progress") {
    filteredBooks.sort(
      (a, b) =>
        calculateProgress(b) -
        calculateProgress(a)
    );
  }

  if (selectedSort === "newest") {
    filteredBooks.sort(
      (a, b) =>
        Number(b.createdAt || 0) -
        Number(a.createdAt || 0)
    );
  }

  bookshelfSummaryText.textContent =
    books.length === 0
      ? "Your library is ready for its first book."
      : `${books.length} ${
          books.length === 1 ? "book" : "books"
        } saved in your personal collection.`;

  if (filteredBooks.length === 0) {
    bookshelfGrid.innerHTML = `
      <div class="no-results">
        <h3>No books found</h3>
        <p>Try another search or add a new book.</p>
      </div>
    `;

    return;
  }

  bookshelfGrid.innerHTML =
    filteredBooks
      .map((book) => {
        const progress = calculateProgress(book);

        return `
          <article class="book-card">

            <div class="book-cover">

              ${coverMarkup(book)}

              ${
                book.favorite
                  ? `
                    <span
                      class="favorite-badge"
                      title="Favorite"
                    >
                      ♥
                    </span>
                  `
                  : ""
              }

              <span class="book-status-badge">
                ${statusLabel(book.status)}
              </span>

            </div>

            <div class="book-card-content">

              <h4 title="${escapeHTML(book.title)}">
                ${escapeHTML(book.title)}
              </h4>

              <p class="book-author">
                by ${escapeHTML(book.author)}
              </p>

              <div class="book-meta">
                <span>${escapeHTML(book.genre)}</span>
                <span>${ratingStars(book.rating)}</span>
              </div>

              <div class="book-progress">

                <div class="book-progress-details">
                  <span>
                    Page ${book.currentPage}
                    of ${book.totalPages}
                  </span>

                  <span>${progress}%</span>
                </div>

                <div class="progress-track">
                  <div
                    class="progress-fill"
                    style="width:${progress}%"
                  ></div>
                </div>

              </div>

              <div class="book-actions">

                <button
                  class="small-button edit-book-button"
                  data-book-id="${book.id}"
                >
                  Edit
                </button>

                <button
                  class="small-button delete delete-book-button"
                  data-book-id="${book.id}"
                >
                  Delete
                </button>

              </div>

            </div>

          </article>
        `;
      })
      .join("");

  document
    .querySelectorAll(".edit-book-button")
    .forEach((button) => {
      button.addEventListener("click", () => {
        editBook(button.dataset.bookId);
      });
    });

  document
    .querySelectorAll(".delete-book-button")
    .forEach((button) => {
      button.addEventListener("click", () => {
        openDeleteModal(button.dataset.bookId);
      });
    });
}

function renderCurrentBook() {
  const currentBook = books.find(
    (book) => book.status === "currently-reading"
  );

  if (!currentBook) {
    currentBookDisplay.innerHTML = `
      <div class="empty-current-book">

        <div class="empty-book-cover">+</div>

        <div>
          <h4>No current book yet</h4>

          <p>
            Add a book and mark it as
            currently reading.
          </p>

          <button class="primary-button open-add-book">
            Add Your First Book
          </button>
        </div>

      </div>
    `;

    attachOpenBookButtons();
    return;
  }

  const progress = calculateProgress(currentBook);

  currentBookDisplay.innerHTML = `
    <div class="current-book-card">

      <div class="current-book-cover">
        ${coverMarkup(currentBook)}
      </div>

      <div class="current-book-details">

        <p class="eyebrow">
          ${escapeHTML(currentBook.genre)}
        </p>

        <h4>${escapeHTML(currentBook.title)}</h4>

        <p class="current-book-author">
          by ${escapeHTML(currentBook.author)}
        </p>

        <div class="progress-track">
          <div
            class="progress-fill"
            style="width:${progress}%"
          ></div>
        </div>

        <div class="progress-details">
          <span>
            Page ${currentBook.currentPage}
            of ${currentBook.totalPages}
          </span>

          <span>${progress}% complete</span>
        </div>

        <button
          class="primary-button dashboard-read-button"
          style="margin-top:18px"
        >
          Start Reading
        </button>

      </div>

    </div>
  `;

  document
    .querySelector(".dashboard-read-button")
    .addEventListener("click", () => {
      activeReadingBookId = currentBook.id;
      renderReadingBookOptions();
      readingBookSelect.value = currentBook.id;
      renderSelectedReadingBook();
      openPage("reading");
    });
}

function renderRecentBooks() {
  if (books.length === 0) {
    recentBooks.innerHTML = `
      <div class="empty-state">

        <div class="empty-state-icon">⌑</div>

        <h4>Your bookshelf is waiting</h4>

        <p>
          Add your first book to begin
          building your library.
        </p>

        <button class="primary-button open-add-book">
          Add a Book
        </button>

      </div>
    `;

    attachOpenBookButtons();
    return;
  }

  const fiveRecentBooks = [...books]
    .sort(
      (a, b) =>
        Number(b.createdAt || 0) -
        Number(a.createdAt || 0)
    )
    .slice(0, 5);

  recentBooks.innerHTML = `
    <div class="recent-books-grid">

      ${fiveRecentBooks
        .map((book) => {
          return `
            <article class="recent-book">

              <div class="recent-book-cover">
                ${coverMarkup(book)}
              </div>

              <h4>${escapeHTML(book.title)}</h4>
              <p>${escapeHTML(book.author)}</p>

            </article>
          `;
        })
        .join("")}

    </div>
  `;
}

function getTodayKey() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getSessionDateKey(session) {
  const date = new Date(session.createdAt);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTodaySessions() {
  const today = getTodayKey();

  return sessions.filter(
    (session) =>
      getSessionDateKey(session) === today
  );
}

function calculateStreak() {
  if (sessions.length === 0) {
    return 0;
  }

  const uniqueDates = [
    ...new Set(
      sessions.map((session) =>
        getSessionDateKey(session)
      )
    )
  ].sort().reverse();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const latestDate = new Date(
    `${uniqueDates[0]}T00:00:00`
  );

  const differenceFromToday = Math.round(
    (today - latestDate) / 86400000
  );

  if (differenceFromToday > 1) {
    return 0;
  }

  let streak = 1;
  let previousDate = latestDate;

  for (let index = 1; index < uniqueDates.length; index += 1) {
    const currentDate = new Date(
      `${uniqueDates[index]}T00:00:00`
    );

    const difference = Math.round(
      (previousDate - currentDate) / 86400000
    );

    if (difference === 1) {
      streak += 1;
      previousDate = currentDate;
    } else {
      break;
    }
  }

  return streak;
}

function formatReadingTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);

  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

function renderDashboardStats() {
  const completedBooks = books.filter(
    (book) => book.status === "completed"
  );

  const totalPagesRead = sessions.reduce(
    (total, session) =>
      total + Number(session.pagesRead || 0),
    0
  );

  const totalReadingSeconds = sessions.reduce(
    (total, session) =>
      total + Number(session.durationSeconds || 0),
    0
  );

  const streak = calculateStreak();
  const todaySessions = getTodaySessions();

  const pagesToday = todaySessions.reduce(
    (total, session) =>
      total + Number(session.pagesRead || 0),
    0
  );

  completedBooksStat.textContent =
    completedBooks.length;

  pagesReadStat.textContent =
    totalPagesRead.toLocaleString();

  readingTimeStat.textContent =
    formatReadingTime(totalReadingSeconds);

  streakStat.textContent =
    `${streak} ${streak === 1 ? "day" : "days"}`;

  dailyPages.textContent = pagesToday;

  const goalPercentage = Math.min(
    100,
    Math.round((pagesToday / 30) * 100)
  );

  goalCircle.style.background = `
    conic-gradient(
      var(--gold) ${goalPercentage}%,
      rgba(214, 173, 96, 0.1) ${goalPercentage}%
    )
  `;

  if (pagesToday >= 30) {
    goalMessage.textContent =
      "Daily goal complete. Beautiful work!";
  } else if (pagesToday > 0) {
    goalMessage.textContent =
      `${30 - pagesToday} pages left to reach today's goal.`;
  } else {
    goalMessage.textContent =
      "Start a reading session to make progress.";
  }

  updateXP(totalPagesRead);
}

function updateXP(totalPagesRead) {
  const totalXP =
    totalPagesRead * 2 +
    sessions.length * 10;

  const levels = [
    {
      name: "Novice Reader",
      minimum: 0,
      next: 500
    },
    {
      name: "Bookworm",
      minimum: 500,
      next: 1500
    },
    {
      name: "Librarian",
      minimum: 1500,
      next: 3000
    },
    {
      name: "Scholar",
      minimum: 3000,
      next: 6000
    },
    {
      name: "Archivist",
      minimum: 6000,
      next: 10000
    },
    {
      name: "Dragon Scholar",
      minimum: 10000,
      next: 18000
    },
    {
      name: "Grand Archivist",
      minimum: 18000,
      next: 30000
    }
  ];

  let currentLevel = levels[0];

  levels.forEach((level) => {
    if (totalXP >= level.minimum) {
      currentLevel = level;
    }
  });

  const levelRange =
    currentLevel.next - currentLevel.minimum;

  const levelProgress =
    totalXP - currentLevel.minimum;

  const percentage = Math.min(
    100,
    Math.round(
      (levelProgress / levelRange) * 100
    )
  );

  document.getElementById(
    "sidebar-level-name"
  ).textContent = currentLevel.name;

  document.getElementById(
    "sidebar-xp"
  ).textContent =
    `${totalXP.toLocaleString()} / ` +
    `${currentLevel.next.toLocaleString()} XP`;

  document.getElementById(
    "sidebar-level-progress"
  ).style.width = `${percentage}%`;
}

function renderReadingBookOptions() {
  const readingBooks = books.filter(
    (book) => book.status === "currently-reading"
  );

  readingBookSelect.innerHTML = `
    <option value="">
      Select a currently reading book
    </option>

    ${readingBooks
      .map((book) => {
        return `
          <option value="${book.id}">
            ${escapeHTML(book.title)} by
            ${escapeHTML(book.author)}
          </option>
        `;
      })
      .join("")}
  `;

  if (
    activeReadingBookId &&
    readingBooks.some(
      (book) => book.id === activeReadingBookId
    )
  ) {
    readingBookSelect.value = activeReadingBookId;
  } else if (readingBooks.length === 1) {
    activeReadingBookId = readingBooks[0].id;
    readingBookSelect.value = activeReadingBookId;
  } else {
    activeReadingBookId = "";
  }
}

function renderSelectedReadingBook() {
  const book = books.find(
    (item) => item.id === activeReadingBookId
  );

  if (!book) {
    selectedReadingBook.innerHTML = `
      <div class="empty-reading-selection">
        <span>▤</span>

        <h4>Select a book to begin</h4>

        <p>
          Books marked as Currently Reading
          will appear in the list above.
        </p>
      </div>
    `;

    startSessionButton.disabled = true;
    timerHelper.textContent =
      "Select a book before starting your timer.";

    return;
  }

  const progress = calculateProgress(book);

  selectedReadingBook.innerHTML = `
    <div class="reading-book-card">

      <div class="reading-book-cover">
        ${coverMarkup(book)}
      </div>

      <div class="reading-book-info">

        <p class="eyebrow">
          ${escapeHTML(book.genre)}
        </p>

        <h4>${escapeHTML(book.title)}</h4>

        <p>
          by ${escapeHTML(book.author)}
        </p>

        <div class="progress-track">
          <div
            class="progress-fill"
            style="width:${progress}%"
          ></div>
        </div>

        <div class="progress-details">
          <span>
            Page ${book.currentPage}
            of ${book.totalPages}
          </span>

          <span>${progress}% complete</span>
        </div>

      </div>

    </div>
  `;

  startSessionButton.disabled = sessionIsRunning;

  timerHelper.textContent =
    sessionIsRunning
      ? "Your reading time is being recorded."
      : `You will start from page ${book.currentPage}.`;
}

function formatTimer(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(
    (seconds % 3600) / 60
  );
  const remainingSeconds = seconds % 60;

  return [
    hours,
    minutes,
    remainingSeconds
  ]
    .map((value) =>
      String(value).padStart(2, "0")
    )
    .join(":");
}

function updateTimerDisplay() {
  timerDisplay.textContent =
    formatTimer(elapsedSeconds);
}

function startTimerInterval() {
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    elapsedSeconds += 1;
    updateTimerDisplay();
  }, 1000);
}

function startReadingSession() {
  const selectedId = readingBookSelect.value;

  if (!selectedId) {
    return;
  }

  activeReadingBookId = selectedId;

  if (sessionIsPaused) {
    sessionIsPaused = false;
    sessionIsRunning = true;

    startTimerInterval();

    sessionStatus.textContent = "Reading";
    sessionStatus.className =
      "session-status active";

    startSessionButton.disabled = true;
    pauseSessionButton.disabled = false;
    finishSessionButton.disabled = false;

    pauseSessionButton.textContent = "Pause";

    timerHelper.textContent =
      "Your reading time is being recorded.";

    return;
  }

  elapsedSeconds = 0;
  sessionStartedAt = Date.now();
  sessionIsRunning = true;
  sessionIsPaused = false;

  updateTimerDisplay();
  startTimerInterval();

  readingBookSelect.disabled = true;

  startSessionButton.disabled = true;
  pauseSessionButton.disabled = false;
  finishSessionButton.disabled = false;

  pauseSessionButton.textContent = "Pause";

  sessionStatus.textContent = "Reading";
  sessionStatus.className =
    "session-status active";

  timerHelper.textContent =
    "Your reading time is being recorded.";
}

function pauseReadingSession() {
  if (!sessionIsRunning && !sessionIsPaused) {
    return;
  }

  if (sessionIsRunning) {
    clearInterval(timerInterval);

    sessionIsRunning = false;
    sessionIsPaused = true;

    pauseSessionButton.textContent = "Resume";

    sessionStatus.textContent = "Paused";
    sessionStatus.className =
      "session-status paused";

    timerHelper.textContent =
      "Your timer is paused.";

    return;
  }

  sessionIsRunning = true;
  sessionIsPaused = false;

  startTimerInterval();

  pauseSessionButton.textContent = "Pause";

  sessionStatus.textContent = "Reading";
  sessionStatus.className =
    "session-status active";

  timerHelper.textContent =
    "Your reading time is being recorded.";
}

function openFinishSessionModal() {
  const book = books.find(
    (item) => item.id === activeReadingBookId
  );

  if (!book) {
    return;
  }

  if (sessionIsRunning) {
    clearInterval(timerInterval);
    sessionIsRunning = false;
    sessionIsPaused = true;
  }

  sessionStartPage.value = book.currentPage;
  sessionEndPage.value = book.currentPage;
  sessionEndPage.max = book.totalPages;
  sessionNote.value = "";

  finishSessionBookName.textContent =
    `${book.title} has ${book.totalPages} pages.`;

  updateSessionRewardPreview();

  finishSessionModal.classList.remove("hidden");
}

function closeFinishSessionModalAndResume() {
  finishSessionModal.classList.add("hidden");

  if (activeReadingBookId) {
    sessionIsPaused = false;
    sessionIsRunning = true;

    startTimerInterval();

    sessionStatus.textContent = "Reading";
    sessionStatus.className =
      "session-status active";

    pauseSessionButton.textContent = "Pause";
  }
}

function updateSessionRewardPreview() {
  const startPage = Number(
    sessionStartPage.value || 0
  );

  const endPage = Number(
    sessionEndPage.value || 0
  );

  const pagesRead = Math.max(
    0,
    endPage - startPage
  );

  const earnedXP = pagesRead * 2 + 10;

  sessionRewardPreview.textContent =
    `${pagesRead} ${
      pagesRead === 1 ? "page" : "pages"
    } · ${earnedXP} XP`;
}

function saveReadingSession(event) {
  event.preventDefault();

  const book = books.find(
    (item) => item.id === activeReadingBookId
  );

  if (!book) {
    return;
  }

  const startingPage = Number(
    sessionStartPage.value
  );

  let endingPage = Number(
    sessionEndPage.value
  );

  endingPage = Math.max(startingPage, endingPage);
  endingPage = Math.min(book.totalPages, endingPage);

  const pagesRead = endingPage - startingPage;

  const completedBook =
    endingPage >= book.totalPages;

  books = books.map((item) => {
    if (item.id !== book.id) {
      return item;
    }

    return {
      ...item,
      currentPage: endingPage,
      status: completedBook
        ? "completed"
        : item.status
    };
  });

  sessions.unshift({
    id:
      typeof crypto !== "undefined" &&
      crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()),
    bookId: book.id,
    bookTitle: book.title,
    author: book.author,
    startingPage,
    endingPage,
    pagesRead,

    sourceType:
  book.sourceType || "manual",

startPercentage:
  book.sourceType === "epub"
    ? startingPage
    : null,

endPercentage:
  book.sourceType === "epub"
    ? endingPage
    : null,

    durationSeconds: elapsedSeconds,
    note: sessionNote.value.trim(),
    createdAt: Date.now()
  });

  saveBooks();
  saveSessions();

  finishSessionModal.classList.add("hidden");

  resetTimer();
  renderEverything();
  openPage("reading");
}

function resetTimer() {
  clearInterval(timerInterval);

  timerInterval = null;
  elapsedSeconds = 0;
  sessionStartedAt = null;
  sessionIsRunning = false;
  sessionIsPaused = false;

  readingBookSelect.disabled = false;

  startSessionButton.disabled =
    !activeReadingBookId;

  pauseSessionButton.disabled = true;
  finishSessionButton.disabled = true;

  pauseSessionButton.textContent = "Pause";

  sessionStatus.textContent = "Ready";
  sessionStatus.className = "session-status";

  updateTimerDisplay();
  renderSelectedReadingBook();
}

function renderTodaySessionSummary() {
  const todaySessions = getTodaySessions();

  const pagesToday = todaySessions.reduce(
    (total, session) =>
      total + Number(session.pagesRead || 0),
    0
  );

  const secondsToday = todaySessions.reduce(
    (total, session) =>
      total + Number(session.durationSeconds || 0),
    0
  );

  todaySessionPages.textContent = pagesToday;
  todaySessionTime.textContent =
    formatReadingTime(secondsToday);
  todaySessionCount.textContent =
    todaySessions.length;
}

function formatSessionDate(timestamp) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

function renderSessionHistory() {
  if (sessions.length === 0) {
    sessionHistory.innerHTML = `
      <div class="session-history-empty">
        Your completed reading sessions will appear here.
      </div>
    `;

    return;
  }

  sessionHistory.innerHTML = `
    <div class="session-history-list">

      ${sessions
        .slice(0, 10)
        .map((session) => {
          return `
            <article class="session-history-item">

              <div class="session-history-book">
                <h4>
                  ${escapeHTML(session.bookTitle)}
                </h4>

                <p>
                  ${
                    session.note
                      ? escapeHTML(session.note)
                      : formatSessionDate(
                          session.createdAt
                        )
                  }
                </p>
              </div>

              <div class="session-history-detail">
                <span>Pages</span>
                <strong>
                  ${session.startingPage}–${session.endingPage}
                </strong>
              </div>

              <div class="session-history-detail">
                <span>Read</span>
                <strong>
                  ${session.pagesRead}
                  ${
                    session.pagesRead === 1
                      ? "page"
                      : "pages"
                  }
                </strong>
              </div>

              <div class="session-history-detail">
                <span>Time</span>
                <strong>
                  ${formatReadingTime(
                    session.durationSeconds
                  )}
                </strong>
              </div>

            </article>
          `;
        })
        .join("")}

    </div>
  `;
}

function attachOpenBookButtons() {
  document
    .querySelectorAll(".open-add-book")
    .forEach((button) => {
      button.addEventListener("click", () => {
        openBookModal();
      });
    });
}

function renderEverything() {
  renderBookshelf();
  renderCurrentBook();
  renderRecentBooks();
  renderDashboardStats();
  renderReadingBookOptions();
  renderSelectedReadingBook();
  renderTodaySessionSummary();
  renderSessionHistory();
  attachOpenBookButtons();
}

navigationButtons.forEach((button) => {
  button.addEventListener("click", () => {
    openPage(button.dataset.page);
  });
});

document
  .querySelectorAll("[data-go-to]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      openPage(button.dataset.goTo);
    });
  });

addBookButton.addEventListener(
  "click",
  () => openBookModal()
);

closeModalButton.addEventListener(
  "click",
  closeBookModal
);

cancelBookButton.addEventListener(
  "click",
  closeBookModal
);

cancelDeleteButton.addEventListener(
  "click",
  closeDeleteModal
);

confirmDeleteButton.addEventListener(
  "click",
  deleteSelectedBook
);

bookForm.addEventListener(
  "submit",
  handleBookSubmit
);

bookSearch.addEventListener(
  "input",
  renderBookshelf
);

statusFilter.addEventListener(
  "change",
  renderBookshelf
);

sortBooks.addEventListener(
  "change",
  renderBookshelf
);

readingBookSelect.addEventListener(
  "change",
  () => {
    if (sessionIsRunning || sessionIsPaused) {
      return;
    }

    activeReadingBookId =
      readingBookSelect.value;

    renderSelectedReadingBook();
  }
);

startSessionButton.addEventListener(
  "click",
  startReadingSession
);

pauseSessionButton.addEventListener(
  "click",
  pauseReadingSession
);

finishSessionButton.addEventListener(
  "click",
  openFinishSessionModal
);

finishSessionForm.addEventListener(
  "submit",
  saveReadingSession
);

sessionEndPage.addEventListener(
  "input",
  updateSessionRewardPreview
);

closeFinishSessionButton.addEventListener(
  "click",
  closeFinishSessionModalAndResume
);

cancelFinishSessionButton.addEventListener(
  "click",
  closeFinishSessionModalAndResume
);

bookModal.addEventListener(
  "click",
  (event) => {
    if (event.target === bookModal) {
      closeBookModal();
    }
  }
);

deleteModal.addEventListener(
  "click",
  (event) => {
    if (event.target === deleteModal) {
      closeDeleteModal();
    }
  }
);



document.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Escape") {
      closeBookModal();
      closeDeleteModal();

      if (
        !finishSessionModal.classList.contains(
          "hidden"
        )
      ) {
        closeFinishSessionModalAndResume();
      }
    }
  }
);


/* READING PROFILE AND ACHIEVEMENTS */

const readerLevels = [
    {
      name: "Novice Reader",
      minimum: 0,
      next: 500,
      description:
        "Every great reading journey begins with a single page."
    },
    {
      name: "Bookworm",
      minimum: 500,
      next: 1500,
      description:
        "Stories have become part of your regular routine."
    },
    {
      name: "Librarian",
      minimum: 1500,
      next: 3000,
      description:
        "Your growing library holds worlds of knowledge."
    },
    {
      name: "Scholar",
      minimum: 3000,
      next: 6000,
      description:
        "You read with curiosity, focus, and dedication."
    },
    {
      name: "Archivist",
      minimum: 6000,
      next: 10000,
      description:
        "You preserve stories and collect unforgettable journeys."
    },
    {
      name: "Dragon Scholar",
      minimum: 10000,
      next: 18000,
      description:
        "Your reading power has become the stuff of legends."
    },
    {
      name: "Grand Archivist",
      minimum: 18000,
      next: 30000,
      description:
        "You stand among the greatest guardians of stories."
    }
  ];
  
  function getTotalPagesFromSessions() {
    return sessions.reduce(
      (total, session) =>
        total + Number(session.pagesRead || 0),
      0
    );
  }
  
  function getTotalReadingSeconds() {
    return sessions.reduce(
      (total, session) =>
        total + Number(session.durationSeconds || 0),
      0
    );
  }
  
  function getCompletedBooksCount() {
    return books.filter(
      (book) => book.status === "completed"
    ).length;
  }
  
  function getTotalXP() {
    return (
      getTotalPagesFromSessions() * 2 +
      sessions.length * 10
    );
  }
  
  function getCurrentReaderLevel() {
    const totalXP = getTotalXP();
    let currentLevel = readerLevels[0];
  
    readerLevels.forEach((level) => {
      if (totalXP >= level.minimum) {
        currentLevel = level;
      }
    });
  
    return currentLevel;
  }
  
  function getNextReaderLevel(currentLevel) {
    const currentIndex =
      readerLevels.findIndex(
        (level) =>
          level.name === currentLevel.name
      );
  
    return (
      readerLevels[currentIndex + 1] ||
      currentLevel
    );
  }
  
  function getLongestSessionSeconds() {
    if (sessions.length === 0) {
      return 0;
    }
  
    return Math.max(
      ...sessions.map(
        (session) =>
          Number(session.durationSeconds || 0)
      )
    );
  }
  
  function getAveragePagesPerSession() {
    if (sessions.length === 0) {
      return 0;
    }
  
    return Math.round(
      getTotalPagesFromSessions() /
      sessions.length
    );
  }
  
  function getAverageSessionSeconds() {
    if (sessions.length === 0) {
      return 0;
    }
  
    return Math.round(
      getTotalReadingSeconds() /
      sessions.length
    );
  }
  
  function getLongestHistoricalStreak() {
    if (sessions.length === 0) {
      return 0;
    }
  
    const uniqueDates = [
      ...new Set(
        sessions.map((session) =>
          getSessionDateKey(session)
        )
      )
    ].sort();
  
    let longestStreak = 1;
    let currentStreak = 1;
  
    for (
      let index = 1;
      index < uniqueDates.length;
      index += 1
    ) {
      const previousDate = new Date(
        `${uniqueDates[index - 1]}T00:00:00`
      );
  
      const currentDate = new Date(
        `${uniqueDates[index]}T00:00:00`
      );
  
      const difference = Math.round(
        (currentDate - previousDate) /
        86400000
      );
  
      if (difference === 1) {
        currentStreak += 1;
  
        longestStreak = Math.max(
          longestStreak,
          currentStreak
        );
      } else {
        currentStreak = 1;
      }
    }
  
    return longestStreak;
  }
  
  function getMostActiveReadingDay() {
    if (sessions.length === 0) {
      return "No sessions yet";
    }
  
    const dayTotals = {};
  
    sessions.forEach((session) => {
      const dayName =
        new Intl.DateTimeFormat("en-US", {
          weekday: "long"
        }).format(
          new Date(session.createdAt)
        );
  
      dayTotals[dayName] =
        (dayTotals[dayName] || 0) +
        Number(session.durationSeconds || 0);
    });
  
    return Object.entries(dayTotals)
      .sort((a, b) => b[1] - a[1])[0][0];
  }
  
  function getLateNightSessionCount() {
    return sessions.filter((session) => {
      const hour =
        new Date(session.createdAt).getHours();
  
      return hour >= 22 || hour < 5;
    }).length;
  }
  
  function getWeekendSessionCount() {
    return sessions.filter((session) => {
      const day =
        new Date(session.createdAt).getDay();
  
      return day === 0 || day === 6;
    }).length;
  }
  
  function createRankingData(propertyName) {
    const counts = {};
  
    books.forEach((book) => {
      const value =
        String(book[propertyName] || "").trim();
  
      if (!value) {
        return;
      }
  
      counts[value] =
        (counts[value] || 0) + 1;
    });
  
    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count
      }))
      .sort((a, b) => {
        if (b.count !== a.count) {
          return b.count - a.count;
        }
  
        return a.name.localeCompare(b.name);
      })
      .slice(0, 5);
  }
  
  function renderRankingList(items, emptyMessage) {
    if (items.length === 0) {
      return `
        <div class="empty-profile-data">
          ${emptyMessage}
        </div>
      `;
    }
  
    const highestCount =
      Math.max(...items.map((item) => item.count));
  
    return `
      <div class="ranking-list">
  
        ${items
          .map((item, index) => {
            const width = Math.round(
              (item.count / highestCount) * 100
            );
  
            return `
              <div class="ranking-item">
  
                <span class="ranking-number">
                  ${index + 1}
                </span>
  
                <span
                  class="ranking-name"
                  title="${escapeHTML(item.name)}"
                >
                  ${escapeHTML(item.name)}
                </span>
  
                <div class="ranking-track">
                  <div
                    class="ranking-fill"
                    style="width:${width}%"
                  ></div>
                </div>
  
                <span class="ranking-count">
                  ${item.count}
                  ${
                    item.count === 1
                      ? "book"
                      : "books"
                  }
                </span>
  
              </div>
            `;
          })
          .join("")}
  
      </div>
    `;
  }
  
  function getAchievements() {
    const totalBooks = books.length;
    const completedBooks =
      getCompletedBooksCount();
  
    const totalPages =
      getTotalPagesFromSessions();
  
    const totalSeconds =
      getTotalReadingSeconds();
  
    const longestStreak =
      getLongestHistoricalStreak();
  
    const lateNightSessions =
      getLateNightSessionCount();
  
    const weekendSessions =
      getWeekendSessionCount();
  
    return [
      {
        icon: "▤",
        name: "First Chapter",
        description:
          "Add your first book to Book Haven.",
        current: totalBooks,
        target: 1
      },
      {
        icon: "✓",
        name: "Story Finisher",
        description:
          "Complete your first book.",
        current: completedBooks,
        target: 1
      },
      {
        icon: "◇",
        name: "Page Turner",
        description:
          "Read a total of 100 pages.",
        current: totalPages,
        target: 100
      },
      {
        icon: "♨",
        name: "Seven-Day Flame",
        description:
          "Build a seven-day reading streak.",
        current: longestStreak,
        target: 7
      },
      {
        icon: "◷",
        name: "Dedicated Reader",
        description:
          "Complete ten reading sessions.",
        current: sessions.length,
        target: 10
      },
      {
        icon: "☾",
        name: "Midnight Reader",
        description:
          "Complete a session after 10 PM.",
        current: lateNightSessions,
        target: 1
      },
      {
        icon: "☕",
        name: "Weekend Bookworm",
        description:
          "Complete five weekend sessions.",
        current: weekendSessions,
        target: 5
      },
      {
        icon: "★",
        name: "Book Collector",
        description:
          "Add ten books to your library.",
        current: totalBooks,
        target: 10
      },
      {
        icon: "♙",
        name: "Seasoned Reader",
        description:
          "Complete five books.",
        current: completedBooks,
        target: 5
      },
      {
        icon: "∞",
        name: "Thousand Pages",
        description:
          "Read a total of 1,000 pages.",
        current: totalPages,
        target: 1000
      },
      {
        icon: "⌛",
        name: "Ten-Hour Traveler",
        description:
          "Spend ten hours reading.",
        current: totalSeconds,
        target: 36000
      },
      {
        icon: "♛",
        name: "Grand Bookworm",
        description:
          "Complete twenty-five books.",
        current: completedBooks,
        target: 25
      }
    ];
  }
  
  function renderAchievements() {
    const achievements =
      getAchievements();
  
    return achievements
      .map((achievement) => {
        const unlocked =
          achievement.current >=
          achievement.target;
  
        const percentage = Math.min(
          100,
          Math.round(
            (
              achievement.current /
              achievement.target
            ) * 100
          )
        );
  
        let progressText =
          `${achievement.current} / ` +
          `${achievement.target}`;
  
        if (
          achievement.name ===
          "Ten-Hour Traveler"
        ) {
          progressText =
            `${formatReadingTime(
              achievement.current
            )} / 10h`;
        }
  
        return `
          <article
            class="achievement-card ${
              unlocked
                ? "unlocked"
                : "locked"
            }"
          >
  
            <div class="achievement-icon">
              ${achievement.icon}
            </div>
  
            <h4>
              ${achievement.name}
            </h4>
  
            <p>
              ${achievement.description}
            </p>
  
            <span class="achievement-status">
              ${
                unlocked
                  ? "Achievement unlocked"
                  : progressText
              }
            </span>
  
            ${
              unlocked
                ? ""
                : `
                  <div
                    class="achievement-progress-track"
                  >
                    <div
                      class="achievement-progress-fill"
                      style="width:${percentage}%"
                    ></div>
                  </div>
                `
            }
  
          </article>
        `;
      })
      .join("");
  }
  
  function renderProfile() {
    const profilePage =
      document.getElementById("profile-page");
  
    if (!profilePage) {
      return;
    }
  
    const totalXP = getTotalXP();
    const currentLevel =
      getCurrentReaderLevel();
  
    const nextLevel =
      getNextReaderLevel(currentLevel);
  
    const levelRange =
      currentLevel.next -
      currentLevel.minimum;
  
    const levelProgress =
      totalXP -
      currentLevel.minimum;
  
    const levelPercentage = Math.min(
      100,
      Math.max(
        0,
        Math.round(
          (levelProgress / levelRange) *
          100
        )
      )
    );
  
    const completedBooks =
      getCompletedBooksCount();
  
    const totalPages =
      getTotalPagesFromSessions();
  
    const totalReadingSeconds =
      getTotalReadingSeconds();
  
    const currentStreak =
      calculateStreak();
  
    const longestStreak =
      getLongestHistoricalStreak();
  
    const favoriteGenres =
      createRankingData("genre");
  
    const favoriteAuthors =
      createRankingData("author");
  
    profilePage.innerHTML = `
      <div class="profile-hero">
  
        <article class="profile-intro-card">
  
          <div class="profile-intro-content">
  
            <p class="eyebrow">
              Reader level
            </p>
  
            <h3>
              ${currentLevel.name}
            </h3>
  
            <p class="profile-level-description">
              ${currentLevel.description}
            </p>
  
            <div class="profile-xp-row">
  
              <span>
                Level progress
              </span>
  
              <strong>
                ${totalXP.toLocaleString()}
                / ${currentLevel.next.toLocaleString()}
                XP
              </strong>
  
            </div>
  
            <div class="profile-xp-track">
  
              <div
                class="profile-xp-fill"
                style="width:${levelPercentage}%"
              ></div>
  
            </div>
  
            <p class="profile-next-level">
              ${
                currentLevel.name ===
                "Grand Archivist"
                  ? "You have reached the highest reader title."
                  : `${
                      Math.max(
                        0,
                        currentLevel.next -
                        totalXP
                      )
                    } XP until ${nextLevel.name}.`
              }
            </p>
  
          </div>
  
        </article>
  
        <article class="profile-summary-card">
  
          <p class="eyebrow">
            Reading overview
          </p>
  
          <h3>Your Journey</h3>
  
          <div class="profile-summary-item">
            <span>Books in Library</span>
            <strong>${books.length}</strong>
          </div>
  
          <div class="profile-summary-item">
            <span>Completed Books</span>
            <strong>${completedBooks}</strong>
          </div>
  
          <div class="profile-summary-item">
            <span>Current Streak</span>
            <strong>
              ${currentStreak}
              ${
                currentStreak === 1
                  ? "day"
                  : "days"
              }
            </strong>
          </div>
  
          <div class="profile-summary-item">
            <span>Total XP</span>
            <strong>
              ${totalXP.toLocaleString()}
            </strong>
          </div>
  
        </article>
  
      </div>
  
      <div class="profile-stats-grid">
  
        <article class="profile-stat-card">
          <span>◇</span>
          <strong>
            ${totalPages.toLocaleString()}
          </strong>
          <p>Total pages read</p>
        </article>
  
        <article class="profile-stat-card">
          <span>◷</span>
          <strong>
            ${formatReadingTime(
              totalReadingSeconds
            )}
          </strong>
          <p>Total reading time</p>
        </article>
  
        <article class="profile-stat-card">
          <span>♨</span>
          <strong>
            ${longestStreak}
            ${
              longestStreak === 1
                ? "day"
                : "days"
            }
          </strong>
          <p>Longest reading streak</p>
        </article>
  
        <article class="profile-stat-card">
          <span>▤</span>
          <strong>${sessions.length}</strong>
          <p>Completed sessions</p>
        </article>
  
      </div>
  
      <div class="profile-content-grid">
  
        <article class="panel">
  
          <div class="profile-section-title">
  
            <p class="eyebrow">
              Your collection
            </p>
  
            <h3>Favorite Genres</h3>
  
            <p>
              Ranked by the number of books
              in your library.
            </p>
  
          </div>
  
          ${renderRankingList(
            favoriteGenres,
            "Add books to discover your most collected genres."
          )}
  
        </article>
  
        <article class="panel">
  
          <div class="profile-section-title">
  
            <p class="eyebrow">
              Reading patterns
            </p>
  
            <h3>Your Habits</h3>
  
          </div>
  
          <div class="reading-habits-list">
  
            <div class="reading-habit-item">
              <span>Average pages per session</span>
              <strong>
                ${getAveragePagesPerSession()}
                pages
              </strong>
            </div>
  
            <div class="reading-habit-item">
              <span>Average session length</span>
              <strong>
                ${formatReadingTime(
                  getAverageSessionSeconds()
                )}
              </strong>
            </div>
  
            <div class="reading-habit-item">
              <span>Longest session</span>
              <strong>
                ${formatReadingTime(
                  getLongestSessionSeconds()
                )}
              </strong>
            </div>
  
            <div class="reading-habit-item">
              <span>Most active day</span>
              <strong>
                ${getMostActiveReadingDay()}
              </strong>
            </div>
  
            <div class="reading-habit-item">
              <span>Books completed</span>
              <strong>
                ${completedBooks}
              </strong>
            </div>
  
          </div>
  
        </article>
  
      </div>
  
      <div class="profile-content-grid">
  
        <article class="panel">
  
          <div class="profile-section-title">
  
            <p class="eyebrow">
              Writers you return to
            </p>
  
            <h3>Favorite Authors</h3>
  
            <p>
              Ranked by the number of their
              books in your library.
            </p>
  
          </div>
  
          ${renderRankingList(
            favoriteAuthors,
            "Add more books to discover your most-read authors."
          )}
  
        </article>
  
        <article class="panel">
  
          <div class="profile-section-title">
  
            <p class="eyebrow">
              XP rewards
            </p>
  
            <h3>How XP Works</h3>
  
          </div>
  
          <div class="reading-habits-list">
  
            <div class="reading-habit-item">
              <span>Every page read</span>
              <strong>+2 XP</strong>
            </div>
  
            <div class="reading-habit-item">
              <span>Every saved session</span>
              <strong>+10 XP</strong>
            </div>
  
            <div class="reading-habit-item">
              <span>Current total</span>
              <strong>
                ${totalXP.toLocaleString()}
                XP
              </strong>
            </div>
  
            <div class="reading-habit-item">
              <span>Current title</span>
              <strong>
                ${currentLevel.name}
              </strong>
            </div>
  
          </div>
  
        </article>
  
      </div>
  
      <article class="panel achievements-panel">
  
        <div class="profile-section-title">
  
          <p class="eyebrow">
            Reading RPG
          </p>
  
          <h3>Achievement Gallery</h3>
  
          <p>
            Complete reading milestones to
            unlock every badge.
          </p>
  
        </div>
  
        <div class="achievement-grid">
          ${renderAchievements()}
        </div>
  
      </article>
    `;
  }
  
  /*
    This replaces the earlier renderEverything
    function so the profile refreshes whenever
    books or reading sessions change.
  */
  
  function renderEverything() {
    renderBookshelf();
    renderCurrentBook();
    renderRecentBooks();
    renderDashboardStats();
    renderReadingBookOptions();
    renderSelectedReadingBook();
    renderTodaySessionSummary();
    renderSessionHistory();
    renderProfile();
    attachOpenBookButtons();
  }
  
/* QUOTE VAULT */

const QUOTES_STORAGE_KEY = "bookHavenQuotes";

let quotes = loadStorage(QUOTES_STORAGE_KEY);
let quotePendingDeletion = null;

const quoteModal =
  document.getElementById("quote-modal");

const deleteQuoteModal =
  document.getElementById("delete-quote-modal");

const addQuoteButton =
  document.getElementById("add-quote-button");

const closeQuoteModalButton =
  document.getElementById(
    "close-quote-modal-button"
  );

const cancelQuoteButton =
  document.getElementById(
    "cancel-quote-button"
  );

const quoteForm =
  document.getElementById("quote-form");

const quoteModalTitle =
  document.getElementById(
    "quote-modal-title"
  );

const quoteSearch =
  document.getElementById("quote-search");

const quoteBookFilter =
  document.getElementById(
    "quote-book-filter"
  );

const quoteFavoriteFilter =
  document.getElementById(
    "quote-favorite-filter"
  );

const quoteGrid =
  document.getElementById("quote-grid");

const quoteTotalStat =
  document.getElementById(
    "quote-total-stat"
  );

const quoteFavoriteStat =
  document.getElementById(
    "quote-favorite-stat"
  );

const quoteBookStat =
  document.getElementById(
    "quote-book-stat"
  );

const cancelDeleteQuoteButton =
  document.getElementById(
    "cancel-delete-quote-button"
  );

const confirmDeleteQuoteButton =
  document.getElementById(
    "confirm-delete-quote-button"
  );

function saveQuotes() {
  localStorage.setItem(
    QUOTES_STORAGE_KEY,
    JSON.stringify(quotes)
  );
}

function getQuoteBook(quote) {
  return books.find(
    (book) => book.id === quote.bookId
  );
}

function populateQuoteBookOptions() {
  const currentFormValue =
    document.getElementById(
      "quote-book"
    ).value;

  const currentFilterValue =
    quoteBookFilter.value;

  const bookOptions = [...books]
    .sort((a, b) =>
      a.title.localeCompare(b.title)
    )
    .map((book) => {
      return `
        <option value="${book.id}">
          ${escapeHTML(book.title)}
          by ${escapeHTML(book.author)}
        </option>
      `;
    })
    .join("");

  document.getElementById(
    "quote-book"
  ).innerHTML = `
    <option value="">
      Select a book
    </option>

    ${bookOptions}
  `;

  quoteBookFilter.innerHTML = `
    <option value="all">
      All Books
    </option>

    ${bookOptions}
  `;

  if (
    books.some(
      (book) => book.id === currentFormValue
    )
  ) {
    document.getElementById(
      "quote-book"
    ).value = currentFormValue;
  }

  if (
    currentFilterValue === "all" ||
    books.some(
      (book) => book.id === currentFilterValue
    )
  ) {
    quoteBookFilter.value =
      currentFilterValue;
  }
}

function openQuoteModal(quote = null) {
  quoteForm.reset();

  document.getElementById(
    "quote-id"
  ).value = "";

  quoteModalTitle.textContent =
    "Add a Quote";

  populateQuoteBookOptions();

  if (books.length === 0) {
    alert(
      "Add a book to your bookshelf before saving a quote."
    );

    openPage("bookshelf");
    return;
  }

  if (quote) {
    quoteModalTitle.textContent =
      "Edit Quote";

    document.getElementById(
      "quote-id"
    ).value = quote.id;

    document.getElementById(
      "quote-text"
    ).value = quote.text;

    document.getElementById(
      "quote-book"
    ).value = quote.bookId;

    document.getElementById(
      "quote-page"
    ).value = quote.page || "";

    document.getElementById(
      "quote-tags"
    ).value =
      Array.isArray(quote.tags)
        ? quote.tags.join(", ")
        : "";

    document.getElementById(
      "quote-favorite"
    ).checked =
      Boolean(quote.favorite);
  }

  quoteModal.classList.remove("hidden");
}

function closeQuoteModal() {
  quoteModal.classList.add("hidden");
  quoteForm.reset();
}

function handleQuoteSubmit(event) {
  event.preventDefault();

  const quoteId =
    document.getElementById(
      "quote-id"
    ).value;

  const text =
    document.getElementById(
      "quote-text"
    ).value.trim();

  const bookId =
    document.getElementById(
      "quote-book"
    ).value;

  const pageValue =
    document.getElementById(
      "quote-page"
    ).value;

  const tags = document
    .getElementById("quote-tags")
    .value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const favorite =
    document.getElementById(
      "quote-favorite"
    ).checked;

  if (!text || !bookId) {
    return;
  }

  const quoteData = {
    text,
    bookId,
    page: pageValue
      ? Number(pageValue)
      : null,
    tags,
    favorite
  };

  if (quoteId) {
    quotes = quotes.map((quote) => {
      if (quote.id !== quoteId) {
        return quote;
      }

      return {
        ...quote,
        ...quoteData,
        updatedAt: Date.now()
      };
    });
  } else {
    quotes.unshift({
      id:
        typeof crypto !== "undefined" &&
        crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()),
      ...quoteData,
      createdAt: Date.now()
    });
  }

  saveQuotes();
  closeQuoteModal();
  renderQuoteVault();
}

function editQuote(quoteId) {
  const selectedQuote =
    quotes.find(
      (quote) => quote.id === quoteId
    );

  if (!selectedQuote) {
    return;
  }

  openQuoteModal(selectedQuote);
}

function toggleQuoteFavorite(quoteId) {
  quotes = quotes.map((quote) => {
    if (quote.id !== quoteId) {
      return quote;
    }

    return {
      ...quote,
      favorite: !quote.favorite
    };
  });

  saveQuotes();
  renderQuoteVault();
}

function openDeleteQuoteModal(quoteId) {
  quotePendingDeletion = quoteId;

  deleteQuoteModal.classList.remove(
    "hidden"
  );
}

function closeDeleteQuoteModal() {
  quotePendingDeletion = null;

  deleteQuoteModal.classList.add(
    "hidden"
  );
}

function deleteSelectedQuote() {
  if (!quotePendingDeletion) {
    return;
  }

  quotes = quotes.filter(
    (quote) =>
      quote.id !== quotePendingDeletion
  );

  saveQuotes();
  closeDeleteQuoteModal();
  renderQuoteVault();
}

function renderQuoteStats() {
  const favoriteCount =
    quotes.filter(
      (quote) => quote.favorite
    ).length;

  const quotedBookCount =
    new Set(
      quotes.map((quote) => quote.bookId)
    ).size;

  quoteTotalStat.textContent =
    quotes.length;

  quoteFavoriteStat.textContent =
    favoriteCount;

  quoteBookStat.textContent =
    quotedBookCount;
}

function renderQuoteVault() {
  if (!quoteGrid) {
    return;
  }

  populateQuoteBookOptions();
  renderQuoteStats();

  let filteredQuotes = [...quotes];

  const searchText =
    quoteSearch.value
      .trim()
      .toLowerCase();

  const selectedBook =
    quoteBookFilter.value;

  const favoriteFilter =
    quoteFavoriteFilter.value;

  if (selectedBook !== "all") {
    filteredQuotes =
      filteredQuotes.filter(
        (quote) =>
          quote.bookId === selectedBook
      );
  }

  if (favoriteFilter === "favorites") {
    filteredQuotes =
      filteredQuotes.filter(
        (quote) => quote.favorite
      );
  }

  if (searchText) {
    filteredQuotes =
      filteredQuotes.filter((quote) => {
        const book =
          getQuoteBook(quote);

        const searchableText = [
          quote.text,
          book?.title || "",
          book?.author || "",
          ...(quote.tags || [])
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(
          searchText
        );
      });
  }

  filteredQuotes.sort(
    (a, b) =>
      Number(b.createdAt || 0) -
      Number(a.createdAt || 0)
  );

  if (filteredQuotes.length === 0) {
    const hasQuotes = quotes.length > 0;

    quoteGrid.innerHTML = `
      <div class="quote-empty-state">

        <span>❝</span>

        <h4>
          ${
            hasQuotes
              ? "No matching quotes"
              : "Your vault is empty"
          }
        </h4>

        <p>
          ${
            hasQuotes
              ? "Try changing your search or filters."
              : "Save your first memorable passage from one of the books in your library."
          }
        </p>

        ${
          hasQuotes
            ? ""
            : `
              <button
                class="primary-button"
                id="empty-add-quote-button"
                type="button"
              >
                Add Your First Quote
              </button>
            `
        }

      </div>
    `;

    const emptyAddButton =
      document.getElementById(
        "empty-add-quote-button"
      );

    if (emptyAddButton) {
      emptyAddButton.addEventListener(
        "click",
        () => openQuoteModal()
      );
    }

    return;
  }

  quoteGrid.innerHTML =
    filteredQuotes
      .map((quote) => {
        const book =
          getQuoteBook(quote);

        const bookTitle =
          book?.title ||
          "Book no longer available";

        const author =
          book?.author ||
          "Unknown author";

        return `
          <article
            class="quote-card ${
              quote.favorite
                ? "favorite"
                : ""
            }"
          >

            <div class="quote-mark">
              “
            </div>

            <blockquote>
              ${escapeHTML(quote.text)}
            </blockquote>

            <div class="quote-source">

              <strong>
                ${escapeHTML(bookTitle)}
              </strong>

              <p>
                ${escapeHTML(author)}
                ${
                  quote.page
                    ? ` · Page ${quote.page}`
                    : ""
                }
              </p>

              ${
                quote.tags &&
                quote.tags.length > 0
                  ? `
                    <div class="quote-tags">

                      ${quote.tags
                        .map((tag) => {
                          return `
                            <span class="quote-tag">
                              ${escapeHTML(tag)}
                            </span>
                          `;
                        })
                        .join("")}

                    </div>
                  `
                  : ""
              }

            </div>

            <div class="quote-card-actions">

              <button
                class="quote-favorite-button ${
                  quote.favorite
                    ? "active"
                    : ""
                }"
                data-quote-id="${quote.id}"
                title="Favorite"
                type="button"
              >
                ♥
              </button>

              <button
                class="small-button edit-quote-button"
                data-quote-id="${quote.id}"
                type="button"
              >
                Edit
              </button>

              <button
                class="small-button delete delete-quote-button"
                data-quote-id="${quote.id}"
                type="button"
              >
                Delete
              </button>

            </div>

          </article>
        `;
      })
      .join("");

  document
    .querySelectorAll(
      ".quote-favorite-button"
    )
    .forEach((button) => {
      button.addEventListener(
        "click",
        () => {
          toggleQuoteFavorite(
            button.dataset.quoteId
          );
        }
      );
    });

  document
    .querySelectorAll(
      ".edit-quote-button"
    )
    .forEach((button) => {
      button.addEventListener(
        "click",
        () => {
          editQuote(
            button.dataset.quoteId
          );
        }
      );
    });

  document
    .querySelectorAll(
      ".delete-quote-button"
    )
    .forEach((button) => {
      button.addEventListener(
        "click",
        () => {
          openDeleteQuoteModal(
            button.dataset.quoteId
          );
        }
      );
    });
}

/*
  Replace the latest renderEverything
  function so quote filters and book
  options refresh when books change.
*/

function renderEverything() {
  renderBookshelf();
  renderCurrentBook();
  renderRecentBooks();
  renderDashboardStats();
  renderReadingBookOptions();
  renderSelectedReadingBook();
  renderTodaySessionSummary();
  renderSessionHistory();
  renderProfile();
  renderQuoteVault();
  attachOpenBookButtons();
}

addQuoteButton.addEventListener(
  "click",
  () => openQuoteModal()
);

closeQuoteModalButton.addEventListener(
  "click",
  closeQuoteModal
);

cancelQuoteButton.addEventListener(
  "click",
  closeQuoteModal
);

quoteForm.addEventListener(
  "submit",
  handleQuoteSubmit
);

quoteSearch.addEventListener(
  "input",
  renderQuoteVault
);

quoteBookFilter.addEventListener(
  "change",
  renderQuoteVault
);

quoteFavoriteFilter.addEventListener(
  "change",
  renderQuoteVault
);

cancelDeleteQuoteButton.addEventListener(
  "click",
  closeDeleteQuoteModal
);

confirmDeleteQuoteButton.addEventListener(
  "click",
  deleteSelectedQuote
);

quoteModal.addEventListener(
  "click",
  (event) => {
    if (event.target === quoteModal) {
      closeQuoteModal();
    }
  }
);

deleteQuoteModal.addEventListener(
  "click",
  (event) => {
    if (event.target === deleteQuoteModal) {
      closeDeleteQuoteModal();
    }
  }
);

document.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Escape") {
      closeQuoteModal();
      closeDeleteQuoteModal();
    }
  }
);



/* TBR ROULETTE */

let selectedRouletteBookId = null;
let rouletteIsSpinning = false;
let rouletteAnimationInterval = null;

const rouletteBookCount =
  document.getElementById(
    "roulette-book-count"
  );

const rouletteEmpty =
  document.getElementById(
    "roulette-empty"
  );

const rouletteResult =
  document.getElementById(
    "roulette-result"
  );

const rouletteBookCover =
  document.getElementById(
    "roulette-book-cover"
  );

const rouletteBookTitle =
  document.getElementById(
    "roulette-book-title"
  );

const rouletteBookAuthor =
  document.getElementById(
    "roulette-book-author"
  );

const rouletteBookGenre =
  document.getElementById(
    "roulette-book-genre"
  );

const rouletteBookPages =
  document.getElementById(
    "roulette-book-pages"
  );

const rouletteMessage =
  document.getElementById(
    "roulette-message"
  );

const rouletteHelper =
  document.getElementById(
    "roulette-helper"
  );

const roulettePoolList =
  document.getElementById(
    "roulette-pool-list"
  );

const spinRouletteButton =
  document.getElementById(
    "spin-roulette-button"
  );

const spinAgainButton =
  document.getElementById(
    "spin-again-button"
  );

const startRouletteBookButton =
  document.getElementById(
    "start-roulette-book-button"
  );

function getRouletteBooks() {
  return books.filter(
    (book) =>
      book.status === "want-to-read"
  );
}

function getRandomRouletteMessage() {
  const messages = [
    "Perhaps this is the story you need today.",
    "A new world has opened its doors to you.",
    "Chance has chosen your next adventure.",
    "Your next chapter begins with this book.",
    "The library has spoken.",
    "This story has been waiting for you."
  ];

  const randomIndex = Math.floor(
    Math.random() * messages.length
  );

  return messages[randomIndex];
}

function renderRouletteBook(book) {
  if (!book) {
    return;
  }

  selectedRouletteBookId = book.id;

  rouletteEmpty.style.display = "none";

  rouletteResult.classList.remove(
    "hidden"
  );

  rouletteBookCover.innerHTML =
    coverMarkup(book);

  rouletteBookTitle.textContent =
    book.title;

  rouletteBookAuthor.textContent =
    `by ${book.author}`;

  rouletteBookGenre.textContent =
    book.genre;

  rouletteBookPages.textContent =
    `${book.totalPages} ${
      book.totalPages === 1
        ? "page"
        : "pages"
    }`;

  rouletteMessage.textContent =
    getRandomRouletteMessage();
}

function renderRoulettePool() {
  const rouletteBooks =
    getRouletteBooks();

  rouletteBookCount.textContent =
    rouletteBooks.length;

  spinRouletteButton.disabled =
    rouletteBooks.length === 0 ||
    rouletteIsSpinning;

  if (rouletteBooks.length === 0) {
    roulettePoolList.innerHTML = `
      <div class="roulette-pool-empty">
        No eligible books yet. Add a book
        or change its status to Want to Read.
      </div>
    `;

    rouletteEmpty.style.display = "block";

    rouletteResult.classList.add(
      "hidden"
    );

    selectedRouletteBookId = null;

    spinAgainButton.disabled = true;
    startRouletteBookButton.disabled = true;

    rouletteHelper.textContent =
      "Add at least one Want to Read book before spinning.";

    return;
  }

  roulettePoolList.innerHTML =
    rouletteBooks
      .slice(0, 8)
      .map((book) => {
        return `
          <div class="roulette-pool-item">

            <div class="roulette-pool-cover">
              ${coverMarkup(book)}
            </div>

            <div class="roulette-pool-info">

              <strong>
                ${escapeHTML(book.title)}
              </strong>

              <span>
                ${escapeHTML(book.author)}
              </span>

            </div>

          </div>
        `;
      })
      .join("");

  if (
    selectedRouletteBookId &&
    !rouletteBooks.some(
      (book) =>
        book.id === selectedRouletteBookId
    )
  ) {
    selectedRouletteBookId = null;

    rouletteResult.classList.add(
      "hidden"
    );

    rouletteEmpty.style.display = "block";

    spinAgainButton.disabled = true;
    startRouletteBookButton.disabled = true;
  }

  rouletteHelper.textContent =
    "Only books marked Want to Read are included.";
}

function spinRoulette() {
  const rouletteBooks =
    getRouletteBooks();

  if (
    rouletteBooks.length === 0 ||
    rouletteIsSpinning
  ) {
    return;
  }

  rouletteIsSpinning = true;

  spinRouletteButton.disabled = true;
  spinAgainButton.disabled = true;
  startRouletteBookButton.disabled = true;

  rouletteEmpty.style.display = "none";

  rouletteResult.classList.remove(
    "hidden"
  );

  rouletteResult.classList.add(
    "spinning"
  );

  rouletteHelper.textContent =
    "Searching your shelf for the right story...";

  let animationCount = 0;

  clearInterval(
    rouletteAnimationInterval
  );

  rouletteAnimationInterval =
    setInterval(() => {
      const previewBook =
        rouletteBooks[
          Math.floor(
            Math.random() *
            rouletteBooks.length
          )
        ];

      renderRouletteBook(previewBook);

      animationCount += 1;

      if (animationCount >= 14) {
        clearInterval(
          rouletteAnimationInterval
        );

        const finalBook =
          rouletteBooks[
            Math.floor(
              Math.random() *
              rouletteBooks.length
            )
          ];

        renderRouletteBook(finalBook);

        rouletteResult.classList.remove(
          "spinning"
        );

        rouletteIsSpinning = false;

        spinRouletteButton.disabled =
          false;

        spinAgainButton.disabled =
          false;

        startRouletteBookButton.disabled =
          false;

        rouletteHelper.textContent =
          "Start this book or spin again.";
      }
    }, 120);
}

function startRouletteBook() {
  if (!selectedRouletteBookId) {
    return;
  }

  const selectedBook =
    books.find(
      (book) =>
        book.id === selectedRouletteBookId
    );

  if (!selectedBook) {
    return;
  }

  books = books.map((book) => {
    if (
      book.id !== selectedRouletteBookId
    ) {
      return book;
    }

    return {
      ...book,
      status: "currently-reading"
    };
  });

  saveBooks();

  activeReadingBookId =
    selectedRouletteBookId;

  selectedRouletteBookId = null;

  renderEverything();

  readingBookSelect.value =
    activeReadingBookId;

  renderSelectedReadingBook();

  openPage("reading");
}

function renderRoulette() {
  if (!roulettePoolList) {
    return;
  }

  renderRoulettePool();
}

/*
  Replace the latest renderEverything
  function so TBR Roulette refreshes
  whenever a book changes.
*/

function renderEverything() {
  renderBookshelf();
  renderCurrentBook();
  renderRecentBooks();
  renderDashboardStats();
  renderReadingBookOptions();
  renderSelectedReadingBook();
  renderTodaySessionSummary();
  renderSessionHistory();
  renderProfile();
  renderQuoteVault();
  renderRoulette();
  attachOpenBookButtons();
}

spinRouletteButton.addEventListener(
  "click",
  spinRoulette
);

spinAgainButton.addEventListener(
  "click",
  spinRoulette
);

startRouletteBookButton.addEventListener(
  "click",
  startRouletteBook
);



/* MOOD FINDER */

let selectedReadingMood = null;
let currentMoodRecommendations = [];

const moodOptions =
  document.querySelectorAll(".mood-option");

const moodResultsTitle =
  document.getElementById(
    "mood-results-title"
  );

const moodResultsDescription =
  document.getElementById(
    "mood-results-description"
  );

const moodResultsGrid =
  document.getElementById(
    "mood-results-grid"
  );

const refreshMoodButton =
  document.getElementById(
    "refresh-mood-button"
  );

const moodInformation = {
  cozy: {
    title: "Cozy and Comforting Reads",
    description:
      "Gentle stories filled with warmth, belonging, and small everyday joys."
  },

  emotional: {
    title: "Stories That Touch the Heart",
    description:
      "Powerful and heartfelt books for readers ready to feel deeply."
  },

  "epic-fantasy": {
    title: "Epic Fantasy Adventures",
    description:
      "Vast worlds, dangerous quests, ancient powers, and unforgettable heroes."
  },

  mystery: {
    title: "Mysteries to Unravel",
    description:
      "Secrets, clever puzzles, suspicious characters, and unexpected answers."
  },

  romance: {
    title: "Romantic Stories",
    description:
      "Love stories ranging from gentle and charming to sweeping and emotional."
  },

  "rainy-day": {
    title: "Perfect for a Rainy Day",
    description:
      "Atmospheric stories made for quiet afternoons and the sound of rain."
  },

  "dark-academia": {
    title: "Dark Academia Reads",
    description:
      "Obsession, scholarship, secret societies, old institutions, and hidden danger."
  },

  lighthearted: {
    title: "Lighthearted Escapes",
    description:
      "Uplifting, charming, and enjoyable stories that leave you feeling lighter."
  }
};

const moodRecommendationLibrary = [
  {
    id: "legends-lattes",
    title: "Legends & Lattes",
    author: "Travis Baldree",
    genre: "Cozy Fantasy",
    pages: 296,
    moods: ["cozy", "lighthearted"],
    description:
      "An orc leaves her life of adventure behind to open the first coffee shop in a city that has never heard of coffee."
  },
  {
    id: "house-cerulean-sea",
    title: "The House in the Cerulean Sea",
    author: "TJ Klune",
    genre: "Fantasy",
    pages: 394,
    moods: ["cozy", "emotional", "lighthearted"],
    description:
      "A quiet caseworker visits an unusual orphanage and discovers a life filled with acceptance, courage, and found family."
  },
  {
    id: "very-secret-society",
    title: "The Very Secret Society of Irregular Witches",
    author: "Sangu Mandanna",
    genre: "Cozy Fantasy",
    pages: 336,
    moods: ["cozy", "romance", "lighthearted"],
    description:
      "A lonely witch is invited to teach three young witches in a mysterious house where she may finally find a family."
  },
  {
    id: "remarkably-bright-creatures",
    title: "Remarkably Bright Creatures",
    author: "Shelby Van Pelt",
    genre: "Fiction",
    pages: 368,
    moods: ["cozy", "emotional"],
    description:
      "A widow forms an unlikely friendship with a clever giant Pacific octopus who may hold the answer to an old mystery."
  },
  {
    id: "before-coffee-gets-cold",
    title: "Before the Coffee Gets Cold",
    author: "Toshikazu Kawaguchi",
    genre: "Fantasy",
    pages: 272,
    moods: ["cozy", "emotional", "rainy-day"],
    description:
      "A small café allows visitors to travel into the past, but only until their cup of coffee grows cold."
  },
  {
    id: "book-lovers",
    title: "Book Lovers",
    author: "Emily Henry",
    genre: "Romance",
    pages: 384,
    moods: ["romance", "lighthearted"],
    description:
      "A literary agent on vacation repeatedly encounters a brooding editor in a witty story about books, family, and love."
  },
  {
    id: "love-hypothesis",
    title: "The Love Hypothesis",
    author: "Ali Hazelwood",
    genre: "Romance",
    pages: 400,
    moods: ["romance", "lighthearted"],
    description:
      "A graduate student begins a fake relationship with a difficult professor and finds the experiment becoming unexpectedly real."
  },
  {
    id: "pride-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    genre: "Classic",
    pages: 432,
    moods: ["romance", "lighthearted", "rainy-day"],
    description:
      "Elizabeth Bennet and Mr. Darcy overcome pride, assumptions, and social expectations in a timeless romantic comedy."
  },
  {
    id: "song-achilles",
    title: "The Song of Achilles",
    author: "Madeline Miller",
    genre: "Historical Fiction",
    pages: 378,
    moods: ["emotional", "romance"],
    description:
      "The bond between Achilles and Patroclus unfolds against the tragedy and glory of the Trojan War."
  },
  {
    id: "thousand-splendid-suns",
    title: "A Thousand Splendid Suns",
    author: "Khaled Hosseini",
    genre: "Historical Fiction",
    pages: 432,
    moods: ["emotional"],
    description:
      "Two Afghan women form a powerful friendship while enduring decades of conflict, sacrifice, and hardship."
  },
  {
    id: "when-breath-becomes-air",
    title: "When Breath Becomes Air",
    author: "Paul Kalanithi",
    genre: "Nonfiction",
    pages: 256,
    moods: ["emotional"],
    description:
      "A neurosurgeon facing terminal illness reflects on purpose, mortality, identity, and what makes a life meaningful."
  },
  {
    id: "way-of-kings",
    title: "The Way of Kings",
    author: "Brandon Sanderson",
    genre: "Epic Fantasy",
    pages: 1007,
    moods: ["epic-fantasy"],
    description:
      "Warriors, scholars, and rulers struggle for survival and purpose in a storm-swept world shaped by ancient powers."
  },
  {
    id: "name-of-wind",
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    genre: "Fantasy",
    pages: 662,
    moods: ["epic-fantasy", "rainy-day"],
    description:
      "A legendary musician and magician recounts the truth behind his rise from an orphaned child to a feared figure."
  },
  {
    id: "priory-orange-tree",
    title: "The Priory of the Orange Tree",
    author: "Samantha Shannon",
    genre: "Epic Fantasy",
    pages: 848,
    moods: ["epic-fantasy"],
    description:
      "Queens, dragon riders, and secret protectors confront an ancient enemy in a sweeping standalone fantasy."
  },
  {
    id: "mistborn",
    title: "Mistborn: The Final Empire",
    author: "Brandon Sanderson",
    genre: "Epic Fantasy",
    pages: 541,
    moods: ["epic-fantasy"],
    description:
      "A street thief joins a crew planning to overthrow an immortal ruler using an intricate system of metal-based magic."
  },
  {
    id: "and-then-none",
    title: "And Then There Were None",
    author: "Agatha Christie",
    genre: "Mystery",
    pages: 272,
    moods: ["mystery", "rainy-day"],
    description:
      "Ten strangers are trapped on an isolated island while an unknown killer begins eliminating them one by one."
  },
  {
    id: "thursday-murder-club",
    title: "The Thursday Murder Club",
    author: "Richard Osman",
    genre: "Mystery",
    pages: 368,
    moods: ["mystery", "cozy", "lighthearted"],
    description:
      "Four residents of a retirement community investigate an actual murder using wit, experience, and plenty of tea."
  },
  {
    id: "silent-patient",
    title: "The Silent Patient",
    author: "Alex Michaelides",
    genre: "Thriller",
    pages: 336,
    moods: ["mystery"],
    description:
      "A psychotherapist becomes obsessed with learning why a famous painter stopped speaking after being accused of murder."
  },
  {
    id: "seven-deaths-evelyn",
    title: "The 7½ Deaths of Evelyn Hardcastle",
    author: "Stuart Turton",
    genre: "Mystery",
    pages: 458,
    moods: ["mystery", "dark-academia", "rainy-day"],
    description:
      "A man must solve a murder while repeatedly reliving the same day through the bodies of different guests."
  },
  {
    id: "secret-history",
    title: "The Secret History",
    author: "Donna Tartt",
    genre: "Dark Academia",
    pages: 559,
    moods: ["dark-academia", "rainy-day"],
    description:
      "A group of elite classics students becomes consumed by beauty, secrecy, manipulation, and murder."
  },
  {
    id: "babel",
    title: "Babel",
    author: "R.F. Kuang",
    genre: "Dark Academia",
    pages: 560,
    moods: ["dark-academia", "epic-fantasy"],
    description:
      "A student at Oxford's magical translation institute confronts the relationship between language, power, and empire."
  },
  {
    id: "ninth-house",
    title: "Ninth House",
    author: "Leigh Bardugo",
    genre: "Dark Academia",
    pages: 459,
    moods: ["dark-academia", "mystery"],
    description:
      "A troubled student investigates the occult activities of secret societies at an elite university."
  },
  {
    id: "if-we-were-villains",
    title: "If We Were Villains",
    author: "M.L. Rio",
    genre: "Dark Academia",
    pages: 368,
    moods: ["dark-academia", "mystery", "emotional"],
    description:
      "Seven Shakespearean actors blur the line between performance and reality after one of them dies."
  },
  {
    id: "shadow-wind",
    title: "The Shadow of the Wind",
    author: "Carlos Ruiz Zafón",
    genre: "Mystery",
    pages: 487,
    moods: ["rainy-day", "mystery", "dark-academia"],
    description:
      "A boy discovers a mysterious novel and becomes entangled in the dangerous history of its forgotten author."
  },
  {
    id: "night-circus",
    title: "The Night Circus",
    author: "Erin Morgenstern",
    genre: "Fantasy",
    pages: 516,
    moods: ["rainy-day", "romance", "cozy"],
    description:
      "Two magicians raised as rivals fall in love within an enchanting nocturnal circus built for their competition."
  },
  {
    id: "good-omens",
    title: "Good Omens",
    author: "Terry Pratchett and Neil Gaiman",
    genre: "Fantasy",
    pages: 432,
    moods: ["lighthearted"],
    description:
      "An angel and a demon team up to prevent an apocalypse they have both decided would be terribly inconvenient."
  },
  {
    id: "hitchhikers-guide",
    title: "The Hitchhiker's Guide to the Galaxy",
    author: "Douglas Adams",
    genre: "Science Fiction",
    pages: 224,
    moods: ["lighthearted"],
    description:
      "An ordinary man is swept into a wildly absurd journey across space shortly before Earth is demolished."
  },
  {
    id: "princess-bride",
    title: "The Princess Bride",
    author: "William Goldman",
    genre: "Fantasy",
    pages: 416,
    moods: ["lighthearted", "romance", "epic-fantasy"],
    description:
      "Adventure, sword fights, revenge, humor, and true love come together in a playful fantasy classic."
  }
];

function getMoodRecommendations(mood) {
  const eligibleBooks =
    moodRecommendationLibrary.filter(
      (book) => book.moods.includes(mood)
    );

  const shuffledBooks = [...eligibleBooks];

  for (
    let index = shuffledBooks.length - 1;
    index > 0;
    index -= 1
  ) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1)
    );

    [
      shuffledBooks[index],
      shuffledBooks[randomIndex]
    ] = [
      shuffledBooks[randomIndex],
      shuffledBooks[index]
    ];
  }

  return shuffledBooks.slice(0, 3);
}

function isRecommendationInLibrary(
  recommendation
) {
  return books.some((book) => {
    return (
      book.title.trim().toLowerCase() ===
        recommendation.title
          .trim()
          .toLowerCase() &&
      book.author.trim().toLowerCase() ===
        recommendation.author
          .trim()
          .toLowerCase()
    );
  });
}

function recommendationCoverMarkup(
  recommendation
) {
  return `
    <div class="generated-cover">

      <strong>
        ${escapeHTML(recommendation.title)}
      </strong>

      <span>
        ${escapeHTML(recommendation.author)}
      </span>

    </div>
  `;
}

function chooseMood(mood) {
  if (!moodInformation[mood]) {
    return;
  }

  selectedReadingMood = mood;

  moodOptions.forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.mood === mood
    );
  });

  refreshMoodRecommendations();
}

function refreshMoodRecommendations() {
  if (!selectedReadingMood) {
    return;
  }

  currentMoodRecommendations =
    getMoodRecommendations(
      selectedReadingMood
    );

  const moodDetails =
    moodInformation[selectedReadingMood];

  moodResultsTitle.textContent =
    moodDetails.title;

  moodResultsDescription.textContent =
    moodDetails.description;

  refreshMoodButton.disabled = false;

  renderMoodRecommendations();
}

function renderMoodRecommendations() {
  if (!moodResultsGrid) {
    return;
  }

  if (currentMoodRecommendations.length === 0) {
    moodResultsGrid.innerHTML = `
      <div class="mood-empty-state">

        <span>☾</span>

        <h4>No recommendations found</h4>

        <p>
          Select another mood to discover
          more books.
        </p>

      </div>
    `;

    return;
  }

  moodResultsGrid.innerHTML =
    currentMoodRecommendations
      .map((recommendation) => {
        const alreadyAdded =
          isRecommendationInLibrary(
            recommendation
          );

        return `
          <article class="recommendation-card">

            <div class="recommendation-cover">
              ${recommendationCoverMarkup(
                recommendation
              )}
            </div>

            <div class="recommendation-content">

              <p class="eyebrow">
                Recommended read
              </p>

              <h4>
                ${escapeHTML(
                  recommendation.title
                )}
              </h4>

              <p class="recommendation-author">
                by ${escapeHTML(
                  recommendation.author
                )}
              </p>

              <div class="recommendation-meta">

                <span>
                  ${escapeHTML(
                    recommendation.genre
                  )}
                </span>

                <span>
                  ${recommendation.pages}
                  pages
                </span>

              </div>

              <p class="recommendation-description">
                ${escapeHTML(
                  recommendation.description
                )}
              </p>

              <button
                class="${
                  alreadyAdded
                    ? "secondary-button recommendation-add-button added"
                    : "primary-button recommendation-add-button"
                }"
                data-recommendation-id="${
                  recommendation.id
                }"
                type="button"
                ${alreadyAdded ? "disabled" : ""}
              >
                ${
                  alreadyAdded
                    ? "✓ Already in Bookshelf"
                    : "+ Add to Want to Read"
                }
              </button>

            </div>

          </article>
        `;
      })
      .join("");

  document
    .querySelectorAll(
      ".recommendation-add-button:not(:disabled)"
    )
    .forEach((button) => {
      button.addEventListener(
        "click",
        () => {
          addRecommendationToLibrary(
            button.dataset.recommendationId
          );
        }
      );
    });
}

function addRecommendationToLibrary(
  recommendationId
) {
  const recommendation =
    moodRecommendationLibrary.find(
      (book) =>
        book.id === recommendationId
    );

  if (
    !recommendation ||
    isRecommendationInLibrary(
      recommendation
    )
  ) {
    return;
  }

  books.unshift({
    id:
      typeof crypto !== "undefined" &&
      crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()),

    title: recommendation.title,
    author: recommendation.author,
    genre: recommendation.genre,
    status: "want-to-read",
    rating: 0,
    totalPages: recommendation.pages,
    currentPage: 0,
    cover: "",
    favorite: false,
    createdAt: Date.now()
  });

  saveBooks();
  renderEverything();
}

function renderMoodFinder() {
  if (!moodResultsGrid) {
    return;
  }

  if (selectedReadingMood) {
    renderMoodRecommendations();
  }
}

/*
  Replace the latest renderEverything
  function so the Mood Finder updates
  whenever books are added or changed.
*/

function renderEverything() {
  renderBookshelf();
  renderCurrentBook();
  renderRecentBooks();
  renderDashboardStats();
  renderReadingBookOptions();
  renderSelectedReadingBook();
  renderTodaySessionSummary();
  renderSessionHistory();
  renderProfile();
  renderQuoteVault();
  renderRoulette();
  renderMoodFinder();
  attachOpenBookButtons();
}

moodOptions.forEach((button) => {
  button.addEventListener("click", () => {
    chooseMood(button.dataset.mood);
  });
});

refreshMoodButton.addEventListener(
  "click",
  refreshMoodRecommendations
);



/* AMBIENT SOUNDS */

/* AMBIENT AUDIO FILES */

const AMBIENCE_STORAGE_KEY =
  "bookHavenAmbienceSettings";

const ambienceModal =
  document.getElementById("ambience-modal");

const closeAmbienceButton =
  document.getElementById(
    "close-ambience-button"
  );

const stopAllSoundsButton =
  document.getElementById(
    "stop-all-sounds-button"
  );

const masterVolumeSlider =
  document.getElementById(
    "master-volume"
  );

const masterVolumeValue =
  document.getElementById(
    "master-volume-value"
  );

const ambienceStatus =
  document.getElementById(
    "ambience-status"
  );

const ambienceToggleButtons =
  document.querySelectorAll(
    ".ambience-toggle-button"
  );

const soundVolumeSliders =
  document.querySelectorAll(
    ".sound-volume-slider"
  );

const ambienceAudio = {
  fireplace:
    document.getElementById(
      "fireplace-audio"
    ),

  forest:
    document.getElementById(
      "forest-audio"
    ),

  lofi:
    document.getElementById(
      "lofi-audio"
    ),

  "lofi-study":
    document.getElementById(
      "lofi-study-audio"
    ),

  ocean:
    document.getElementById(
      "ocean-audio"
    ),

  "rain-piano":
    document.getElementById(
      "rain-piano-audio"
    ),

  "rain-zen":
    document.getElementById(
      "rain-zen-audio"
    )
};

const defaultAmbienceSettings = {
  master: 70,
  fireplace: 45,
  forest: 40,
  lofi: 35,
  "lofi-study": 35,
  ocean: 45,
  "rain-piano": 40,
  "rain-zen": 40
};

const activeAmbienceSounds = new Set();

let ambienceSettings =
  loadAmbienceSettings();

function loadAmbienceSettings() {
  try {
    const savedSettings =
      localStorage.getItem(
        AMBIENCE_STORAGE_KEY
      );

    return savedSettings
      ? {
          ...defaultAmbienceSettings,
          ...JSON.parse(savedSettings)
        }
      : { ...defaultAmbienceSettings };
  } catch (error) {
    return { ...defaultAmbienceSettings };
  }
}

function saveAmbienceSettings() {
  localStorage.setItem(
    AMBIENCE_STORAGE_KEY,
    JSON.stringify(ambienceSettings)
  );
}

function calculateAudioVolume(soundName) {
  const soundVolume =
    Number(
      ambienceSettings[soundName] || 0
    ) / 100;

  const masterVolume =
    Number(
      ambienceSettings.master || 0
    ) / 100;

  return Math.min(
    1,
    Math.max(
      0,
      soundVolume * masterVolume
    )
  );
}

function updateAudioVolumes() {
  Object.entries(ambienceAudio)
    .forEach(([soundName, audio]) => {
      if (!audio) {
        return;
      }

      audio.volume =
        calculateAudioVolume(soundName);
    });
}

function playAmbienceSound(soundName) {
  const audio =
    ambienceAudio[soundName];

  if (!audio) {
    alert(
      `The audio file for ${soundName} could not be found.`
    );

    return;
  }

  audio.volume =
    calculateAudioVolume(soundName);

  audio.loop = true;

  audio.play()
    .then(() => {
      activeAmbienceSounds.add(
        soundName
      );

      updateAmbienceInterface();
    })
    .catch((error) => {
      console.error(
        `${soundName} could not play.`,
        error
      );

      alert(
        "The audio could not play. Check that the MP3 file is inside the assets folder and that its filename has not changed."
      );
    });
}

function stopAmbienceSound(soundName) {
  const audio =
    ambienceAudio[soundName];

  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }

  activeAmbienceSounds.delete(
    soundName
  );

  updateAmbienceInterface();
}

function toggleAmbienceSound(soundName) {
  if (
    activeAmbienceSounds.has(soundName)
  ) {
    stopAmbienceSound(soundName);
  } else {
    playAmbienceSound(soundName);
  }
}

function stopAllAmbienceSounds() {
  Object.keys(ambienceAudio)
    .forEach((soundName) => {
      const audio =
        ambienceAudio[soundName];

      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    });

  activeAmbienceSounds.clear();

  updateAmbienceInterface();
}

function setSoundVolume(
  soundName,
  volume
) {
  ambienceSettings[soundName] =
    Number(volume);

  const valueLabel =
    document.getElementById(
      `${soundName}-volume-value`
    );

  if (valueLabel) {
    valueLabel.textContent =
      `${volume}%`;
  }

  updateAudioVolumes();
  saveAmbienceSettings();
}

function setMasterVolume(volume) {
  ambienceSettings.master =
    Number(volume);

  masterVolumeValue.textContent =
    `${volume}%`;

  updateAudioVolumes();
  saveAmbienceSettings();
}

function updateAmbienceInterface() {
  ambienceToggleButtons.forEach(
    (button) => {
      const soundName =
        button.dataset.sound;

      const isActive =
        activeAmbienceSounds.has(
          soundName
        );

      button.classList.toggle(
        "active",
        isActive
      );

      button.textContent =
        isActive ? "Pause" : "Play";

      const soundCard =
        document.querySelector(
          `[data-sound-card="${soundName}"]`
        );

      if (soundCard) {
        soundCard.classList.toggle(
          "active",
          isActive
        );
      }
    }
  );

  const playingCount =
    activeAmbienceSounds.size;

  if (playingCount === 0) {
    ambienceStatus.classList.remove(
      "active"
    );

    ambienceStatus.textContent =
      "All sounds are quiet";

    ambienceButton.innerHTML =
      "☾ Ambience";

    return;
  }

  ambienceStatus.classList.add(
    "active"
  );

  ambienceStatus.innerHTML = `
    <span
      class="ambience-playing-indicator"
    ></span>

    ${playingCount}
    ${
      playingCount === 1
        ? "sound playing"
        : "sounds playing"
    }
  `;

  ambienceButton.innerHTML = `
    <span
      class="ambience-playing-indicator"
    ></span>

    Ambience
  `;
}

function applySavedAmbienceSettings() {
  masterVolumeSlider.value =
    ambienceSettings.master;

  masterVolumeValue.textContent =
    `${ambienceSettings.master}%`;

  soundVolumeSliders.forEach(
    (slider) => {
      const soundName =
        slider.dataset.volumeSound;

      const volume =
        ambienceSettings[soundName] ??
        defaultAmbienceSettings[soundName];

      slider.value = volume;

      const valueLabel =
        document.getElementById(
          `${soundName}-volume-value`
        );

      if (valueLabel) {
        valueLabel.textContent =
          `${volume}%`;
      }
    }
  );

  updateAudioVolumes();
}

function openAmbienceModal() {
  ambienceModal.classList.remove(
    "hidden"
  );

  applySavedAmbienceSettings();
  updateAmbienceInterface();
}

function closeAmbienceModal() {
  ambienceModal.classList.add(
    "hidden"
  );
}

ambienceButton.addEventListener(
  "click",
  openAmbienceModal
);

closeAmbienceButton.addEventListener(
  "click",
  closeAmbienceModal
);

stopAllSoundsButton.addEventListener(
  "click",
  stopAllAmbienceSounds
);

masterVolumeSlider.addEventListener(
  "input",
  () => {
    setMasterVolume(
      masterVolumeSlider.value
    );
  }
);

ambienceToggleButtons.forEach(
  (button) => {
    button.addEventListener(
      "click",
      () => {
        toggleAmbienceSound(
          button.dataset.sound
        );
      }
    );
  }
);

soundVolumeSliders.forEach(
  (slider) => {
    slider.addEventListener(
      "input",
      () => {
        setSoundVolume(
          slider.dataset.volumeSound,
          slider.value
        );
      }
    );
  }
);

ambienceModal.addEventListener(
  "click",
  (event) => {
    if (
      event.target === ambienceModal
    ) {
      closeAmbienceModal();
    }
  }
);

document.addEventListener(
  "keydown",
  (event) => {
    if (
      event.key === "Escape" &&
      !ambienceModal.classList.contains(
        "hidden"
      )
    ) {
      closeAmbienceModal();
    }
  }
);

applySavedAmbienceSettings();
updateAmbienceInterface();

renderEverything();
updateTimerDisplay();

/* =========================================================
   BOOK HAVEN SEASONAL THEME SYSTEM
   ========================================================= */

   const THEME_STORAGE_KEY = "bookHavenTheme";

   const themeSelector =
     document.getElementById("theme-selector");
   
   function getAutomaticSeason() {
     const month = new Date().getMonth();
   
     if (month >= 2 && month <= 4) {
       return "spring";
     }
   
     if (month >= 5 && month <= 7) {
       return "summer";
     }
   
     if (month >= 8 && month <= 10) {
       return "autumn";
     }
   
     return "winter";
   }
   
   function applyBookHavenTheme(themeChoice) {
     const selectedTheme =
       themeChoice === "auto"
         ? getAutomaticSeason()
         : themeChoice;
   
     document.body.dataset.theme = selectedTheme;
   
     if (themeSelector) {
       themeSelector.value = themeChoice;
     }
   }
   
   function loadBookHavenTheme() {
     const savedTheme =
       localStorage.getItem(THEME_STORAGE_KEY) || "auto";
   
     applyBookHavenTheme(savedTheme);
   }
   
   if (themeSelector) {
     themeSelector.addEventListener("change", () => {
       const selectedTheme = themeSelector.value;
   
       localStorage.setItem(
         THEME_STORAGE_KEY,
         selectedTheme
       );
   
       applyBookHavenTheme(selectedTheme);
     });
   }
   
   loadBookHavenTheme();

   /* =========================================================
   READING ROOM CONNECTIONS
   ========================================================= */

const readingRoomAmbienceButton =
document.getElementById("reading-room-ambience-button");

const readingRoomSeasonName =
document.getElementById("reading-room-season-name");

const readingRoomSeasonIcon =
document.getElementById("reading-room-season-icon");

const readingRoomStatusText =
document.getElementById("reading-room-status-text");

const epubFileInput =
document.getElementById("epub-file-input");

function getReadingRoomThemeDetails() {
const activeTheme =
  document.body.dataset.theme || "classic";

const themeDetails = {
  classic: {
    name: "Classic Book Haven",
    icon: "✦"
  },
  spring: {
    name: "Spring Blossom Haven",
    icon: "❀"
  },
  summer: {
    name: "Summer Sunlit Haven",
    icon: "☀"
  },
  autumn: {
    name: "Autumn Fireside Haven",
    icon: "❧"
  },
  winter: {
    name: "Winter Midnight Haven",
    icon: "❄"
  }
};

return (
  themeDetails[activeTheme] ||
  themeDetails.classic
);
}

function updateReadingRoomThemeCard() {
if (
  !readingRoomSeasonName ||
  !readingRoomSeasonIcon
) {
  return;
}

const details =
  getReadingRoomThemeDetails();

readingRoomSeasonName.textContent =
  details.name;

readingRoomSeasonIcon.textContent =
  details.icon;
}

if (readingRoomAmbienceButton) {
readingRoomAmbienceButton.addEventListener(
  "click",
  () => {
    if (ambienceButton) {
      ambienceButton.click();
    }
  }
);
}

if (themeSelector) {
themeSelector.addEventListener(
  "change",
  updateReadingRoomThemeCard
);
}

if (epubFileInput) {
epubFileInput.addEventListener(
  "change",
  () => {
    const selectedFile =
      epubFileInput.files[0];

    if (!selectedFile) {
      return;
    }

    if (
      !selectedFile.name
        .toLowerCase()
        .endsWith(".epub")
    ) {
      alert(
        "Please choose a valid EPUB file."
      );

      epubFileInput.value = "";
      return;
    }

    if (readingRoomStatusText) {
      readingRoomStatusText.textContent =
        `${selectedFile.name} is ready to open.`;
    }
  }
);
}

updateReadingRoomThemeCard();

/* =========================================================
   BOOK HAVEN EPUB READER
   ========================================================= */

   const epubReaderView =
   document.getElementById("epub-reader-view");
 
 const epubRenderArea =
   document.getElementById("epub-render-area");
 
 const epubLoadingState =
   document.getElementById("epub-loading-state");
 
 const epubReaderTitle =
   document.getElementById("epub-reader-title");
 
 const epubReaderChapter =
   document.getElementById("epub-reader-chapter");
 
 const epubPreviousButton =
   document.getElementById("epub-previous-button");
 
 const epubNextButton =
   document.getElementById("epub-next-button");
 
 const closeEpubReaderButton =
   document.getElementById("close-epub-reader-button");
 
 const epubTocButton =
   document.getElementById("epub-toc-button");
 
 const epubSettingsButton =
   document.getElementById("epub-settings-button");
 
 const epubReaderAmbienceButton =
   document.getElementById("epub-reader-ambience-button");
 
 const epubTocPanel =
   document.getElementById("epub-toc-panel");
 
 const epubSettingsPanel =
   document.getElementById("epub-settings-panel");
 
 const closeEpubTocButton =
   document.getElementById("close-epub-toc-button");
 
 const closeEpubSettingsButton =
   document.getElementById(
     "close-epub-settings-button"
   );
 
 const epubTocList =
   document.getElementById("epub-toc-list");
 
 const epubProgressText =
   document.getElementById("epub-progress-text");
 
 const epubProgressFill =
   document.getElementById("epub-progress-fill");
 
 const epubFontSize =
   document.getElementById("epub-font-size");
 
 const epubFontSizeValue =
   document.getElementById("epub-font-size-value");
 
 const epubLineHeight =
   document.getElementById("epub-line-height");
 
 const epubLineHeightValue =
   document.getElementById("epub-line-height-value");
 
 const epubReaderTheme =
   document.getElementById("epub-reader-theme");
 
 const epubPageWidth =
   document.getElementById("epub-page-width");
 
 const readingRoomEmptyState =
   document.getElementById("reading-room-empty-state");
 
 const readingRoomBookList =
   document.getElementById("reading-room-book-list");
 
 let activeEpubBook = null;
 let activeEpubRendition = null;
 let activeEpubFile = null;
 let activeEpubNavigation = null;
 let activeEpubLocationKey = "";
 let epubLocationsReady = false;
 
 /* ---------------------------------------------------------
    READER STORAGE
    --------------------------------------------------------- */
 
 function createEpubLocationKey(file) {
   const safeName = String(file.name || "book")
     .toLowerCase()
     .replace(/[^a-z0-9]+/g, "-");
 
   return (
     "bookHavenEpubLocation-" +
     safeName +
     "-" +
     String(file.size || 0)
   );
 }
 
 function saveEpubLocation(cfi) {
   if (!activeEpubLocationKey || !cfi) {
     return;
   }
 
   localStorage.setItem(
     activeEpubLocationKey,
     cfi
   );
 }
 
 function loadEpubLocation() {
   if (!activeEpubLocationKey) {
     return "";
   }
 
   return (
     localStorage.getItem(
       activeEpubLocationKey
     ) || ""
   );
 }
 
 /* ---------------------------------------------------------
    CLEAN UP THE PREVIOUS BOOK
    --------------------------------------------------------- */
 
 function destroyActiveEpub() {
   if (activeEpubRendition) {
     try {
       activeEpubRendition.destroy();
     } catch (error) {
       console.warn(
         "Book Haven could not close the rendition.",
         error
       );
     }
   }
 
   if (activeEpubBook) {
     try {
       activeEpubBook.destroy();
     } catch (error) {
       console.warn(
         "Book Haven could not close the EPUB.",
         error
       );
     }
   }
 
   activeEpubBook = null;
   activeEpubRendition = null;
   activeEpubNavigation = null;
   epubLocationsReady = false;
 
   if (epubRenderArea) {
     epubRenderArea
       .querySelectorAll("iframe")
       .forEach((iframe) => iframe.remove());
   }
 }
 
 /* ---------------------------------------------------------
    EPUB PAGE THEMES
    --------------------------------------------------------- */
 
 function getSeasonalReaderPalette() {
   const activeTheme =
     document.body.dataset.theme || "classic";
 
   const palettes = {
     classic: {
       background: "#f5eddf",
       text: "#3f3027",
       heading: "#6f4828",
       link: "#8d5c2d"
     },
 
     spring: {
       background: "#fff4f4",
       text: "#48383c",
       heading: "#874e61",
       link: "#a75f76"
     },
 
     summer: {
       background: "#fff8df",
       text: "#3d3b2e",
       heading: "#6d632d",
       link: "#8a742a"
     },
 
     autumn: {
       background: "#f7ead8",
       text: "#493125",
       heading: "#8b4829",
       link: "#a45c32"
     },
 
     winter: {
       background: "#eef5fa",
       text: "#283946",
       heading: "#426b86",
       link: "#537f9b"
     }
   };
 
   return (
     palettes[activeTheme] ||
     palettes.classic
   );
 }
 
 function getSelectedReaderPalette() {
   const selectedStyle =
     epubReaderTheme
       ? epubReaderTheme.value
       : "seasonal";
 
   if (selectedStyle === "light") {
     return {
       background: "#ffffff",
       text: "#252525",
       heading: "#1e1e1e",
       link: "#315c8a"
     };
   }
 
   if (selectedStyle === "sepia") {
     return {
       background: "#f4ecd8",
       text: "#4a3b2a",
       heading: "#6a482d",
       link: "#8a6036"
     };
   }
 
   if (selectedStyle === "dark") {
     return {
       background: "#17191d",
       text: "#e8e5df",
       heading: "#f0c987",
       link: "#d6aa68"
     };
   }
 
   return getSeasonalReaderPalette();
 }
 
 function applyEpubReaderAppearance() {
   if (!activeEpubRendition) {
     return;
   }
 
   const palette =
     getSelectedReaderPalette();
 
   const fontPercentage =
     Number(epubFontSize?.value || 110);
 
   const lineHeight =
     Number(epubLineHeight?.value || 170) / 100;
 
   activeEpubRendition.themes.default({
     "html": {
       "background": palette.background
     },
 
     "body": {
       "background": palette.background,
       "color": palette.text,
       "font-family":
         "Georgia, 'Times New Roman', serif",
       "font-size": `${fontPercentage}%`,
       "line-height": String(lineHeight),
       "padding": "24px 7% !important",
       "margin": "0 auto !important",
       "max-width": "850px"
     },
 
     "p": {
       "color": palette.text,
       "line-height": String(lineHeight)
     },
 
     "h1, h2, h3, h4, h5, h6": {
       "color": palette.heading,
       "font-family":
         "Georgia, 'Times New Roman', serif",
       "line-height": "1.25"
     },
 
     "a": {
       "color": palette.link
     },
 
     "img, svg": {
       "max-width": "100% !important",
       "height": "auto !important"
     },
 
     "blockquote": {
       "border-left":
         `3px solid ${palette.link}`,
       "padding-left": "18px"
     }
   });
 
   epubRenderArea.style.background =
     palette.background;
 }
 
 /* ---------------------------------------------------------
    TABLE OF CONTENTS
    --------------------------------------------------------- */
 
 function flattenEpubToc(items, depth = 0) {
   const flattenedItems = [];
 
   items.forEach((item) => {
     flattenedItems.push({
       label: item.label || "Untitled Chapter",
       href: item.href,
       depth
     });
 
     if (
       Array.isArray(item.subitems) &&
       item.subitems.length > 0
     ) {
       flattenedItems.push(
         ...flattenEpubToc(
           item.subitems,
           depth + 1
         )
       );
     }
   });
 
   return flattenedItems;
 }
 
 function renderEpubTableOfContents(navigation) {
   if (!epubTocList) {
     return;
   }
 
   const tocItems = flattenEpubToc(
     navigation?.toc || []
   );
 
   if (tocItems.length === 0) {
     epubTocList.innerHTML = `
       <p class="timer-helper">
         This EPUB does not include a table of contents.
       </p>
     `;
 
     return;
   }
 
   epubTocList.innerHTML = tocItems
     .map((item) => {
       return `
         <button
           class="epub-toc-item"
           type="button"
           data-epub-href="${escapeHTML(item.href)}"
           style="padding-left:${
             12 + item.depth * 16
           }px"
         >
           ${escapeHTML(item.label.trim())}
         </button>
       `;
     })
     .join("");
 
   epubTocList
     .querySelectorAll(".epub-toc-item")
     .forEach((button) => {
       button.addEventListener("click", async () => {
         if (!activeEpubRendition) {
           return;
         }
 
         await activeEpubRendition.display(
           button.dataset.epubHref
         );
 
         epubTocPanel.classList.add("hidden");
       });
     });
 }
 
 /* ---------------------------------------------------------
    READING PROGRESS
    --------------------------------------------------------- */
 
 function updateEpubProgress(location) {
   const cfi =
     location?.start?.cfi || "";
 
   if (cfi) {
     saveEpubLocation(cfi);
   }
 
   let percentage = 0;
 
   if (
     epubLocationsReady &&
     activeEpubBook &&
     cfi
   ) {
     try {
       percentage =
         activeEpubBook.locations
           .percentageFromCfi(cfi) || 0;
     } catch (error) {
       percentage = 0;
     }
   }
 
   const roundedPercentage =
     Math.min(
       100,
       Math.max(
         0,
         Math.round(percentage * 100)
       )
     );

     currentEpubPercentage =
  roundedPercentage;
 
   if (epubProgressText) {
     epubProgressText.textContent =
       `${roundedPercentage}% completed`;
   }
 
   if (epubProgressFill) {
     epubProgressFill.style.width =
       `${roundedPercentage}%`;
   }
 
   const currentHref =
     location?.start?.href || "";
 
   let chapterName = "";
 
   if (
     activeEpubNavigation &&
     currentHref
   ) {
     const tocItems = flattenEpubToc(
       activeEpubNavigation.toc || []
     );
 
     const chapter = tocItems.find((item) => {
       const itemHref =
         String(item.href || "").split("#")[0];
 
       const locationHref =
         String(currentHref).split("#")[0];
 
       return (
         itemHref === locationHref ||
         locationHref.endsWith(itemHref)
       );
     });
 
     chapterName = chapter?.label || "";
   }
 
   if (epubReaderChapter) {
     epubReaderChapter.textContent =
       chapterName.trim() ||
       "Continue your reading journey";
   }
 }
 
 /* ---------------------------------------------------------
    SHOW THE UPLOADED BOOK IN THE LIBRARY
    --------------------------------------------------------- */
 
 function renderUploadedEpubCard(
   file,
   metadata = {}
 ) {
   if (
     !readingRoomBookList ||
     !readingRoomEmptyState
   ) {
     return;
   }
 
   const title =
     metadata.title ||
     file.name.replace(/\.epub$/i, "");
 
   const author =
     metadata.creator ||
     metadata.author ||
     "Unknown Author";
 
   readingRoomEmptyState.classList.add("hidden");
   readingRoomBookList.classList.remove("hidden");
 
   readingRoomBookList.innerHTML = `
     <article class="current-book-card">
 
       <div class="empty-book-cover">
         ▤
       </div>
 
       <div class="current-book-details">
 
         <p class="eyebrow">
           Uploaded EPUB
         </p>
 
         <h4>${escapeHTML(title)}</h4>
 
         <p class="current-book-author">
           by ${escapeHTML(author)}
         </p>
 
         <p class="timer-helper">
           ${escapeHTML(file.name)}
         </p>
 
         <button
           class="primary-button"
           id="reopen-epub-button"
           type="button"
           style="margin-top:16px"
         >
           Continue Reading
         </button>
 
       </div>
 
     </article>
   `;
 
   document
     .getElementById("reopen-epub-button")
     ?.addEventListener("click", () => {
       if (activeEpubRendition) {
         epubReaderView.classList.remove("hidden");
         document.body.style.overflow = "hidden";
       } else if (activeEpubFile) {
         openUploadedEpub(activeEpubFile);
       }
     });
 }
 
 /* ---------------------------------------------------------
    OPEN AN EPUB
    --------------------------------------------------------- */
 
 async function openUploadedEpub(file) {
   if (!file) {
     return;
   }
 
   if (typeof ePub !== "function") {
     alert(
       "The EPUB reader library did not load. " +
       "Please check your internet connection and refresh Book Haven."
     );
 
     return;
   }
 
   try {
     destroyActiveEpub();
 
     activeEpubFile = file;
     activeEpubLocationKey =
       createEpubLocationKey(file);
 
     epubReaderView.classList.remove("hidden");
     document.body.style.overflow = "hidden";
 
     epubLoadingState.classList.remove("hidden");
 
     epubReaderTitle.textContent =
       file.name.replace(/\.epub$/i, "");
 
     epubReaderChapter.textContent =
       "Preparing your book...";
 
     epubProgressText.textContent =
       "0% completed";
 
     epubProgressFill.style.width = "0%";
 
     epubTocPanel.classList.add("hidden");
     epubSettingsPanel.classList.add("hidden");
 
     const fileBuffer =
       await file.arrayBuffer();
 
     activeEpubBook = ePub(fileBuffer);
 
     await activeEpubBook.ready;
 
     const metadata =
       await activeEpubBook.loaded.metadata;
 
     activeEpubNavigation =
       await activeEpubBook.loaded.navigation;
 
     const bookTitle =
       metadata.title ||
       file.name.replace(/\.epub$/i, "");
 
     epubReaderTitle.textContent =
       bookTitle;
 
     renderUploadedEpubCard(
       file,
       metadata
     );

     linkOpenedEpubToBookshelf(
        file,
        metadata
      );
 
     renderEpubTableOfContents(
       activeEpubNavigation
     );
 
     activeEpubRendition =
       activeEpubBook.renderTo(
         epubRenderArea,
         {
           width: "100%",
           height: "100%",
           spread: "none",
           flow: "paginated",
           manager: "default"
         }
       );
 
     applyEpubReaderAppearance();
 
     activeEpubRendition.on(
       "relocated",
       updateEpubProgress
     );
 
     activeEpubRendition.on(
       "rendered",
       () => {
         applyEpubReaderAppearance();
         epubLoadingState.classList.add("hidden");
       }
     );
 
     activeEpubRendition.on(
       "keydown",
       (event) => {
         if (event.key === "ArrowRight") {
           activeEpubRendition.next();
         }
 
         if (event.key === "ArrowLeft") {
           activeEpubRendition.prev();
         }
       }
     );
 
     const savedLocation =
       loadEpubLocation();
 
     if (savedLocation) {
       try {
         await activeEpubRendition.display(
           savedLocation
         );
       } catch (error) {
         await activeEpubRendition.display();
       }
     } else {
       await activeEpubRendition.display();
     }
 
     activeEpubBook.locations
       .generate(1200)
       .then(() => {
         epubLocationsReady = true;
 
         const currentLocation =
           activeEpubRendition.currentLocation();
 
         if (currentLocation) {
           updateEpubProgress(
             currentLocation
           );
         }
       })
       .catch((error) => {
         console.warn(
           "Book Haven could not calculate EPUB progress.",
           error
         );
       });
 
     if (readingRoomStatusText) {
       readingRoomStatusText.textContent =
         `${bookTitle} is ready to read.`;
     }
   } catch (error) {
     console.error(
       "Book Haven could not open this EPUB.",
       error
     );
 
     epubReaderView.classList.add("hidden");
     document.body.style.overflow = "";
 
     alert(
       "Book Haven could not open this EPUB. " +
       "The file may be damaged, protected, or unsupported."
     );
   }
 }
 
 /* ---------------------------------------------------------
    FILE UPLOAD
    --------------------------------------------------------- */
 
 if (epubFileInput) {
   epubFileInput.addEventListener(
     "change",
     async () => {
       const selectedFile =
         epubFileInput.files[0];
 
       if (!selectedFile) {
         return;
       }
 
       if (
         !selectedFile.name
           .toLowerCase()
           .endsWith(".epub")
       ) {
         return;
       }
 
       await openUploadedEpub(
         selectedFile
       );
     }
   );
 }
 
 /* ---------------------------------------------------------
    PAGE NAVIGATION
    --------------------------------------------------------- */
 
 epubPreviousButton?.addEventListener(
   "click",
   async () => {
     if (activeEpubRendition) {
       await activeEpubRendition.prev();
     }
   }
 );
 
 epubNextButton?.addEventListener(
   "click",
   async () => {
     if (activeEpubRendition) {
       await activeEpubRendition.next();
     }
   }
 );
 
 /* ---------------------------------------------------------
    READER PANELS
    --------------------------------------------------------- */
 
 function closeEpubReaderPanels() {
   epubTocPanel?.classList.add("hidden");
   epubSettingsPanel?.classList.add("hidden");
 }
 
 epubTocButton?.addEventListener(
   "click",
   () => {
     epubSettingsPanel?.classList.add("hidden");
     epubTocPanel?.classList.toggle("hidden");
   }
 );
 
 epubSettingsButton?.addEventListener(
   "click",
   () => {
     epubTocPanel?.classList.add("hidden");
     epubSettingsPanel?.classList.toggle(
       "hidden"
     );
   }
 );
 
 closeEpubTocButton?.addEventListener(
   "click",
   () => {
     epubTocPanel?.classList.add("hidden");
   }
 );
 
 closeEpubSettingsButton?.addEventListener(
   "click",
   () => {
     epubSettingsPanel?.classList.add("hidden");
   }
 );
 
 /* ---------------------------------------------------------
    READER APPEARANCE CONTROLS
    --------------------------------------------------------- */
 
 epubFontSize?.addEventListener(
   "input",
   () => {
     epubFontSizeValue.textContent =
       `${epubFontSize.value}%`;
 
     applyEpubReaderAppearance();
   }
 );
 
 epubLineHeight?.addEventListener(
   "input",
   () => {
     epubLineHeightValue.textContent =
       (
         Number(epubLineHeight.value) / 100
       ).toFixed(1);
 
     applyEpubReaderAppearance();
   }
 );
 
 epubReaderTheme?.addEventListener(
   "change",
   applyEpubReaderAppearance
 );
 
 epubPageWidth?.addEventListener(
   "change",
   () => {
     epubReaderView.dataset.pageWidth =
       epubPageWidth.value;
 
     activeEpubRendition?.resize(
       epubRenderArea.clientWidth,
       epubRenderArea.clientHeight
     );
   }
 );
 
 epubReaderView.dataset.pageWidth =
   epubPageWidth?.value || "medium";
 
 /* Update the EPUB page when the Book Haven season changes */
 
 themeSelector?.addEventListener(
   "change",
   () => {
     if (
       epubReaderTheme?.value === "seasonal"
     ) {
       applyEpubReaderAppearance();
     }
   }
 );
 
 /* ---------------------------------------------------------
    AMBIENCE AND CLOSE CONTROLS
    --------------------------------------------------------- */
 
 epubReaderAmbienceButton?.addEventListener(
   "click",
   () => {
     ambienceButton?.click();
   }
 );
 
 closeEpubReaderButton?.addEventListener(
   "click",
   () => {
     epubReaderView.classList.add("hidden");
     closeEpubReaderPanels();
     document.body.style.overflow = "";
   }
 );
 
 /* Keyboard page turning and close */
 
 document.addEventListener(
   "keydown",
   (event) => {
     if (
       !epubReaderView ||
       epubReaderView.classList.contains("hidden")
     ) {
       return;
     }
 
     if (event.key === "ArrowRight") {
       activeEpubRendition?.next();
     }
 
     if (event.key === "ArrowLeft") {
       activeEpubRendition?.prev();
     }
 
     if (event.key === "Escape") {
       closeEpubReaderPanels();
     }
   }
 );

 /* =========================================================
   EPUB READER + READING SESSION CONNECTION
   Uses the existing Book Haven timer and session system
   ========================================================= */

const epubSessionBar =
document.getElementById("epub-session-bar");

const epubSessionBookSelect =
document.getElementById("epub-session-book-select");

const epubSessionTimerDisplay =
document.getElementById("epub-session-timer-display");

const epubStartSessionButton =
document.getElementById("epub-start-session-button");

const epubPauseSessionButton =
document.getElementById("epub-pause-session-button");

const epubFinishSessionButton =
document.getElementById("epub-finish-session-button");

const epubSessionMessage =
document.getElementById("epub-session-message");

/* ---------------------------------------------------------
 BOOK OPTIONS
 --------------------------------------------------------- */

function renderEpubSessionBookOptions() {
if (!epubSessionBookSelect) {
  return;
}

const currentlyReadingBooks = books.filter(
  (book) => book.status === "currently-reading"
);

const previousValue =
  epubSessionBookSelect.value ||
  activeReadingBookId ||
  "";

epubSessionBookSelect.innerHTML = `
  <option value="">
    Select a currently reading book
  </option>

  ${currentlyReadingBooks
    .map((book) => {
      return `
        <option value="${book.id}">
          ${escapeHTML(book.title)} by
          ${escapeHTML(book.author)}
        </option>
      `;
    })
    .join("")}
`;

const matchingBookExists =
  currentlyReadingBooks.some(
    (book) => book.id === previousValue
  );

if (matchingBookExists) {
  epubSessionBookSelect.value =
    previousValue;
} else if (currentlyReadingBooks.length === 1) {
  epubSessionBookSelect.value =
    currentlyReadingBooks[0].id;
}

syncEpubSessionBookSelection();
}

/* ---------------------------------------------------------
 SYNC SELECTED BOOK
 --------------------------------------------------------- */

function syncEpubSessionBookSelection() {
if (!epubSessionBookSelect) {
  return;
}

const selectedBookId =
  epubSessionBookSelect.value;

if (
  sessionIsRunning ||
  sessionIsPaused
) {
  return;
}

activeReadingBookId =
  selectedBookId;

if (readingBookSelect) {
  readingBookSelect.value =
    selectedBookId;
}

renderSelectedReadingBook();
updateEpubSessionInterface();
}

epubSessionBookSelect?.addEventListener(
"change",
syncEpubSessionBookSelection
);

/* ---------------------------------------------------------
 SESSION INTERFACE
 --------------------------------------------------------- */

function updateEpubSessionInterface() {
if (
  !epubSessionTimerDisplay ||
  !epubStartSessionButton ||
  !epubPauseSessionButton ||
  !epubFinishSessionButton
) {
  return;
}

epubSessionTimerDisplay.textContent =
  formatTimer(elapsedSeconds);

const selectedBookId =
  epubSessionBookSelect?.value || "";

const selectedBook = books.find(
  (book) => book.id === selectedBookId
);

epubSessionBookSelect.disabled =
  sessionIsRunning || sessionIsPaused;

if (sessionIsRunning) {
  epubSessionBar?.classList.add(
    "session-active"
  );

  epubStartSessionButton.disabled = true;
  epubPauseSessionButton.disabled = false;
  epubFinishSessionButton.disabled = false;

  epubPauseSessionButton.textContent =
    "Pause";

  if (epubSessionMessage) {
    epubSessionMessage.textContent =
      selectedBook
        ? `Reading ${selectedBook.title}. Your time is being recorded.`
        : "Your reading time is being recorded.";
  }

  return;
}

if (sessionIsPaused) {
  epubSessionBar?.classList.add(
    "session-active"
  );

  epubStartSessionButton.disabled = false;
  epubPauseSessionButton.disabled = false;
  epubFinishSessionButton.disabled = false;

  epubStartSessionButton.textContent =
    "Resume Session";

  epubPauseSessionButton.textContent =
    "Resume";

  if (epubSessionMessage) {
    epubSessionMessage.textContent =
      "Your reading session is paused.";
  }

  return;
}

epubSessionBar?.classList.remove(
  "session-active"
);

epubStartSessionButton.textContent =
  "Start Session";

epubPauseSessionButton.textContent =
  "Pause";

epubStartSessionButton.disabled =
  !selectedBookId;

epubPauseSessionButton.disabled = true;
epubFinishSessionButton.disabled = true;

if (epubSessionMessage) {
  epubSessionMessage.textContent =
    selectedBook
      ? `Ready to track ${selectedBook.title}.`
      : "Select a Bookshelf entry to track time, progress, XP, and streaks.";
}
}

/* ---------------------------------------------------------
 START SESSION
 --------------------------------------------------------- */

epubStartSessionButton?.addEventListener(
"click",
() => {
  const selectedBookId =
    epubSessionBookSelect?.value;

  if (!selectedBookId) {
    alert(
      "Please select a currently reading book first."
    );

    return;
  }

  activeReadingBookId =
    selectedBookId;

  if (readingBookSelect) {
    readingBookSelect.value =
      selectedBookId;
  }

  renderSelectedReadingBook();

  if (!sessionIsPaused) {
    epubSessionStartPercentage =
      getCurrentEpubPercentage();
  }

  startReadingSession();
  updateEpubSessionInterface();
}
);

/* ---------------------------------------------------------
 PAUSE OR RESUME SESSION
 --------------------------------------------------------- */

epubPauseSessionButton?.addEventListener(
"click",
() => {
  pauseReadingSession();
  updateEpubSessionInterface();
}
);

/* ---------------------------------------------------------
 FINISH SESSION
 --------------------------------------------------------- */

epubFinishSessionButton?.addEventListener(
"click",
() => {
  if (
    !sessionIsRunning &&
    !sessionIsPaused
  ) {
    return;
  }
  prepareEpubFinishSessionFields();
  openFinishSessionModal();
  updateEpubSessionInterface();
}
);

/* ---------------------------------------------------------
 KEEP BOTH TIMER SCREENS SYNCHRONIZED
 --------------------------------------------------------- */

setInterval(() => {
updateEpubSessionInterface();
}, 500);

/* ---------------------------------------------------------
 REFRESH EPUB BOOK OPTIONS WHEN BOOK DATA CHANGES
 --------------------------------------------------------- */

const originalRenderEverything =
renderEverything;

renderEverything = function () {
originalRenderEverything();
renderEpubSessionBookOptions();
};

/* ---------------------------------------------------------
 REFRESH WHEN THE EPUB READER OPENS
 --------------------------------------------------------- */

epubFileInput?.addEventListener(
"change",
() => {
  renderEpubSessionBookOptions();
  updateEpubSessionInterface();
}
);

/* ---------------------------------------------------------
 KEEP BOOK SELECTORS SYNCHRONIZED
 --------------------------------------------------------- */

readingBookSelect?.addEventListener(
"change",
() => {
  if (
    !sessionIsRunning &&
    !sessionIsPaused &&
    epubSessionBookSelect
  ) {
    epubSessionBookSelect.value =
      readingBookSelect.value;

    updateEpubSessionInterface();
  }
}
);

/* ---------------------------------------------------------
 INITIAL SETUP
 --------------------------------------------------------- */

renderEpubSessionBookOptions();
updateEpubSessionInterface();

/* =========================================================
   AUTOMATICALLY LINK UPLOADED EPUBS TO THE BOOKSHELF
   ========================================================= */

   function normalizeBookMatchText(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/\.epub$/i, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  
  function findMatchingBookshelfBook(
    file,
    metadata = {}
  ) {
    const epubTitle =
      metadata.title ||
      file.name.replace(/\.epub$/i, "");
  
    const normalizedTitle =
      normalizeBookMatchText(epubTitle);
  
    const normalizedFileName =
      normalizeBookMatchText(file.name);
  
    return books.find((book) => {
      const normalizedBookTitle =
        normalizeBookMatchText(book.title);
  
      return (
        normalizedBookTitle === normalizedTitle ||
        normalizedBookTitle === normalizedFileName
      );
    });
  }
  
  function createBookshelfBookFromEpub(
    file,
    metadata = {}
  ) {
    const title =
      metadata.title ||
      file.name.replace(/\.epub$/i, "");
  
    const author =
      metadata.creator ||
      metadata.author ||
      "Unknown Author";
  
    const existingBook =
      findMatchingBookshelfBook(
        file,
        metadata
      );
  
    if (existingBook) {
      if (existingBook.status !== "currently-reading") {
        books = books.map((book) => {
          if (book.id !== existingBook.id) {
            return book;
          }
  
          return {
            ...book,
            status: "currently-reading"
          };
        });
  
        saveBooks();
        renderEverything();
      }
  
      return existingBook.id;
    }
  
    const newBookId =
      typeof crypto !== "undefined" &&
      crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now());
  
    books.unshift({
      id: newBookId,
      title,
      author,
      genre: "Other",
      status: "currently-reading",
      rating: 0,
      totalPages: 100,
      currentPage: 0,
      cover: "",
      favorite: false,
      createdAt: Date.now(),
      sourceType: "epub",
      epubFileName: file.name,
      epubFileSize: file.size
    });
  
    saveBooks();
    renderEverything();
  
    return newBookId;
  }
  
  function linkOpenedEpubToBookshelf(
    file,
    metadata = {}
  ) {
    const linkedBookId =
      createBookshelfBookFromEpub(
        file,
        metadata
      );
  
    activeReadingBookId =
      linkedBookId;
  
    renderEpubSessionBookOptions();
  
    if (epubSessionBookSelect) {
      epubSessionBookSelect.value =
        linkedBookId;
    }
  
    if (readingBookSelect) {
      readingBookSelect.value =
        linkedBookId;
    }
  
    renderSelectedReadingBook();
    updateEpubSessionInterface();
  
    if (epubSessionMessage) {
      const linkedBook = books.find(
        (book) => book.id === linkedBookId
      );
  
      epubSessionMessage.textContent =
        linkedBook
          ? `${linkedBook.title} was linked to your Bookshelf and is ready to track.`
          : "This EPUB is ready to track.";
    }
  }

  /* =========================================================
   EPUB SESSION PERCENTAGE TRACKING
   ========================================================= */

const epubProgressFields =
document.getElementById("epub-progress-fields");

const sessionStartProgress =
document.getElementById("session-start-progress");

const sessionEndProgress =
document.getElementById("session-end-progress");

let epubSessionStartPercentage = null;
let currentEpubPercentage = 0;

function getCurrentEpubPercentage() {
if (
  !activeEpubBook ||
  !activeEpubRendition ||
  !epubLocationsReady
) {
  return currentEpubPercentage || 0;
}

try {
  const location =
    activeEpubRendition.currentLocation();

  const cfi =
    location?.start?.cfi || "";

  if (!cfi) {
    return currentEpubPercentage || 0;
  }

  const percentage =
    activeEpubBook.locations
      .percentageFromCfi(cfi) || 0;

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(percentage * 100)
    )
  );
} catch (error) {
  return currentEpubPercentage || 0;
}
}

function prepareEpubFinishSessionFields() {
    const linkedBook = books.find(
      (book) => book.id === activeReadingBookId
    );
  
    const isEpubSession =
      linkedBook?.sourceType === "epub" &&
      activeEpubRendition;
  
    if (!isEpubSession) {
      epubProgressFields?.classList.add("hidden");
      return;
    }
  
    const startingPercentage =
      epubSessionStartPercentage ?? 0;
  
    const endingPercentage =
      getCurrentEpubPercentage();
  
    epubProgressFields?.classList.remove("hidden");
  
    if (sessionStartProgress) {
      sessionStartProgress.value =
        `${startingPercentage}%`;
    }
  
    if (sessionEndProgress) {
      sessionEndProgress.value =
        `${endingPercentage}%`;
    }
  
    if (sessionStartPage) {
      sessionStartPage.value =
        startingPercentage;
    }
  
    if (sessionEndPage) {
      sessionEndPage.value =
        endingPercentage;
      sessionEndPage.max = 100;
    }
  
    if (finishSessionBookName) {
      finishSessionBookName.textContent =
        `${linkedBook.title} progressed from ` +
        `${startingPercentage}% to ${endingPercentage}%.`;
    }
  }

  const originalResetTimerForEpub =
  resetTimer;

resetTimer = function () {
  originalResetTimerForEpub();
  epubSessionStartPercentage = null;
  updateEpubSessionInterface();
};