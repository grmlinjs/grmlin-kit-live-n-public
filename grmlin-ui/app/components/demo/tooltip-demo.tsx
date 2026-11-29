import { buttonVariants } from "@/registry/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/components/ui/tooltip";

export default function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger className={buttonVariants({ variant: "outline" })}>
        Hover
      </TooltipTrigger>
      <TooltipContent>
          <p>Add to library</p>
        </TooltipContent>
    </Tooltip>
  );
}
