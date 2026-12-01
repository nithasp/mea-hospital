import { Injectable } from "@angular/core";
import { LabGroupHttpService } from "@shared/services/local-services/http/corp-lab-group-http.service";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { CorpLabGroupViewModel } from "@shared/models/view/corp-lab-group.view";

import { EMPTY, Observable, Subject } from "rxjs";
import { map, switchMap } from "rxjs/operators";
import { CropLabGroupPayload } from "@shared/models/payload/crop-lab-group";
import { IBasePricingWrapperService } from "./base-pricing-wrapper.service";
import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { TranslocoService } from "@jsverse/transloco";
@Injectable()
export class LabGroupWrapperService implements IBasePricingWrapperService {
  requiredMessage?: string | undefined = this._translocoService.translate(
		"lab_items_information_is_invalid",
		{},
		"corporateManagement"
	);

	constructor(
		private _translocoService: TranslocoService,
    private labGroupHttpService: LabGroupHttpService) {}

	getLabGroupList(filters: any): Observable<IDataV2<CorpLabGroupViewModel>> {
		return this.labGroupHttpService.getLabGroupList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpLabGroupViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	addLabGroup(payload: CropLabGroupPayload): Observable<IBaseV2<string>> {
		return this.labGroupHttpService.addLabGroup(payload);
	}

	updateLabGroup(labGroupId: string, payload: CropLabGroupPayload): Observable<IBaseV2<string>> {
		return this.labGroupHttpService.updateLabGroup(labGroupId, payload);
	}

	getLabGroupById(labGroupId: string): Observable<CorpLabGroupViewModel> {
		return this.labGroupHttpService
			.getLabGroupById(labGroupId)
			.pipe(map(response => CorpLabGroupViewModel.mapFromHttpModel(response)));
	}

	getLabGroupHistoryLogs(labGroupID: number): Observable<IDataV2<CorpLabGroupViewModel>> {
		return this.labGroupHttpService.getLabGroupHistoryLogs(labGroupID).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpLabGroupViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getLabGroupUploadedRecords(filters: any, file_id: number): Observable<IDataV2<CorpLabGroupViewModel>> {
		return this.labGroupHttpService.getLabGroupUploadedRecords(filters, file_id).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpLabGroupViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	createItem(itemForm: any, pricingForm: FormGroup<CorpCatalogPricingForm>): Observable<number> {
		const itemPayload: CropLabGroupPayload = CropLabGroupPayload.mapFromFormModel(itemForm.getRawValue());
		const basePricingPayload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(pricingForm.value);
		return this.labGroupHttpService.addLabGroup(itemPayload).pipe(
			switchMap(() =>
				this.labGroupHttpService
					.getLabGroupList({
						search_in: "item_id",
						search_text: itemPayload.item_id
					} as any)
					.pipe(map(res => ((res?.content ?? []).length ? res.content.at(0)?.id : 0)))
			),
			switchMap(res => {
				basePricingPayload.catalog_item_id = res!;

				return this.createPricing(basePricingPayload).pipe(map(() => res!));
			})
		);
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		return this.labGroupHttpService.updatePricing(id, payload);
	}

	createPricing(payload: CorpCatalogPricingPayload): Observable<any> {
		return this.labGroupHttpService.createPricing(payload);
	}
}
