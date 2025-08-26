import { map, Observable } from "rxjs";
import { IDropdownItemDivision } from "src/app/features/restricted-features/setting/core/interfaces/http/IDropdownItem";
// import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AutocompleteService } from "src/app/features/restricted-features/setting/core/services/base/autocomplete.service";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IPageableData } from "../../interfaces/base/IBase";
import { ICommonFilters, IPaginationFilters } from "../../interfaces/base/IFilters";
import { ConsultingPayload } from "../../models/payloads/consulting.payload";
import { SocialWorkReportPayload } from "../../models/payloads/social-work-report.payload";
import { SocialWorkConsultingViewModel } from "../../models/views/socialWorkConsulting.view";
import { SocialWorkConsultingHttpService } from "../http/social-work-consulting-http.service";

@Injectable()
export class SocialWorkConsultingWrapperService {
	constructor(
		private httpService: SocialWorkConsultingHttpService,
		private autocompleteService: AutocompleteService // private hospitalClinicStateService: HospitalClinicStateService
	) {}

	getAllSocialWorkConsulting(filters: ICommonFilters = {}): Observable<IPageableData<SocialWorkConsultingViewModel>> {
		return this.httpService.getAllSocialWorkConsulting(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => SocialWorkConsultingViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getSocialWorkConsultingByPatient(
		patient_id: string,
		filters: IPaginationFilters = {}
	): Observable<IPageableData<SocialWorkConsultingViewModel>> {
		return this.httpService.getSocialWorkConsultingByPatient(patient_id, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => SocialWorkConsultingViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	addConsulting(payload: ConsultingPayload): Observable<SocialWorkConsultingViewModel> {
		return this.httpService
			.addConsulting(payload)
			.pipe(map(response => SocialWorkConsultingViewModel.mapFromHttpModel(response)));
	}

	viewConsulting(suggestion_id: string): Observable<SocialWorkConsultingViewModel> {
		return this.httpService
			.viewConsulting(suggestion_id)
			.pipe(map(response => SocialWorkConsultingViewModel.mapFromHttpModel(response)));
	}

	updateConsulting(suggestion_id: string, payload: ConsultingPayload): Observable<SocialWorkConsultingViewModel> {
		return this.httpService
			.updateConsulting(suggestion_id, payload)
			.pipe(map(response => SocialWorkConsultingViewModel.mapFromHttpModel(response)));
	}

	getReportPdfByFilter(payload: SocialWorkReportPayload): Observable<any> {
		return this.httpService.getReportPdfByFilter(payload);
	}

	getDivision(isAllOption?: boolean): Observable<Array<AutoCompleteOption<IDropdownItemDivision>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItemDivision>(
			this.httpService.getDivision(isAllOption),
			item => AutoCompleteOption.mapData<IDropdownItemDivision>(item, ["id"], ["division"])
		);
	}
}
