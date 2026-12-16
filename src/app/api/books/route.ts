import { NextRequest, NextResponse } from "next/server";
import type { Book } from "@/lib/types";

const BASE = "https://us-central1-summaristt.cloudfunctions.net";

const VALID_STATUSES = new Set(["selected", "recommended", "suggested"]);

function isBook(value: unknown): value is Book {
  if (!value || typeof value !== "object") {
    return false;
  }

  const book = value as Partial<Book>;

  return (
    typeof book.id === "string" &&
    typeof book.title === "string" &&
    typeof book.author === "string" &&
    typeof book.imageLink === "string" &&
    typeof book.audioLink === "string" &&
    typeof book.subscriptionRequired === "boolean"
  );
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const status = params.get("status");
  const id = params.get("id");
  const search = params.get("search");

  let endpoint: string;
  let singleBook = false;

  if (status && VALID_STATUSES.has(status) && id === null && search === null) {
    endpoint = "getBooks?" + new URLSearchParams({ status });
  } else if (
    id &&
    /^[\w-]{1,100}$/.test(id) &&
    status === null &&
    search === null
  ) {
    endpoint = "getBook?" + new URLSearchParams({ id });

    singleBook = true;
  } else if (
    search !== null &&
    search.trim().length <= 100 &&
    status === null &&
    id === null
  ) {
    if (!search.trim()) {
      return NextResponse.json([]);
    }

    endpoint =
      "getBooksByAuthorOrTitle?" +
      new URLSearchParams({
        search: search.trim(),
      });
  } else {
    return NextResponse.json(
      { error: "Invalid book request." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${BASE}/${endpoint}`, {
      signal: AbortSignal.timeout(12000),
      next: { revalidate: 120 },
    });

    if (singleBook && response.status === 404) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    if (!response.ok) {
      throw new Error("Failed to fetch books.");
    }

    const data: unknown = await response.json();

    const books = (Array.isArray(data) ? data : [data]).filter(isBook);

    if (singleBook) {
      const book = books.find((book) => book.id === id);

      return book
        ? NextResponse.json(book)
        : NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    if (!Array.isArray(data) && !isBook(data)) {
      throw new Error("Unexpected API response.");
    }

    return NextResponse.json(books);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Unable to retrieve books. Please try again.",
      },
      { status: 502 },
    );
  }
}
