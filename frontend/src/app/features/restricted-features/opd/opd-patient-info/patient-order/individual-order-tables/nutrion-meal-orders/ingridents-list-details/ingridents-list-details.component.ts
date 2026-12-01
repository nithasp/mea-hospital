import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { IngredientObj } from '@shared/models/view/corp-nutrition-item.view';
import { sumBy } from 'lodash';

@Component({
  selector: 'app-ingridents-list-details',
  templateUrl: './ingridents-list-details.component.html',
  styleUrls: ['./ingridents-list-details.component.scss']
})
export class IngridentsListDetailsComponent implements OnChanges {
  @Input() ingredient_list: IngredientObj[] = [];

  public totalCalories: number = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if(changes["ingredient_list"]) this.getTotalCalories();
  }

  public getTotalCalories() {
    this.totalCalories = sumBy(this.ingredient_list, item => item.calorie) ?? 0;
  }
}
