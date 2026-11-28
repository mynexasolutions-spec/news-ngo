import { ViewTransition } from "react";

/**
 * Wrap each page's content so route changes cross-fade: the old page fades out quickly and the
 * new one rises in. Header, footer and floating buttons live in the root layout and stay put.
 * Browsers without the View Transitions API simply switch pages instantly.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
