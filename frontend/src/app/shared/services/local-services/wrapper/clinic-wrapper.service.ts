import { Observable, of, tap } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { ClinicPayload } from "@shared/models/payload/clinic.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class ClinicWrapperService {
	constructor(
		private clinicHttpService: ClinicHttpService,
		private autocompleteService: AutocompleteService,
		private hospitalClinicStateService: HospitalClinicStateService
	) {}

	getAllClinic(filters: ICustomFilters = {}): Observable<IPageableData<ClinicViewModel>> {
		return this.clinicHttpService.getAllClinic(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => ClinicViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getAllClinicsForAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IClinic>>> {
		return this.autocompleteService.getAutocompleteOptions<IClinic>(
			this.clinicHttpService.getAllClinic(filters),
			item => AutoCompleteOption.mapData<IClinic>(item, ["idUlid"], ["title"])
		);
	}

	getClinic(clinicId: string, forceReload = true): Observable<ClinicViewModel> {
		if (this.hospitalClinicStateService.clinic && !forceReload) {
			return of(this.hospitalClinicStateService.clinic as ClinicViewModel);
		} else {
			return this.clinicHttpService.getClinic(clinicId).pipe(
				map(response => ClinicViewModel.mapFromHttpModel(response)),
				tap(response => this.hospitalClinicStateService.setClinic(response))
			);
		}
	}

	getClinicMinified(clinicId: string): Observable<string> {
		const filters: ICommonFilters = { q: { filters: { idUlids: [clinicId] } } };
		return this.clinicHttpService.getClinicOverview(filters).pipe(
			map(response => {
				if (!response?.length) {
					return "";
				}
				return response[0].title;
			})
		);
	}

	getClinicCount(filters: ICustomFilters = {}): Observable<number> {
		return this.clinicHttpService.getClinicCount(filters);
	}

	addClinic(payload: ClinicPayload): Observable<ClinicViewModel> {
		return this.clinicHttpService.addClinic(payload).pipe(map(response => ClinicViewModel.mapFromHttpModel(response)));
	}
}
