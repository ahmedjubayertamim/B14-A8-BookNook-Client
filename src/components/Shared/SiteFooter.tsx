import Link from "next/link";
import { BookOpen, Mail } from "lucide-react";

const socialLinks = [
  { label: "GitHub", href: "https://github.com/ahmedjubayertamim/B14-A8-BookNook-Client" },
  { label: "X", href: "https://x.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-[#20332d] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="rounded-xl bg-amber-700 p-2">
              <BookOpen size={22} />
            </span>
            <span className="text-xl font-bold">
              Book<span className="text-amber-300">Nook</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm leading-7 text-gray-300">
            A welcoming online library to discover stories, share books, and
            make reading part of every day.
          </p>
        </div>

        <div>
          <h2 className="font-semibold">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-gray-300">
            <li className="flex items-center gap-2">
              <Mail size={16} />
              <a
                className="hover:text-amber-200"
                href="https://github.com/ahmedjubayertamim/B14-A8-BookNook-Client/issues"
                target="_blank"
                rel="noreferrer"
              >
                Contact via GitHub
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-semibold">Connect</h2>
          <ul className="mt-4 flex flex-wrap gap-4 text-sm text-gray-300">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-amber-200"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-6 py-5 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} BookNook. All rights reserved.
      </div>
    </footer>
  );
}
