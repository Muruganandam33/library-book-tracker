const tableBody = document.getElementById("bookTableBody");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const message = document.getElementById("message");

function showMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);
}

async function loadBooks() {
    const params = new URLSearchParams({
        search: searchInput.value.trim(),
        status: statusFilter.value
    });
    const response = await fetch(`/api/books?${params}`);
    const filteredBooks = await response.json();

    tableBody.innerHTML = "";
    document.getElementById("resultCount").textContent =
        `${filteredBooks.length} ${filteredBooks.length === 1 ? "book" : "books"}`;
    document.getElementById("emptyState").hidden = filteredBooks.length !== 0;

    filteredBooks.forEach(book => {
        const row = document.createElement("tr");
        const titleCell = document.createElement("td");
        const authorCell = document.createElement("td");
        const statusCell = document.createElement("td");
        const actionCell = document.createElement("td");

        titleCell.textContent = book.title;
        authorCell.textContent = book.author;

        const badge = document.createElement("span");
        badge.className = `status ${book.status.toLowerCase()}`;
        badge.textContent = book.status;
        statusCell.appendChild(badge);

        const button = document.createElement("button");
        button.className = "action-btn";
        button.textContent = book.status === "Available" ? "Issue book" : "Return book";
        button.addEventListener("click", () => updateBookStatus(book));
        actionCell.appendChild(button);

        row.append(titleCell, authorCell, statusCell, actionCell);
        tableBody.appendChild(row);
    });

    // Fetch the full catalogue for the summary cards, independent of filters.
    const allResponse = await fetch("/api/books");
    const allBooks = await allResponse.json();
    document.getElementById("totalCount").textContent = allBooks.length;
    document.getElementById("availableCount").textContent =
        allBooks.filter(book => book.status === "Available").length;
    document.getElementById("issuedCount").textContent =
        allBooks.filter(book => book.status === "Issued").length;
}

async function updateBookStatus(book) {
    const action = book.status === "Available" ? "issue" : "return";
    const response = await fetch(`/api/books/${book.id}/${action}`, { method: "PUT" });
    const result = await response.json();
    if (!response.ok) {
        showMessage(result.error || "Unable to update book status.", true);
        return;
    }
    showMessage(`"${book.title}" marked as ${result.status.toLowerCase()}.`);
    await loadBooks();
}

document.getElementById("addBookForm").addEventListener("submit", async event => {
    event.preventDefault();
    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();

    const response = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, author })
    });
    const result = await response.json();

    if (!response.ok) {
        showMessage(result.error || "Unable to add book.", true);
        return;
    }

    event.target.reset();
    searchInput.value = "";
    statusFilter.value = "all";
    showMessage(`"${result.title}" added successfully.`);
    await loadBooks();
});

searchInput.addEventListener("input", loadBooks);
statusFilter.addEventListener("change", loadBooks);
loadBooks().catch(() => showMessage("Could not load books. Please refresh the page.", true));
