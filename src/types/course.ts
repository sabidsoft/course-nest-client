export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  duration: string;
  imageUrl: string | null;
  instructorId: string;
  createdAt: string;
  updatedAt: string;
  instructor: {
    id: string;
    name: string;
  };
}