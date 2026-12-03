import { Link, type LinkProps } from "react-router-dom";
import { cn } from "../lib/cn";

export default function TextLink({ className, ...props }: LinkProps) {
  return (
    <Link
      className={cn("font-medium text-accent hover:underline", className)}
      {...props}
    />
  );
}
