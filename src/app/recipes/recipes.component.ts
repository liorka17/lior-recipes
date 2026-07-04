import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { Recipe } from '../models/recipe';
import { RecipesService } from '../services/recipes.service';

@Component({
  selector: 'app-recipes',
  templateUrl: './recipes.component.html',
  styleUrls: ['./recipes.component.css']
})
export class RecipesComponent {

  recipes$: Observable<Recipe[]>;

  constructor(private recipesService: RecipesService) {
    this.recipes$ = this.recipesService.getRecipesForDisplay();
  }
}
