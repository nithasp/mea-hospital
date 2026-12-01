import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { RadiologyItemViewModel } from "@shared/models/view/corp-radiology-item.view";
import { RadiologyItemHttpService } from "@shared/services/local-services/http/corp-radiology-item-http.service";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";

import { Observable } from "rxjs";
import { map, switchMap } from "rxjs/operators";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ILabCategory } from "@shared/models/interfaces/http/ILabCategory";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { RadiologyItemPayload } from "@shared/models/payload/corp-radiology-item.payload";
import { RadiologyItemForm, RadiologyItemFormModel } from "@shared/models/forms/corp-radiology-item.form";
import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { CatalogPricingStateService } from "../state/catalog-pricing-state.service";

@Injectable()
export class RadiologyItemWrapperService {
	constructor(
		private radiologyItemHttpService: RadiologyItemHttpService,
    private catalogPricingStateService: CatalogPricingStateService,
		private autocompleteService: AutocompleteService
	) {}

	getRadiologyItemList(filters: any): Observable<IDataV2<RadiologyItemViewModel>> {
		return this.radiologyItemHttpService.getRadiologyItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => RadiologyItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getRadiologyItemById(radiologyItemId: number): Observable<RadiologyItemViewModel> {
		return this.radiologyItemHttpService
			.getRadiologyItemById(radiologyItemId)
			.pipe(map(response => RadiologyItemViewModel.mapFromHttpModel(response)));
	}

	getAuoCompleteMedicalCodeParent(filter: any): Observable<AutoCompleteOption<MedicalCodeParentViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeParentViewModel>(
			this.radiologyItemHttpService.getAllMedicalCodeParentList(filter),
			item => AutoCompleteOption.mapData<MedicalCodeParentViewModel>(item, ["id"], ["code_id"])
		);
	}

	getAuoCompleteMedicalCodeChildList(filter: any): Observable<AutoCompleteOption<MedicalCodeChildViewModal>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeChildViewModal>(
			this.radiologyItemHttpService.getAllMedicalCodeChildList(filter),
			item => AutoCompleteOption.mapData<MedicalCodeChildViewModal>(item, ["id"], ["code_id"])
		);
	}

	addRadiologyItem(payload: RadiologyItemPayload): Observable<number> {
		return this.radiologyItemHttpService.addRadiologyItem(payload);
	}

	updateRadiologyItem(radiologyItemId: number, payload: RadiologyItemPayload): Observable<IBaseV2<string>> {
		return this.radiologyItemHttpService.updateRadiologyItem(radiologyItemId, payload);
	}

	getRadiologyItemHistoryLogs(radiologyItemID: number): Observable<IDataV2<RadiologyItemViewModel>> {
		return this.radiologyItemHttpService.getRadiologyItemHistoryLogs(radiologyItemID).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => RadiologyItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getRadiologyItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<RadiologyItemViewModel>> {
		return this.radiologyItemHttpService.getRadiologyItemUploadedRecords(filters, file_id).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => RadiologyItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

  createItem(
		itemForm: FormGroup<RadiologyItemForm>,
		pricingForm: FormGroup<CorpCatalogPricingForm>
	): Observable<number> {
		const itemPayload: RadiologyItemPayload = RadiologyItemPayload.mapFromFormModel(
			itemForm.getRawValue() as RadiologyItemFormModel
		);
    itemPayload.medical_code_list = this.catalogPricingStateService.currentMedicalCodeList ?? [];
		const basePricingPayload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(pricingForm.value);
		return this.addRadiologyItem(itemPayload).pipe(
			switchMap(res => {
				basePricingPayload.catalog_item_id = res!;

				return this.createPricing(basePricingPayload).pipe(map(() => res!));
			})
		);
	}

  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.radiologyItemHttpService.createPricing(payload);
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		return this.radiologyItemHttpService.updatePricing(id, payload);
	}
}
