import { map, Observable } from "rxjs";
// import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AutocompleteService } from "src/app/features/restricted-features/setting/core/services/base/autocomplete.service";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IPageableData, ISubTableData } from "../../interfaces/base/IBase";
import { ICommonFilters, IPaginationFilters } from "../../interfaces/base/IFilters";
import { ICapabilityRegister } from "../../interfaces/http/ICapabilityRegister";
import { IDropdownItem } from "../../interfaces/http/IDropdownItem";
import { ExpenseFormModel } from "../../models/forms/expense.form";
import { CapabilityPayload } from "../../models/payloads/capability.payload";
import { ExpensePayload } from "../../models/payloads/expense.payload";
import { SocialWorkRegisterPayload } from "../../models/payloads/social-work-register.payload";
import { CapabilityViewModel } from "../../models/views/capability.view";
import { MedicalServiceViewModel } from "../../models/views/medical-service.view";
import { SocialWorkViewModel } from "../../models/views/social-work.view";
import { SocialWorkDetailViewModel } from "../../models/views/social-work-detail.view";
import { SocialWorkRegisterViewModel } from "../../models/views/social-work-register.view";
import { SocialWorkConsultingViewModel } from "../../models/views/socialWorkConsulting.view";
import { SuggestionViewModel } from "../../models/views/suggestion.view";
import { SocialWorkHttpService } from "../http/social-work-http.service";

@Injectable()
export class SocialWorkWrapperService {
	constructor(
		private httpService: SocialWorkHttpService,
		private autocompleteService: AutocompleteService // private hospitalClinicStateService: HospitalClinicStateService
	) {}

	// get_____(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
	// 	return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.get_____(), item =>
	// 		AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
	// 	);
	// }

	getForwardingPerson(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getRightTypes(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}

	getAllSocialWork(filters: ICommonFilters = {}): Observable<IPageableData<SocialWorkViewModel>> {
		return this.httpService.getAllSocialWork(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => SocialWorkViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getSocialWorkConsultingBySocialId(social_id: string): Observable<ISubTableData<SocialWorkConsultingViewModel>> {
		return this.httpService.getSocialWorkConsultingBySocialId(social_id).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => SocialWorkConsultingViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getSocialWorkReportPdf(social_id: string): Observable<any> {
		return this.httpService.getSocialWorkReportPdf(social_id, "1"); // NOTE: default signatoryId = "1"
	}

	getCapabilityReportPdf(capability_id: string): Observable<any> {
		return this.httpService.getCapabilityReportPdf(capability_id, "1"); // NOTE: default signatoryId = "1"
	}

	saveSocialWorkRegister(payload: SocialWorkRegisterPayload): Observable<SocialWorkRegisterViewModel> {
		return this.httpService
			.saveSocialWorkRegister(payload)
			.pipe(map(response => SocialWorkRegisterViewModel.mapFromHttpModel(response)));
	}

	updateSocialWorkRegister(
		payload: SocialWorkRegisterPayload,
		socialId: string
	): Observable<SocialWorkRegisterViewModel> {
		return this.httpService.updateSocialWorkRegister(payload, socialId).pipe(map(response => response));
	}

	getSocialWorkRegisterDetail(socialId: string): Observable<SocialWorkDetailViewModel> {
		return this.httpService
			.getSocialWorkRegisterDetail(socialId)
			.pipe(map(response => SocialWorkDetailViewModel.mapFromHttpModel(response)));
	}

	getMedicalServiceList(
		social_id: string,
		filters: IPaginationFilters = {}
	): Observable<IPageableData<MedicalServiceViewModel>> {
		return this.httpService.getMedicalServiceList(social_id, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => MedicalServiceViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getSocialSuggestionList(
		social_id: string,
		filters: IPaginationFilters = {}
	): Observable<IPageableData<SuggestionViewModel>> {
		return this.httpService.getSocialSuggestionList(social_id, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => SuggestionViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}
	deleteSuggestion(suggestion_id: string): Observable<{}> {
		return this.httpService.deleteSuggestion(suggestion_id).pipe(map(response => response));
	}

	saveMedicalService(payload: ExpensePayload): Observable<ExpenseFormModel> {
		return this.httpService.saveMedicalService(payload).pipe(map(response => response));
	}

	updateMedicalService(payload: ExpensePayload, medicalId: number): Observable<ExpenseFormModel> {
		return this.httpService.updateMedicalService(payload, medicalId).pipe(map(response => response));
	}

  deleteMedicalService(medicalId: string | number): Observable<{}> {
		return this.httpService.deleteMedicalService(medicalId).pipe(map(response => response));
	}

	cancelStatusSocialWork(socialWorkId: string): Observable<SocialWorkViewModel> {
		return this.httpService
			.cancelStatusSocialWork(socialWorkId)
			.pipe(map(response => SocialWorkViewModel.mapStatusFromHttpModel(response)));
	}

	getCapabilityList(
		social_id: string,
		filters: IPaginationFilters = {}
	): Observable<IPageableData<CapabilityViewModel>> {
		return this.httpService.getCapabilityList(social_id, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => CapabilityViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}
	getCapabilityDetail(capability_id: string): Observable<CapabilityViewModel> {
		return this.httpService
			.getCapabilityDetail(capability_id)
			.pipe(map(response => CapabilityViewModel.mapFromHttpModel(response)));
	}
	saveCapability(payload: CapabilityPayload): Observable<ICapabilityRegister> {
		return this.httpService.saveCapability(payload).pipe(map(response => response));
	}
	updateCapability(payload: CapabilityPayload, capability_id: string): Observable<ICapabilityRegister> {
		return this.httpService.updateCapability(payload, capability_id).pipe(map(response => response));
	}
	cancelStatusCapability(capability_id: string): Observable<{ status: number }> {
		return this.httpService.cancelStatusCapability(capability_id).pipe(map(response => response));
	}
	deleteCapability(capability_id: string): Observable<{}> {
		return this.httpService.deleteCapability(capability_id).pipe(map(response => response));
	}
}
