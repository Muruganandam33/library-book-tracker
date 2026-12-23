from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# In-memory storage: books reset when the application restarts.
books = [
    {"id": 1, "title": "The Alchemist", "author": "Paulo Coelho", "status": "Available"},
    {"id": 2, "title": "Wings of Fire", "author": "A. P. J. Abdul Kalam", "status": "Issued"},
    {"id": 3, "title": "Atomic Habits", "author": "James Clear", "status": "Available"},
]
next_id = 4


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/books", methods=["GET"])
def list_books():
    search = request.args.get("search", "").strip().lower()
    status = request.args.get("status", "").strip().lower()

    result = books
    if search:
        result = [book for book in result
                  if search in book["title"].lower() or search in book["author"].lower()]
    if status == "available":
        result = [book for book in result if book["status"] == "Available"]
    elif status == "issued":
        result = [book for book in result if book["status"] == "Issued"]

    return jsonify(result)


@app.route("/api/books", methods=["POST"])
def add_book():
    global next_id
    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()
    author = data.get("author", "").strip()

    if not title or not author:
        return jsonify({"error": "Book title and author are required."}), 400

    book = {"id": next_id, "title": title, "author": author, "status": "Available"}
    books.append(book)
    next_id += 1
    return jsonify(book), 201


@app.route("/api/books/<int:book_id>/issue", methods=["PUT"])
def issue_book(book_id):
    book = next((item for item in books if item["id"] == book_id), None)
    if book is None:
        return jsonify({"error": "Book not found."}), 404
    if book["status"] == "Issued":
        return jsonify({"error": "This book is already issued."}), 409

    book["status"] = "Issued"
    return jsonify(book)


@app.route("/api/books/<int:book_id>/return", methods=["PUT"])
def return_book(book_id):
    book = next((item for item in books if item["id"] == book_id), None)
    if book is None:
        return jsonify({"error": "Book not found."}), 404
    if book["status"] == "Available":
        return jsonify({"error": "This book is already available."}), 409

    book["status"] = "Available"
    return jsonify(book)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
