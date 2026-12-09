import React from "react";
import { StaticRouter } from "react-router-dom";
import { AppContent } from "./App";

export function createServerApp(pathname: string) {
  return (
    <StaticRouter location={pathname}>
      <AppContent />
    </StaticRouter>
  );
}
