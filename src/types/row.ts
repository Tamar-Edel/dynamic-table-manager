// Row type definition: id, content, and optional schedule.
import type { Schedule } from "./schedule";

export type Row = {
  id: string;
  text: string;
  schedule?: Schedule;
};
