"use client";

import * as React from "react";
import { Popover as PopoverNamespace } from "radix-ui";
import { cn } from "@/lib/utils";

const Popover = PopoverNamespace.Root;
const PopoverTrigger = PopoverNamespace.Trigger;
const PopoverAnchor = PopoverNamespace.Anchor;

const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverNamespace.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverNamespace.Content>
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <PopoverNamespace.Portal>
    <PopoverNamespace.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-72 rounded-lg border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className
      )}
      {...props}
    />
  </PopoverNamespace.Portal>
));
PopoverContent.displayName = PopoverNamespace.Content.displayName;

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
