import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { INutritionMealPrepare } from "@shared/models/interfaces/http/INutritionMealPrepare";
import { INutritionMealPrepareSummary } from "@shared/models/interfaces/http/INutritionMealPrepareSummary";
import { NutritionMealPrepareViewModel } from "@shared/models/view/nutrition-meal.view";
import { NutritionMealPrepareSummaryViewModel } from "@shared/models/view/nutrition-meal-summary.view";

import { NutritionMealHttpService } from "../http/nutrition-meal-http.service";
import { IRawMaterialExpenseFilters } from "@shared/models/interfaces/filters/IRawMaterialExpenseFilters";
import { NutritionRawMaterialExpenseViewModel } from "@shared/models/view/nutrition-raw-material-expense.view";
import { NutritionRawMaterialExpensePayload } from "@shared/models/payload/nutrition-raw-material-expense.payload";

@Injectable()
export class NutritionMealWrapperService {
	constructor(private nutritionMealHttpService: NutritionMealHttpService) {}

	getAllNutritionMealList(searchFilters: any): Observable<IDataV2<NutritionMealPrepareViewModel>> {
		return this.nutritionMealHttpService.getAllNutritionMealList(searchFilters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map((item: INutritionMealPrepare) =>
						NutritionMealPrepareViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAllSummaryNutritionMealList(searchFilters: any): any {
		return this.nutritionMealHttpService.getAllSummaryNutritionMealList(searchFilters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map((item: INutritionMealPrepareSummary) =>
						NutritionMealPrepareSummaryViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	undoCancelNutritionMeal(payload: any): Observable<string> {
		return this.nutritionMealHttpService.undoCancelNutritionMeal(payload);
	}

	cancelNutritionMeal(payload: any): Observable<string> {
		return this.nutritionMealHttpService.cancelNutritionMeal(payload);
	}

	acceptNutritionMeal(payload: any): Observable<string> {
		return this.nutritionMealHttpService.acceptNutritionMeal(payload);
	}

	getSticker(param: any): Observable<any> {
		return this.nutritionMealHttpService.getSticker(param);
	}

	getPdfSummary(payload: any): Observable<any> {
		return this.nutritionMealHttpService.getPdfSummary(payload);
	}

	getStickerInfo(payload: any): Observable<any> {
		return this.nutritionMealHttpService.getStickerInfo(payload);
	}

  getRawMaterialExpenseList(filters: IRawMaterialExpenseFilters = {}): Observable<IDataV2<NutritionRawMaterialExpenseViewModel>> {
		return this.nutritionMealHttpService.getRawMaterialExpenseList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => NutritionRawMaterialExpenseViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

  getRawMaterialExpenseById(id: number): Observable<NutritionRawMaterialExpenseViewModel> {
		return this.nutritionMealHttpService
			.getRawMaterialExpenseById(id)
			.pipe(map(response => NutritionRawMaterialExpenseViewModel.mapFromHttpModel(response)));
	}

  addRawMaterialExpense(payload: NutritionRawMaterialExpensePayload): Observable<IBaseV2<string>> {
		return this.nutritionMealHttpService.addRawMaterialExpense(payload);
	}

	updateRawMaterialExpense(id: number, payload: NutritionRawMaterialExpensePayload): Observable<IBaseV2<string>> {
		return this.nutritionMealHttpService.updateRawMaterialExpense(id, payload);
	}

  deleteRawMaterialExpense(id: number): Observable<IBaseV2<string>> {
		return this.nutritionMealHttpService.deleteRawMaterialExpense(id);
	}
}
