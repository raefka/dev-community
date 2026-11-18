export type AdminRole = "USER" | "ADMIN";

export interface Paginated<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AdminUser {
  id: number;
  email: string;
  name: string | null;
  image: string | null;
  city: string | null;
  role: AdminRole;
  googleId: string | null;
  telegramId: string | null;
  createdAt: string;
  _count: {
    projects: number;
    Events: number;
    Bookings: number;
    messages: number;
    cvs: number;
  };
}

export interface AdminProject {
  id: number;
  title: string;
  repoUrl: string;
  image: string | null;
  userId: number;
  createdAt: string;
  user: {
    id: number;
    name: string | null;
    email: string;
    image: string | null;
  };
  _count: {
    comments: number;
  };
}

export interface AdminEvent {
  id: number;
  title: string;
  location: string;
  startTime: string;
  endTime: string;
  isOnline: boolean;
  nbrOfParticipants: number;
  userId: number;
  createdAt: string;
  user: {
    id: number;
    name: string | null;
    email: string;
    image: string | null;
  };
  _count: {
    Bookings: number;
  };
}

export interface AdminStats {
  totals: {
    users: number;
    admins: number;
    projects: number;
    comments: number;
    events: number;
    upcomingEvents: number;
    bookings: number;
    confirmedBookings: number;
    channels: number;
    messages: number;
    cvs: number;
    analyses: number;
    notifications: number;
    unreadNotifications: number;
  };
  new: {
    users7d: number;
    users30d: number;
    projects30d: number;
    events30d: number;
  };
  growth: {
    date: string;
    users: number;
    projects: number;
    events: number;
  }[];
  topTechnologies: {
    name: string;
    count: number;
  }[];
  recent: {
    users: {
      id: number;
      name: string | null;
      email: string;
      image: string | null;
      role: AdminRole;
      createdAt: string;
    }[];
    projects: AdminProject[];
    events: AdminEvent[];
    bookings: {
      id: number;
      status: string;
      createdAt: string;
      user: { id: number; name: string | null; email: string };
      event: { id: number; title: string };
    }[];
  };
}
