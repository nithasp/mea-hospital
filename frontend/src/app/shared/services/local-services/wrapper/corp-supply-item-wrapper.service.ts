import { Observable, filter } from "rxjs";
import { map, switchMap } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";

import { CorpSupplyItemHttpService } from "../http/corp-supply-item-http.service";
import { CorpSupplyItemViewModel } from "@shared/models/view/corp-supply-item.view";
import { CorpSupplyItemPayload } from "@shared/models/payload/corp-supply-item.payload";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { ISupplyType } from "@shared/models/interfaces/http/ISupplyType";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { FormGroup } from "@angular/forms";
import { CorpSupplyItemForm, CorpSupplyItemFormModel } from "@shared/models/forms/corp-supply-item.form";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class CorpSupplyItemWrapperService {
	constructor(
		private supplyItemHttpService: CorpSupplyItemHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getAllSupplyItemList(filters: ICommonFiltersV2): Observable<IDataV2<CorpSupplyItemViewModel>> {
		return this.supplyItemHttpService.getAllSupplyItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpSupplyItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getSupplyItemById(supplyItemId: number): Observable<CorpSupplyItemViewModel> {
		return this.supplyItemHttpService
			.getSupplyItemById(supplyItemId)
			.pipe(map(response => CorpSupplyItemViewModel.mapFromHttpModel(response)));
	}

	addSupplyItem(payload: CorpSupplyItemPayload): Observable<number> {
		return this.supplyItemHttpService.addSupplyItem(payload);
	}

	updateSupplyItem(radiologyItemId: number, payload: CorpSupplyItemPayload): Observable<IBaseV2<string>> {
		return this.supplyItemHttpService.updateSupplyItem(radiologyItemId, payload);
	}

	getSupplyItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<CorpSupplyItemViewModel>> {
		return this.supplyItemHttpService.getSupplyItemUploadedRecords(filters, file_id).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpSupplyItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAuoCompleteAccountCode(filter: any): Observable<AutoCompleteOption<ICorpAccountCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpAccountCode>(
			this.supplyItemHttpService.geAccountCode(filter),
			item => AutoCompleteOption.mapData<ICorpAccountCode>(item, ["id"], ["account_code"])
		);
	}

	getAuoCompleteCategory(filter: any): Observable<AutoCompleteOption<ICategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICategory>(
			this.supplyItemHttpService.getLabCategroy(filter),
			item => AutoCompleteOption.mapData<ICategory>(item, ["id"], ["category_name"])
		);
	}

	getAuoCompleteSubCategory(filters: any): Observable<AutoCompleteOption<ISubCategory>[]> {
		return this.supplyItemHttpService.getLabSubCategroy(filters).pipe(
			map(response => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response?.content) {
					response.content.map(subcategory => {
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

	getSupplyType(filter: any): Observable<AutoCompleteOption<ISupplyType>[]> {
		return this.supplyItemHttpService.getSupplyType(filter).pipe(
			map(response => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				response.data.map(supplyType => {
					formattedContent.push({
						value: supplyType.supply_type,
						id: supplyType.id,
						data: supplyType
					});
				});
				return formattedContent as Array<AutoCompleteOption<any>>;
			})
		);
	}

	getAutoCompleteEnglishUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(this.supplyItemHttpService.getUnit(filter), item =>
			AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_english"])
		);
	}

	getAutoCompleteLocalUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(this.supplyItemHttpService.getUnit(filter), item =>
			AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_local"])
		);
	}

	getAutoCompleteTmt(filter: any): Observable<AutoCompleteOption<ITmt>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ITmt>(this.supplyItemHttpService.getTmt(filter), item =>
			AutoCompleteOption.mapData<ITmt>(item, ["id"], ["tmt_name"])
		);
	}

  createItem(
		itemForm: FormGroup<CorpSupplyItemForm>,
		pricingForm: FormGroup<CorpCatalogPricingForm>
	): Observable<number> {
		const itemPayload: CorpSupplyItemPayload = CorpSupplyItemPayload.mapFromFormModel(
			itemForm.getRawValue() as CorpSupplyItemFormModel
		);
		const basePricingPayload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(pricingForm.value);
		return this.addSupplyItem(itemPayload).pipe(
			switchMap(res => {
				basePricingPayload.catalog_item_id = res!;

				return this.createPricing(basePricingPayload).pipe(map(() => res!));
			})
		);
	}

  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.supplyItemHttpService.createPricing(payload);
	}


  updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		return this.supplyItemHttpService.updatePricing(id, payload);
	}
}
