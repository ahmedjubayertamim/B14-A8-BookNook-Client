"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Loader2 } from "lucide-react";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { getBooks, type Book } from "@/lib/book-api";

const slides = [
  {
    eyebrow: "A library for curious minds",
    title: "Find a story worth staying up for.",
    description:
      "Explore a growing community library and discover your next favourite read.",
    tone: "from-[#20332d] to-[#48634f]",
    art: "A New Chapter",
  },
  {
    eyebrow: "Share what you love",
    title: "Every shelf has room for one more.",
    description:
      "Add a book to BookNook and help another reader find something wonderful.",
    tone: "from-[#70452f] to-[#b47743]",
    art: "Share a Story",
  },
  {
    eyebrow: "Read, return, repeat",
    title: "Good books are better when shared.",
    description:
      "Borrow an available title, enjoy it for a while, and pass it along.",
    tone: "from-[#394e70] to-[#647c9b]",
    art: "Read Together",
  },
];

export default function HomeCollections() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getBooks("", "", 1, 6)
      .then((response) => {
        if (active) setBooks(response.data.books);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load new arrivals."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Swiper
        modules={[Autoplay, Pagination]}
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        loop
        aria-label="BookNook featured slides"
        className="booknook-home-swiper"
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.eyebrow}>
            <section
              aria-label={slide.eyebrow}
              className={`relative overflow-hidden bg-gradient-to-br ${slide.tone} text-white`}
            >
              <div className="mx-auto grid min-h-[440px] max-w-7xl items-center gap-10 px-6 py-16 md:grid-cols-[1.2fr_0.8fr] md:py-24">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-200">
                    {slide.eyebrow}
                  </p>
                  <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
                    {slide.title}
                  </h1>
                  <p className="mt-6 max-w-xl text-lg leading-8 text-white/80">
                    {slide.description}
                  </p>
                  <Link
                    href="/books"
                    className="mt-8 inline-flex items-center gap-2 rounded-lg bg-amber-200 px-6 py-3 font-semibold text-gray-900 transition hover:bg-amber-100"
                  >
                    Browse Books <ArrowRight size={18} />
                  </Link>
                </div>

                <div className="hidden justify-center md:flex" aria-hidden="true">
                  <div className="relative flex h-72 w-56 -rotate-3 flex-col justify-between rounded-r-2xl bg-[#f1d29a] p-7 text-[#293e35] shadow-2xl">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.25em]">BOOKNOOK EDITION</p>
                      <p className="mt-8 text-4xl font-bold leading-tight">{slide.art}</p>
                    </div>
                    <BookOpen size={42} />
                    <p className="text-xs font-medium tracking-widest">OPEN A BOOK. FIND A WORLD.</p>
                  </div>
                </div>
              </div>
            </section>
          </SwiperSlide>
        ))}
      </Swiper>

      <section className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-700">
              Fresh on the shelf
            </p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">New Arrivals</h2>
          </div>
          <Link
            href="/books"
            className="inline-flex items-center gap-2 font-semibold text-amber-800 hover:underline"
          >
            View all books <ArrowRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Loader2 className="animate-spin text-amber-700" size={32} />
          </div>
        ) : error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-5 text-red-700">
            {error}
          </p>
        ) : books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <BookOpen className="mx-auto text-gray-400" size={36} />
            <p className="mt-3 font-semibold text-gray-800">No books have been added yet.</p>
            <Link href="/books" className="mt-3 inline-block text-amber-800 underline">
              Explore the library
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <article
                key={book._id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Link
                  href={`/books/${book._id}`}
                  aria-label={`View ${book.title}`}
                  className="relative flex h-64 items-center justify-center bg-[#f2eee7]"
                >
                  {book.coverImage ? (
                    <Image
                      src={book.coverImage}
                      alt={book.title}
                      width={240}
                      height={320}
                      unoptimized
                      className="h-full w-full object-contain p-4"
                    />
                  ) : (
                    <BookOpen size={48} className="text-amber-800/50" />
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                    {book.category}
                  </span>
                  <h3 className="mt-3 line-clamp-2 text-lg font-bold text-gray-900">
                    {book.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-600">By {book.author}</p>
                  <Link
                    href={`/books/${book._id}`}
                    className="mt-auto pt-5 text-sm font-semibold text-amber-800 hover:underline"
                  >
                    View Details <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
