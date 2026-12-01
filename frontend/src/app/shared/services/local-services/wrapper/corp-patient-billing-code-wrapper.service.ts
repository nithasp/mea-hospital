import { catchError, map, Observable, of, tap } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpPatientBillingCode } from "@shared/models/interfaces/http/ICorpPatientBillingCode";
import { CorpPatientBillingCodePayload } from "@shared/models/payload/corp-patient-billing-code.payload";
import { CorpPatientBillingCodeViewModel } from "@shared/models/view/corp-patient-billing-code.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CorpPatientBillingCodeHttpService } from "../http/corp-patient-billing-code-http.service";

@Injectable()
export class CorpPatientBillingCodeWrapperService {
	constructor(
		private patientBillingCodeHttpService: CorpPatientBillingCodeHttpService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService
	) {}

	getAllPatientBillingItemList(filters: any): Observable<IDataV2<CorpPatientBillingCodeViewModel>> {
		return this.patientBillingCodeHttpService.getPatientBillingItemList(filters).pipe(
			map((response: { content: any[] }) => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpPatientBillingCodeViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	// getatientBillingItemAutocomplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<ICorpPatientBillingCode>[]> {
	// 	return this.autocompleteService.getAutocompleteOptionsV2<ICorpPatientBillingCode>(
	// 		this.patientBillingCodeHttpService.getPatientBillingItemList(filters),
	// 		item => AutoCompleteOption.mapData<ICorpPatientBillingCode>(item, ["id"], ["english_name"], ["local_name"])
	// 	);
	// }

	getatientBillingItemAutocomplete(
		filters: ICommonFiltersV2 = {}
	): Observable<AutoCompleteOption<ICorpPatientBillingCode>[]> {
		return this.autocompleteService
			.getAutocompleteOptionsV2<ICorpPatientBillingCode>(
				this.patientBillingCodeHttpService.getPatientBillingItemList(filters),
				item => AutoCompleteOption.mapData<ICorpPatientBillingCode>(item, ["id"], ["english_name"], ["local_name"])
			)
			.pipe(
				catchError(error => {
					console.error("Error fetching patient billing item autocomplete options: ", error);
					return of([]); // Return an empty array on error to ensure downstream processing does not fail
				})
			);
	}

	createBillingCodeInformation(payload: CorpPatientBillingCodePayload): Observable<CorpPatientBillingCodeViewModel> {
		return this.patientBillingCodeHttpService
			.createBillingCodeInformation(payload)
			.pipe(map(response => CorpPatientBillingCodeViewModel.mapFromHttpModel(response)));
	}

	getPatientBillingItemById(id: number): Observable<any> {
		return this.patientBillingCodeHttpService
			.getPatientBillingItemById(id)
			.pipe(map(response => CorpPatientBillingCodeViewModel.mapFromHttpModel(response)));
	}

	updatePatientBillingItem(id: number, payload: CorpPatientBillingCodePayload): Observable<IBaseV2<string>> {
		return this.patientBillingCodeHttpService.updatePatientBillingItem(id, payload);
	}
}
