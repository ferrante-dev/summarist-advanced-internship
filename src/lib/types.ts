export type Book = {
  id: string;
  author: string;
  title: string;
  subTitle: string;
  imageLink: string;
  audioLink: string;
  totalRating: number;
  averageRating: number;
  keyIdeas: number;
  type: string;
  status: string;
  subscriptionRequired: boolean;
  summary: string;
  tags: string[];
  bookDescription: string;
  authorDescription: string;
};

export type CatalogStatus = "selected" | "recommended" | "suggested";

export type Plan = "basic" | "premium" | "premium-plus";

export type Profile = {
  uid: string;
  email: string | null;
  guest: boolean;
};

export type LibraryEntry = Pick<
  Book,
  "id" | "title" | "author" | "imageLink" | "subTitle" | "subscriptionRequired"
> & {
  saved: boolean;
  finished: boolean;
};
