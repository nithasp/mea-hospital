import { map, Observable } from "rxjs";

import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ORRequestFilter } from "@shared/models/interfaces/filters/IOperationRequest";
import { INutritionMealPrepare } from "@shared/models/interfaces/http/INutritionMealPrepare";
import { INutritionMealPrepareSummary } from "@shared/models/interfaces/http/INutritionMealPrepareSummary";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { INutritionRawMaterialExpense } from "@shared/models/interfaces/http/INutritionRawMaterialExpense";
import { NutritionRawMaterialExpensePayload } from "@shared/models/payload/nutrition-raw-material-expense.payload";
import { IRawMaterialExpenseFilters } from "@shared/models/interfaces/filters/IRawMaterialExpenseFilters";

@Injectable()
export class NutritionMealHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService, private httpService: HttpClient) {}

	getAllNutritionMealList(filters: ORRequestFilter): Observable<IDataV2<INutritionMealPrepare>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<INutritionMealPrepare>>>(`nutrition-prepare-serve/get`, filters)
			.pipe(map(response => response.data));
	}

	getAllSummaryNutritionMealList(filters: ORRequestFilter): Observable<IDataV2<INutritionMealPrepareSummary>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<INutritionMealPrepareSummary>>>(`nutrition-prepare-serve/get/summary`, filters)
			.pipe(map(response => response.data));
	}

	undoCancelNutritionMeal(payload: any): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`nutrition-prepare-serve/undo/cancel`, payload)
			.pipe(map(response => response.data));
	}

	cancelNutritionMeal(payload: any): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`nutrition-prepare-serve/cancel`, payload)
			.pipe(map(response => response.data));
	}

	acceptNutritionMeal(payload: any): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`nutrition-prepare-serve/accept`, payload)
			.pipe(map(response => response.data));
	}

	getStickerInfo(payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`nutrition-prepare-serve/get/sticker`, payload)
			.pipe(map(response => response.data));
	}

	getSticker(param: any): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<string>>(`nutrition-prepare-serve/meal-card-print`, param)
			.pipe(map(response => response.data));
	}

	getPdfSummary(payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`nutrition-prepare-serve/get/summary/print`, payload)
			.pipe(map(response => response.data));
	}

  getRawMaterialExpenseList(filters: IRawMaterialExpenseFilters = {}): Observable<IDataV2<INutritionRawMaterialExpense>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<INutritionRawMaterialExpense>>>(`nutrition-raw-material/list`, filters)
			.pipe(map(response => response.data));
	}

	getRawMaterialExpenseById(id: number): Observable<INutritionRawMaterialExpense> {
		return this.baseGatewayHttpService
			.get<IBaseV2<INutritionRawMaterialExpense>>(`nutrition-raw-material/${id}`)
			.pipe(map(response => response.data));
	}

  addRawMaterialExpense(payload: NutritionRawMaterialExpensePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`nutrition-raw-material`, payload)
      .pipe(map(response => response));
	}

	updateRawMaterialExpense(id: number, payload: NutritionRawMaterialExpensePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`nutrition-raw-material/${id}`, payload)
			.pipe(map(response => response));
	}

  deleteRawMaterialExpense(id: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`nutrition-raw-material/${id}`, {});
	}
}
