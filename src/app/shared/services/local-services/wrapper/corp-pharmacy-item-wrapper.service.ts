import { Observable } from "rxjs";
import { map, switchMap } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpPharmacyItem } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { CorpPharmacyPermissionPatientPayload } from "@shared/models/payload/corp-pharmacy-auth-patient.payload";
import { CorpPharmacyPermissionUserPayload } from "@shared/models/payload/corp-pharmacy-auth-user.payload";
import { CorpPharmacyItemPayload } from "@shared/models/payload/corp-pharmacy-item.payload";
import { CorpPharmacyItemPermissionControlPayload } from "@shared/models/payload/corp-pharmacy-item-permission-control.payload";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { CorpPharmacyItemAuthorizedPatientViewModel } from "@shared/models/view/corp-pharmacy-item-authorized-patient.view";
import { CorpPharmacyItemAuthorizedUserViewModel } from "@shared/models/view/corp-pharmacy-item-authorized-user.view";
import { CorpPharmacyItemPermissionControlViewModel } from "@shared/models/view/corp-pharmacy-item-permission-control.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CorpPharmacyItemHttpService } from "../http/corp-pharmacy-item-http.service";
import { IBasePricingWrapperService } from "./base-pricing-wrapper.service";
import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpPharmacyItemForm, CorpPharmacyItemFormModal } from "@shared/models/forms/corp-pharmacy-item.form";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { TranslocoService } from "@jsverse/transloco";

@Injectable()
export class CorpPharmacyItemWrapperService implements IBasePricingWrapperService {
	requiredMessage?: string | undefined = this._translocoService.translate(
		"drug_items_information_is_invalid",
		{},
		"corporateManagement"
	);
	constructor(
		private _translocoService: TranslocoService,
		private pharmacyItemHttpService: CorpPharmacyItemHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getPharmacyItemList(filters: any): Observable<IDataV2<CorpPharmacyItemViewModel>> {
		return this.pharmacyItemHttpService.getPharmacyItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpPharmacyItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPharmacyItemForAutocomplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<ICorpPharmacyItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpPharmacyItem>(
			this.pharmacyItemHttpService.getPharmacyItemForAutocomplete(filters),
			item => AutoCompleteOption.mapData<ICorpPharmacyItem>(item, ["id"], ["item_name"], ["item_name"])
		);
	}

	getPharmacyItemById(pharmacyItemId: number): Observable<CorpPharmacyItemViewModel> {
		return this.pharmacyItemHttpService
			.getPharmacyItemById(pharmacyItemId)
			.pipe(map(response => CorpPharmacyItemViewModel.mapFromHttpModel(response)));
	}

	createPharmacyItem(payload: CorpPharmacyItemPayload): Observable<IBaseV2<string>> {
		return this.pharmacyItemHttpService.createPharmacyItem(payload);
	}

	updatePharmacyItem(pharmacyItemId: number, payload: CorpPharmacyItemPayload): Observable<IBaseV2<string>> {
		return this.pharmacyItemHttpService.updatePharmacyItem(pharmacyItemId, payload);
	}

	getPharmacyItemHistoryLogs(pharmacyItemId: number): Observable<IDataV2<CorpPharmacyItemViewModel>> {
		return this.pharmacyItemHttpService.getPharmacyItemHistoryLogs(pharmacyItemId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpPharmacyItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPharmacyItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<CorpPharmacyItemViewModel>> {
		return this.pharmacyItemHttpService.getPharmacyItemUploadedRecords(filters, file_id).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpPharmacyItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPharmacyItemPermission(filters: any) {
		return this.pharmacyItemHttpService
			.getPharmacyItemPermission(filters)
			.pipe(map(response => CorpPharmacyItemPermissionControlViewModel.mapFromHttpModel(response)));
	}

	getAuthorizedUserList(filters: any): Observable<IDataV2<CorpPharmacyItemAuthorizedUserViewModel>> {
		return this.pharmacyItemHttpService.getAuthorizedUserList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpPharmacyItemAuthorizedUserViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	updatePharmacyItemPermission(
		itemPermissionId: number,
		payload: CorpPharmacyItemPermissionControlPayload
	): Observable<IBaseV2<string>> {
		return this.pharmacyItemHttpService.updatePharmacyItemPermission(itemPermissionId, payload);
	}

	removePharmacyItemUser(userId: number): Observable<IBaseV2<string>> {
		return this.pharmacyItemHttpService.removePharmacyItemUser(userId);
	}

	createPharmacyPermissionUser(payload: CorpPharmacyPermissionUserPayload): Observable<IBaseV2<string>> {
		return this.pharmacyItemHttpService.createPharmacyPermissionUser(payload);
	}

	getAuthorizedPatientList(filters: any): Observable<IDataV2<CorpPharmacyItemAuthorizedPatientViewModel>> {
		return this.pharmacyItemHttpService.getAuthorizedPatientList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpPharmacyItemAuthorizedPatientViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	removePharmacyItemPatient(patientId: number): Observable<IBaseV2<string>> {
		return this.pharmacyItemHttpService.removePharmacyItemPatient(patientId);
	}

	createPharmacyPermissionPatient(payload: CorpPharmacyPermissionPatientPayload): Observable<IBaseV2<string>> {
		return this.pharmacyItemHttpService.createPharmacyPermissionPatient(payload);
	}

	createItem(
		itemForm: FormGroup<CorpPharmacyItemForm>,
		pricingForm: FormGroup<CorpCatalogPricingForm>
	): Observable<number> {
		const itemPayload: CorpPharmacyItemPayload = CorpPharmacyItemPayload.mapFromFormModel(
			itemForm.getRawValue() as CorpPharmacyItemFormModal
		);
		const basePricingPayload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(pricingForm.value);
		return this.createPharmacyItem(itemPayload).pipe(
			switchMap(() =>
				this.getPharmacyItemList({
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

	createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.pharmacyItemHttpService.createPricing(payload);
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		return this.pharmacyItemHttpService.updatePricing(id, payload);
	}
}
