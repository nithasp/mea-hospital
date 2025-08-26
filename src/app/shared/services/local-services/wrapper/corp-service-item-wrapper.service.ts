import { Observable } from "rxjs";
import { map, switchMap } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";

import { CorpServiceItemHttpService } from "../http/corp-service-item-http.service";
import { CorpServiceItemViewModel } from "@shared/models/view/corp-service-item.view";
import { CorpServiceItemPayload } from "@shared/models/payload/corp-service-item.payload";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormGroup } from "@angular/forms";
import { CorpServiceItemForm, CorpServiceItemFormModel } from "@shared/models/forms/corp-service-item.form";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { CatalogPricingStateService } from "../state/catalog-pricing-state.service";

@Injectable()
export class CorpServiceItemWrapperService {
	constructor(private serviceItemHttpService: CorpServiceItemHttpService,private autocompleteService: AutocompleteService, private catalogPricingStateService: CatalogPricingStateService) {}

	getAllServiceItemList(filters: any): Observable<IDataV2<CorpServiceItemViewModel>> {
		return this.serviceItemHttpService.getAllServiceItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpServiceItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getServiceItemListAutocomplete(filters: any): Observable<AutoCompleteOption<any>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<any>(
			this.serviceItemHttpService.getAllServiceItemList(filters),
			item => AutoCompleteOption.mapData<{id:number,item_id:string,item_name_english:string}>(item, ["id"], ["item_id"],['item_name_english'])
		);
	}

	getServiceItemById(serviceItemId: number): Observable<CorpServiceItemViewModel> {
		return this.serviceItemHttpService
			.getServiceItemById(serviceItemId)
			.pipe(map(response => CorpServiceItemViewModel.mapFromHttpModel(response)));
	}

	getServiceItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<CorpServiceItemViewModel>> {
		return this.serviceItemHttpService.getServiceItemUploadedRecords(filters, file_id).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpServiceItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	addServiceItem(payload: CorpServiceItemPayload): Observable<number> {
		return this.serviceItemHttpService.addServiceItem(payload);
	}

	updateServiceItem(radiologyItemId: number, payload: CorpServiceItemPayload): Observable<IBaseV2<string>> {
		return this.serviceItemHttpService.updateServiceItem(radiologyItemId, payload);
	}

  createItem(
		itemForm: FormGroup<CorpServiceItemForm>,
		pricingForm: FormGroup<CorpCatalogPricingForm>
	): Observable<number> {
		const itemPayload: CorpServiceItemPayload = CorpServiceItemPayload.mapFromFormModel(
			itemForm.getRawValue() as CorpServiceItemFormModel
		);
    itemPayload.medical_code_list = this.catalogPricingStateService.currentMedicalCodeList ?? [];
		const basePricingPayload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(pricingForm.value);
		return this.addServiceItem(itemPayload).pipe(
			switchMap(res => {
				basePricingPayload.catalog_item_id = res!;

				return this.createPricing(basePricingPayload).pipe(map(() => res!));
			})
		);
	}


  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.serviceItemHttpService.createPricing(payload);
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		return this.serviceItemHttpService.updatePricing(id, payload);
	}
  
}
