"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/registry/components/ui/badge";
import { SidebarPageTreeComponents } from "fumadocs-ui/components/sidebar/page-tree";
import { Link, useLocation } from "react-router";

export const Folder: SidebarPageTreeComponents["Folder"] = ({
  children,
  item,
}) => {
  return (
    <div className="not-first:mt-8 flex flex-col gap-2">
      <div className="px-2 uppercase text-xs font-medium text-muted-foreground">
        {item.name}
      </div>
      <div className="[&_a]:text-foreground [&_a]:hover:text-foreground">
        {children}
      </div>
    </div>
  );
};

export const Item: SidebarPageTreeComponents["Item"] = ({ item }) => {
  const { pathname } = useLocation();

  // If the item is a new component, add a new badge to the sidebar
  const isNew = newPages.some((page) => (item.url as string)?.endsWith(page));

  return (
    <Link
      to={item.url}
      className={cn(
        "flex items-center justify-between py-2 ps-3 pe-2 -ml-1 rounded-lg",
        {
          "bg-muted": pathname === item.url,
        },
      )}
    >
      <span>{item.name}</span>

      {isNew && (
        <Badge
          variant="secondary"
          className="ml-2 px-1.5 py-0.5 text-xs font-medium bg-primary/15 text-primary dark:bg-primary/20 dark:text-primary border-0"
        >
          New
        </Badge>
      )}
    </Link>
  );
};

const newPages = ["components/drawer-base"];
