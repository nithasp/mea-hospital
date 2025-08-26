import { map, Observable } from "rxjs";
// import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AutocompleteService } from "src/app/features/restricted-features/setting/core/services/base/autocomplete.service";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IPageableData } from "../../interfaces/base/IBase";
import { IReferralWelfare } from "../../interfaces/base/IFilters";
import { IDropdownItem } from "../../interfaces/http/IDropdownItem";
import { AddTreatmentRightPayload } from "../../models/payloads/treatmentRight.payload";
import { MedicalTreatmentRightViewModel } from "../../models/views/medicalTreatmentRight.view";
// import { HospitalViewModel } from "../../models/views/hospital.view";
// import { MasterDataHttpService } from "../http/master-data-http.service";
import { TreatmentRightHttpService } from "../http/treatment-right-http.service";

@Injectable()
export class TreatmentRightWrapperService {
	constructor(
		private httpService: TreatmentRightHttpService,
		private autocompleteService: AutocompleteService // private hospitalClinicStateService: HospitalClinicStateService
	) {}

	getRights(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getRights(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}
	getRightTypes(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getRightTypes(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}

	getAllTreatmentRight(filters: IReferralWelfare = {}): Observable<IPageableData<MedicalTreatmentRightViewModel>> {
		return this.httpService.getAllTreatmentRight(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => MedicalTreatmentRightViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	addTreatmentRight(payload: AddTreatmentRightPayload): Observable<MedicalTreatmentRightViewModel> {
		return this.httpService
			.addTreatmentRight(payload)
			.pipe(map(response => MedicalTreatmentRightViewModel.mapFromHttpModel(response)));
	}

	// detachTreatmentRight(id: string, payload: AddTreatmentRightPayload): Observable<string> {
	// 	return of(id);
	// 	// return this.httpService.detachTreatmentRight(id, payload);
	// }
}
