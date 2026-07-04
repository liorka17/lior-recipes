import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { catchError, map, Observable, of } from 'rxjs';
import { SAMPLE_RECIPES } from '../data/sample-recipes';
import { Recipe } from '../models/recipe';

@Injectable({
  providedIn: 'root'
})
export class RecipesService {

  private collectionName = 'recipes';

  constructor(
    private afs: AngularFirestore,
    private storage: AngularFireStorage
  ) { }

  getRecipes(): Observable<Recipe[]> {
    return this.afs
      .collection<Recipe>(this.collectionName, ref => ref.orderBy('createdAt', 'desc'))
      .snapshotChanges()
      .pipe(
        map(actions =>
          actions.map(action => {
            const data = action.payload.doc.data() as Recipe;
            const id = action.payload.doc.id;
            return { id, ...data };
          })
        )
      );
  }

  getRecipesForDisplay(): Observable<Recipe[]> {
    return this.getRecipes().pipe(
      map(recipes => recipes.length > 0 ? recipes : SAMPLE_RECIPES),
      catchError(() => of(SAMPLE_RECIPES))
    );
  }

  async addRecipe(recipe: Recipe, imageFile?: File): Promise<void> {
    const imageData = imageFile ? await this.uploadImage(imageFile) : {};
    await this.afs.collection(this.collectionName).add({
      ...recipe,
      ...imageData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  async updateRecipe(id: string, recipe: Recipe, imageFile?: File, oldImagePath?: string): Promise<void> {
    const imageData = imageFile ? await this.uploadImage(imageFile) : {};

    if (imageFile && oldImagePath) {
      await this.deleteImage(oldImagePath);
    }

    await this.afs.collection(this.collectionName).doc(id).update({
      ...recipe,
      ...imageData,
      updatedAt: new Date()
    });
  }

  async deleteRecipe(recipe: Recipe): Promise<void> {
    if (!recipe.id) {
      return;
    }

    await this.afs.collection(this.collectionName).doc(recipe.id).delete();

    if (recipe.imagePath) {
      await this.deleteImage(recipe.imagePath);
    }
  }

  private async uploadImage(file: File): Promise<Pick<Recipe, 'imageUrl' | 'imagePath'>> {
    const cleanName = file.name.replace(/[^a-zA-Z0-9.]/g, '-');
    const imagePath = `recipes/${Date.now()}-${cleanName}`;
    const ref = this.storage.ref(imagePath);

    await this.storage.upload(imagePath, file);
    const imageUrl = await ref.getDownloadURL().toPromise();

    return { imageUrl, imagePath };
  }

  private async deleteImage(imagePath: string): Promise<void> {
    try {
      await this.storage.ref(imagePath).delete().toPromise();
    } catch (error) {
      console.log('Image delete skipped', error);
    }
  }
}
