import { Observable } from "rxjs";
import { map, switchMap } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import {
	IIngredientItem,
	INutritionItemCategory,
	INutritionItemSubCategory
} from "@shared/models/interfaces/http/ICorpNutritionItem";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { CorpNutritionItemPayload } from "@shared/models/payload/corp-nutrition-item.payload";
import { CorpNutritionItemViewModel } from "@shared/models/view/corp-nutrition-item.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { NutritionItemHttpService } from "../http/corp-nutrition-item-http.service";

import { WardSetupWrapperService } from "./ward-setup-wrapper.service";
import { CorpNutritionItemForm, CorpNutritionItemFormModel } from "@shared/models/forms/corp-nutrition-item.form";
import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class NutritionItemWrapperService {
	constructor(
		private nutritionItemHttpService: NutritionItemHttpService,
		private sharedWrapperService: SharedWrapperService,
		private wardSetupWrapperService: WardSetupWrapperService,
		private autocompleteService: AutocompleteService
	) {}

	addNutritionItem(payload: CorpNutritionItemPayload): Observable<number> {
		return this.nutritionItemHttpService.addNutritionItem(payload);
	}

	updateNutritionItem(nutritionItemId: number, payload: CorpNutritionItemPayload): Observable<IBaseV2<string>> {
		return this.nutritionItemHttpService.updateNutritionItem(nutritionItemId, payload);
	}

	getAuoCompleteAccountCode(filter: any): Observable<AutoCompleteOption<ICorpAccountCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpAccountCode>(
			this.nutritionItemHttpService.getAccountCode(filter),
			item => AutoCompleteOption.mapData<ICorpAccountCode>(item, ["id"], ["account_code"])
		);
	}

	getAutoCompleteTmt(filter: any): Observable<AutoCompleteOption<ITmt>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ITmt>(this.nutritionItemHttpService.getTmt(filter), item =>
			AutoCompleteOption.mapData<ITmt>(item, ["id"], ["tmt_name"])
		);
	}

	getAutoCompleteEnglishUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(
			this.nutritionItemHttpService.getUnit(filter),
			item => AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_english"])
		);
	}

	getAutoCompleteLocalUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(
			this.nutritionItemHttpService.getUnit(filter),
			item => AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_local"])
		);
	}

	getCategoryFroAutoComplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<INutritionItemCategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<INutritionItemCategory>(
			this.nutritionItemHttpService.getCategories(filters),
			item => AutoCompleteOption.mapData<INutritionItemCategory>(item, ["id"], ["category_name"])
		);
	}

	getCategoryFroAutoCompleteCombo(filter: ICommonFiltersV2 = {}): Observable<any> {
		return this.nutritionItemHttpService.getCategories(filter).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];

				if (response) {
					response.content.map((item: any) => {
						formattedContent.push({
							label: item.category_name,
							value: item.id,
							checked: false
						});
					});
				}

				return formattedContent as any;
			})
		);
	}

	getCategoryForAutoCompleteFilter(filters: ICommonFiltersV2 = {}): any {
		let contenItems: any[] = [];
		this.nutritionItemHttpService
			.getCategories(filters)
			.pipe(
				map((response: any) => {
					if (response && response.content) {
						response.content.map((item: any) => {
							contenItems.push({
								label: item.category_name,
								value: item.category_name,
								id: item.id,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getWardListAutoCompleteFilter(filters: ICommonFiltersV2 = {}): any {
		let contenItems: any[] = [];
		this.wardSetupWrapperService
			.getAllWardsList(filters)
			.pipe(
				map((response: any) => {
					if (response && response.content) {
						response.content.map((item: any) => {
							contenItems.push({
								label: item.ward_name,
								value: item.ward_name,
								id: item.id,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getAuoCompleteSubCategory(
		filters: ICommonFiltersV2 = {}
	): Observable<AutoCompleteOption<INutritionItemSubCategory>[]> {
		return this.nutritionItemHttpService.getSubCategories(filters).pipe(
			// TODO change the type of any
			map((response: any) => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];

				if (response?.content) {
					response.content.map((subcategory: INutritionItemSubCategory) => {
						formattedContent.push({
							value: subcategory.category_name,
							id: subcategory.id,
							data: subcategory.module
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<any>>;
			})
		);
	}

	getIngredientFroAutoComplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<IIngredientItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IIngredientItem>(
			this.nutritionItemHttpService.getIngredients(filters),
			item => AutoCompleteOption.mapData<IIngredientItem>(item, ["id"], ["ingredient_item_name"])
		);
	}
	getNutritionItemList(filters: ICommonFiltersV2 = {}): Observable<IDataV2<CorpNutritionItemViewModel>> {
		return this.nutritionItemHttpService.getNutritionItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpNutritionItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getNutritionItemHistoryLogs(nutritionItemID: number): Observable<IDataV2<CorpNutritionItemViewModel>> {
		return this.nutritionItemHttpService.getNutritionItemHistoryLogs(nutritionItemID).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpNutritionItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getNutritionItemById(nutritionItemId: number): Observable<CorpNutritionItemViewModel> {
		return this.nutritionItemHttpService
			.getNutritionItemById(nutritionItemId)
			.pipe(map(response => CorpNutritionItemViewModel.mapFromHttpModel(response)));
	}

	getMealGroup(): Observable<any> {
		return this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.MEAL_GROUP }).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];

				if (response) {
					response.map((item: any) => {
						formattedContent.push({
							label: item.value,
							value: item.id,
							checked: false
						});
					});
				}

				return formattedContent as any;
			})
		);
	}


  createItem(
		itemForm: FormGroup<CorpNutritionItemForm>,
		pricingForm: FormGroup<CorpCatalogPricingForm>
	): Observable<number> {
		const itemPayload: CorpNutritionItemPayload = CorpNutritionItemPayload.mapFromFormModel(
			itemForm.getRawValue() as CorpNutritionItemFormModel
		);
		const basePricingPayload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(pricingForm.value);
		return this.addNutritionItem(itemPayload).pipe(
			switchMap(res => {
				basePricingPayload.catalog_item_id = res!;

				return this.createPricing(basePricingPayload).pipe(map(() => res!));
			})
		);
	}


  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.nutritionItemHttpService.createPricing(payload);
	}

  updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		return this.nutritionItemHttpService.updatePricing(id, payload);
	}


  



}
