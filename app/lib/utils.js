import { clsx } from "../../vendor/utils.js";
import { twMerge } from "../../vendor/utils.js";
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
