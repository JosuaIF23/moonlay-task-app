export type User = {
  id: number;
  name: string;
  username: string;
  created_at: string;
};

export type Task = {
  id: number;
  title: string;
  description: string | null;
  status: "Todo" | "In Progress" | "Done";
  deadline: string | null;
  assignee_id: number | null;
  assignee: User | null;
  created_at: string;
  updated_at: string;
};