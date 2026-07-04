export interface Recipe {
  id?: string;
  title: string;
  category: string;
  prepTime: number;
  difficulty: string;
  description: string;
  ingredients: string;
  imageUrl?: string;
  imagePath?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
