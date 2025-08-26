import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { map, Observable } from "rxjs";
import { RegistrationEmployeeHttpService } from "../http/registration-employee-http";
import { RegistrationEmployeeViewModel } from "@shared/models/view/registration-employee.view";
import { RegistrationEmployeeDetailViewModel } from "@shared/models/view/registration-employee-detail.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { IEmployeePosition } from "@shared/models/interfaces/http/IEmployeePosition";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IOrganizationDivision } from "@shared/models/interfaces/http/IOrganizationDivision";
import { IOrganizationDivisionSection } from "@shared/models/interfaces/http/IOrganizationDivisionSection";

@Injectable()
export class RegistrationEmployeeWrapperService {
	constructor(
		private _httpService: RegistrationEmployeeHttpService,
		private _autocompleteService: AutocompleteService
	) {}

	getPatientList(filters: any): Observable<IDataV2<RegistrationEmployeeViewModel>> {
		return this._httpService.getPatientList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => RegistrationEmployeeViewModel.mapFromHttpModel(item));
					return { ...response.pageable, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPatientDetailByEmployeeId(employeeId: string): Observable<RegistrationEmployeeDetailViewModel> {
		return this._httpService.getPatientDetailByEmployeeId(employeeId).pipe(
			map(response => {
				return RegistrationEmployeeDetailViewModel.mapFromHttpModel(response);
			})
		);
	}

	getAutoCompleteEmployeePosition(): Observable<AutoCompleteOption<IEmployeePosition>[]> {
		return this._autocompleteService.getAutocompleteOptionsV2<IEmployeePosition>(
			this._httpService.getEmployeePosition().pipe(
				map(res => {
					const data: IDataV2<IEmployeePosition> = {
						content: res
					} as any;

					return data;
				})
			),
			item => AutoCompleteOption.mapData<IEmployeePosition>(item, ["position_code"], ["position"])
		);
	}

	getAutoCompleteOrganizationDivision(): Observable<AutoCompleteOption<IOrganizationDivision>[]> {
		return this._autocompleteService.getAutocompleteOptionsV2<IOrganizationDivision>(
			this._httpService.getOrganizationDivision().pipe(
				map(res => {
					const data: IDataV2<IOrganizationDivision> = {
						content: res
					} as any;

					return data;
				})
			),
			item => AutoCompleteOption.mapData<IOrganizationDivision>(item, ["division_code"], ["text"])
		);
	}

	getAutoCompleteOrganizationDivisionSection(
		id: number
	): Observable<AutoCompleteOption<IOrganizationDivisionSection>[]> {
		return this._autocompleteService.getAutocompleteOptionsV2<IOrganizationDivisionSection>(
			this._httpService.getOrganizationDivisionSection(id).pipe(
				map(res => {
					const data: IDataV2<IOrganizationDivisionSection> = {
						content: res
					} as any;

					return data;
				})
			),
			item => AutoCompleteOption.mapData<IOrganizationDivisionSection>(item, ["section_code"], ["section_name"])
		);
	}
}
