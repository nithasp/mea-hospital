import { Injectable } from "@angular/core";
import { map, Observable } from "rxjs";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import {
	ICheckUpCheckInFilter,
	ICheckUpPatientListFilter
} from "@shared/models/interfaces/filters/ICheckUpPatientListFilter";
import {
	CheckUpPatientListV2ViewModel,
	CheckUpPatientListViewModel
} from "@shared/models/view/check-up-patient-list.view";
import { CheckUpPatientListHttpService } from "../http/check-up-patient-list-http.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { CheckupProjectSetupWrapperService } from "./checkup-project-setup-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { checkupProjectSetupViewModel } from "@shared/models/view/checkup-project-setup.view";
import { SapDepartmentViewModel, SapGenderViewModel } from "@shared/models/view/sap-employee-view";

@Injectable()
export class CheckUpPatientListWrapperService {
	constructor(
		private _httpService: CheckUpPatientListHttpService,
		private _checkUpProjectSetupWrapperService: CheckupProjectSetupWrapperService,
		private _autocompleteService: AutocompleteService
	) {}

	getPatientList(filters: ICheckUpPatientListFilter): Observable<IDataV2<CheckUpPatientListViewModel>> {
		return this._httpService.getPatientList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CheckUpPatientListViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPatientListV2(filters: ICheckUpPatientListFilter): Observable<IDataV2<CheckUpPatientListV2ViewModel>> {
		return this._httpService.getPatientListV2(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CheckUpPatientListV2ViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getProjectListAutoComplete(
		filters: ICommonFiltersV2
	): Observable<AutoCompleteOption<checkupProjectSetupViewModel>[]> {
		return this._autocompleteService.getAutocompleteOptionsV2<checkupProjectSetupViewModel>(
			this._checkUpProjectSetupWrapperService.getProjectList(filters),
			item => AutoCompleteOption.mapData<checkupProjectSetupViewModel>(item, ["id"], ["project_name"])
		);
	}

	getDepartmentAutocompleteOptions(
		filters: ICommonFiltersV2
	): Observable<AutoCompleteOption<SapDepartmentViewModel>[]> {
		return this._checkUpProjectSetupWrapperService.getDepartmentAutocompleteOptions(filters);
	}

	checkInPatients(filters: ICheckUpCheckInFilter): Observable<string> {
		return this._httpService.checkInPatients(filters);
	}
}
