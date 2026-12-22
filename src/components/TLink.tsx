"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { getLenis, scrollToTarget } from "@/lib/motion";

type Props = Omit<ComponentProps<typeof Link>, "href" | "transitionTypes"> & {
  href: string;
  /** "morph" carries the project picture across, "back" reverses the page wipe, "none" just swaps the page. */
  move?: "forward" | "back" | "morph" | "none";
};

/** Internal link: glides to sections on this page and picks the page transition everywhere else. */
export default function TLink({ href, move = "forward", onClick, ...rest }: Props) {
  const pathname = usePathname();
  const [path, hash] = href.split("#");
  const here = hash !== undefined && (path === "" || path === pathname);

  return (
    <Link
      {...rest}
      href={href}
      // A link to a section of this page has nothing to fetch.
      prefetch={here ? false : undefined}
      transitionTypes={[`nav-${move}`]}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (here || href === pathname) {
          e.preventDefault();
          getLenis()?.start();
          scrollToTarget(hash ? `#${hash}` : 0);
          return;
        }
        getLenis()?.stop();
      }}
    />
  );
}
