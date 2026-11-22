import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    scrollRestorationBehavior: "smooth",
    defaultHashScrollIntoView: { behavior: "smooth", block: "start" },
    defaultPreloadStaleTime: 0,
  });

  return router;
};
