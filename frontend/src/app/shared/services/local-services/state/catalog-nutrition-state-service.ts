import { BehaviorSubject} from "rxjs";

import { Injectable } from "@angular/core";
import { CorpNutritionItemFormModel } from "@shared/models/forms/corp-nutrition-item.form";



@Injectable({ providedIn: "root" })
export class CatalogNutritionStateService {
	public _nutritionItemFormData$ = new BehaviorSubject<CorpNutritionItemFormModel| null >(null);
  public _supplyId$ = new BehaviorSubject<number | null>(null);
  public _nutritionGetLoaded$ = new BehaviorSubject<boolean>(false);

  get currentNutritionItemFormData(){
    return this._nutritionItemFormData$.value;
  }

  get currentNutritionGetLoadStatus(){
    return this._nutritionGetLoaded$.value;
  }


  setNutritionItemFormData(currentNutritionItem: CorpNutritionItemFormModel){
    this._nutritionItemFormData$.next(currentNutritionItem);
  }

  setNutritionGetLoaded(status: boolean){
    this._nutritionGetLoaded$.next(status);
  }

  
}