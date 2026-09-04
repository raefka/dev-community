export type ChatUser = {
  id: number;
  email: string;
  name: string | null;
};

export type Channel = {
  id: number;
  name: string;
  description: string | null;
  members: { user: ChatUser }[];
  _count: { messages: number };
};

export type Message = {
  id: number;
  content: string;
  user: ChatUser;
  createdAt: string;
};
