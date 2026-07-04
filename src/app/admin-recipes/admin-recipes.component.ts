import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { Recipe } from '../models/recipe';
import { RecipesService } from '../services/recipes.service';

@Component({
  selector: 'app-admin-recipes',
  templateUrl: './admin-recipes.component.html',
  styleUrls: ['./admin-recipes.component.css']
})
export class AdminRecipesComponent {

  recipeForm: FormGroup;
  recipes$: Observable<Recipe[]>;
  selectedRecipe?: Recipe;
  selectedFile?: File;
  imagePreview = '';
  formStatus = 'הוספה';
  isSaving = false;
  message = '';

  constructor(
    private fb: FormBuilder,
    private recipesService: RecipesService
  ) {
    this.recipeForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      category: ['', Validators.required],
      prepTime: [20, [Validators.required, Validators.min(1)]],
      difficulty: ['קל', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10)]],
      ingredients: ['', [Validators.required, Validators.minLength(5)]]
    });

    this.recipes$ = this.recipesService.getRecipes();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    this.selectedFile = input.files[0];

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };
    reader.readAsDataURL(this.selectedFile);
  }

  async onSubmit(): Promise<void> {
    if (this.recipeForm.invalid) {
      this.recipeForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.message = '';

    const recipeData: Recipe = this.recipeForm.value;

    try {
      if (this.selectedRecipe?.id) {
        await this.recipesService.updateRecipe(
          this.selectedRecipe.id,
          recipeData,
          this.selectedFile,
          this.selectedRecipe.imagePath
        );
        this.message = 'המתכון עודכן בהצלחה';
      } else {
        await this.recipesService.addRecipe(recipeData, this.selectedFile);
        this.message = 'המתכון נשמר בהצלחה';
      }

      this.resetForm();
    } catch (error) {
      console.log(error);
      this.message = 'אירעה שגיאה בשמירה. נסה שוב בעוד רגע.';
    } finally {
      this.isSaving = false;
    }
  }

  editRecipe(recipe: Recipe): void {
    this.selectedRecipe = recipe;
    this.formStatus = 'עדכון';
    this.selectedFile = undefined;
    this.imagePreview = recipe.imageUrl || '';

    this.recipeForm.patchValue({
      title: recipe.title,
      category: recipe.category,
      prepTime: recipe.prepTime,
      difficulty: recipe.difficulty,
      description: recipe.description,
      ingredients: recipe.ingredients
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async deleteRecipe(recipe: Recipe): Promise<void> {
    const approved = confirm(`למחוק את המתכון "${recipe.title}"?`);

    if (!approved) {
      return;
    }

    try {
      await this.recipesService.deleteRecipe(recipe);
      this.message = 'המתכון נמחק בהצלחה';
      if (this.selectedRecipe?.id === recipe.id) {
        this.resetForm();
      }
    } catch (error) {
      console.log(error);
      this.message = 'אירעה שגיאה במחיקה';
    }
  }

  resetForm(): void {
    this.recipeForm.reset({
      title: '',
      category: '',
      prepTime: 20,
      difficulty: 'קל',
      description: '',
      ingredients: ''
    });
    this.selectedRecipe = undefined;
    this.selectedFile = undefined;
    this.imagePreview = '';
    this.formStatus = 'הוספה';
  }
}
