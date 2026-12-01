import { Injectable } from "@angular/core";
import { LabItemHttpService } from "@shared/services/local-services/http/corp-lab-item-http.service";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";

import { Observable } from "rxjs";
import { map, switchMap } from "rxjs/operators";
import { LabItemPayload, LabResultPayload } from "@shared/models/payload/corp-lab-item.payload";
import { IBasePricingWrapperService } from "./base-pricing-wrapper.service";
import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { LabItemFormModal } from "@shared/models/forms/corp-lab-item.form";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { TranslocoService } from "@jsverse/transloco";
import { CatalogLabStateService } from "../state/catalog-lab-state.service";
@Injectable()
export class LabItemWrapperService implements IBasePricingWrapperService {
	requiredMessage?: string | undefined = this._translocoService.translate(
		"lab_items_information_is_invalid",
		{},
		"corporateManagement"
	);

	constructor(
		private _translocoService: TranslocoService,
		private labItemHttpService: LabItemHttpService,
		private catalogLabStateService: CatalogLabStateService
	) {}

	getLabItemList(filters: any): Observable<IDataV2<CorpLabItemViewModel>> {
		return this.labItemHttpService.getLabItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpLabItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	addLabItem(payload: LabItemPayload): Observable<IBaseV2<string>> {
		return this.labItemHttpService.addLabItem(payload);
	}

	updateLabItem(labItemId: number, payload: LabItemPayload): Observable<IBaseV2<string>> {
		return this.labItemHttpService.updateLabItem(labItemId, payload);
	}

	getLabItemById(labItemId: number): Observable<CorpLabItemViewModel> {
		return this.labItemHttpService
			.getLabItemById(labItemId)
			.pipe(map(response => CorpLabItemViewModel.mapFromHttpModel(response)));
	}

	labResultRecordDelete(itemID: number, recordID: number): Observable<IBaseV2<string>> {
		return this.labItemHttpService.labResultRecordDelete(itemID, recordID);
	}

	labResultBulkDelete(recordID: number): Observable<IBaseV2<string>> {
		return this.labItemHttpService.labResultBulkDelete(recordID);
	}

	labResultTypeDelete(recordID: number, params: any): Observable<IBaseV2<string>> {
		return this.labItemHttpService.labResultTypeDelete(recordID, params);
	}

	getLabItemHistoryLogs(labItemID: number): Observable<IDataV2<CorpLabItemViewModel>> {
		return this.labItemHttpService.getLabItemHistoryLogs(labItemID).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpLabItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getLabItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<CorpLabItemViewModel>> {
		return this.labItemHttpService.getLabItemUploadedRecords(filters, file_id).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpLabItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	createItem(itemForm: FormGroup<any>, pricingForm: FormGroup<CorpCatalogPricingForm>): Observable<number> {
		const itemPayload: LabItemPayload = LabItemPayload.mapFromFormModel(itemForm.getRawValue() as LabItemFormModal);
		const basePricingPayload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(pricingForm.value);
		const labResultPayload = this.catalogLabStateService.currentLabResultForm;

		if (itemPayload.result_type !== "text") {
			const resultData = labResultPayload?.map((row: FormGroup) =>
				LabResultPayload.mapFromFormModel(row.getRawValue())
			);
			itemPayload.lab_result = resultData ?? [];
		}

		return this.addLabItem(itemPayload).pipe(
			switchMap(() =>
				this.getLabItemList({
					search_in: "item_id",
					search_text: itemPayload.item_id
				} as any).pipe(map(res => ((res?.content ?? []).length ? res.content.at(0)?.id : 0)))
			),
			switchMap(res => {
				basePricingPayload.catalog_item_id = res!;

				return this.createPricing(basePricingPayload).pipe(map(() => res!));
			})
		);
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		return this.labItemHttpService.updatePricing(id, payload);
	}

	createPricing(payload: CorpCatalogPricingPayload): Observable<any> {
		return this.labItemHttpService.createPricing(payload);
	}
}
