import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpNutritionItem, IIngredientItem, INutritionItemCategory, INutritionItemSubCategory } from "@shared/models/interfaces/http/ICorpNutritionItem";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { CorpNutritionItemPayload } from "@shared/models/payload/corp-nutrition-item.payload";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
@Injectable()
export class NutritionItemHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	addNutritionItem(payload: CorpNutritionItemPayload): Observable<number> {
		return this.baseGatewayHttpService.post<IBaseV2<{id: number}>>(`nutrition_item`, payload).pipe(map(response => response.data?.id));
	}

  updateNutritionItem(nutritionItemId: number, payload: CorpNutritionItemPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`nutrition_item/${nutritionItemId}`, payload)
			.pipe(map(response => response));
	}

  getAccountCode(filters: any): Observable<IDataV2<ICorpAccountCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpAccountCode>>>(`account_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

  getTmt(filter: any): Observable<IDataV2<ITmt>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ITmt>>>(`tmt`, setFilter(filter))
			.pipe(map(response => response.data));
	}

  getUnit(filters: any): Observable<IDataV2<IUnit>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IUnit>>>(`unit`, setFilter(filters))
			.pipe(map(response => response.data));
	}

  getCategories(filters: any): Observable<IDataV2<INutritionItemCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<INutritionItemCategory>>>(`category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSubCategories(filters: any): Observable<IDataV2<INutritionItemSubCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<INutritionItemSubCategory>>>(`sub_category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

  getIngredients(filters: any): Observable<IDataV2<IIngredientItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IIngredientItem>>>(`ingredient_item`, setFilter(filters))
			.pipe(map(response => response.data));
	}

  getNutritionItemList(filters: any): Observable<IDataV2<ICorpNutritionItem>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ICorpNutritionItem>>>(`nutrition_item/nutrition_item_list`, filters)
			.pipe(map(response => response.data));
	}

	getNutritionItemHistoryLogs(nutritionItemID: number): Observable<IDataV2<ICorpNutritionItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpNutritionItem>>>(`nutrition_item/logs/${nutritionItemID}`)
			.pipe(map(response => response.data));
	}

  getNutritionItemById(nutritionItemId: number): Observable<ICorpNutritionItem> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpNutritionItem>>(`nutrition_item/${nutritionItemId}`)
			.pipe(map(response => response.data));
	}

  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`nutrition_item/pricing`, payload)
			.pipe(map(response => response.data));
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`nutrition_item/pricing/${id}`, payload)
			.pipe(map(response => response.data));
	}
}
