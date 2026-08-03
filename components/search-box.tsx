"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export function SearchBox({
  paramName = "q",
  placeholder = "Search...",
}: {
  paramName?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState("");

  const currentQuery = useMemo(() => searchParams.get(paramName) ?? "", [paramName, searchParams]);

  useEffect(() => {
    setValue(currentQuery);
  }, [currentQuery]);

  useEffect(() => {
    const trimmedValue = value.trim();
    const shouldApply = trimmedValue !== currentQuery.trim();

    if (!shouldApply) {
      return;
    }

    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (trimmedValue) {
        params.set(paramName, trimmedValue);
      } else {
        params.delete(paramName);
      }
      params.delete("page");

      const nextQuery = params.toString();
      const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      router.replace(nextUrl);
      router.refresh();
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [currentQuery, paramName, pathname, router, searchParams, value]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      const params = new URLSearchParams(searchParams.toString());
      const trimmedValue = value.trim();
      if (trimmedValue) {
        params.set(paramName, trimmedValue);
      } else {
        params.delete(paramName);
      }
      params.delete("page");
      const nextQuery = params.toString();
      const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      router.replace(nextUrl);
    }
  }

  function clearSearch() {
    setValue("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete(paramName);
    params.delete("page");
    const nextQuery = params.toString();
    const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    router.replace(nextUrl);
    router.refresh();
  }

  return (
    <div className="flex w-full max-w-[320px] items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-3 py-2 shadow-sm">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full border-none bg-transparent p-0 text-sm outline-none"
        aria-label={placeholder}
      />
      {value ? (
        <button
          type="button"
          onClick={clearSearch}
          className="text-xs font-semibold text-[var(--accent-dark)]"
        >
          Clear
        </button>
      ) : null}
    </div>
  );
}