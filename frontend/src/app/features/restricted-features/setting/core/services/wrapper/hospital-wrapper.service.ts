import { map, Observable, of } from "rxjs";
import { IDropdownItem } from "src/app/features/restricted-features/setting/core/interfaces/http/IDropdownItem";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IPageableData, ISubTableData } from "../../interfaces/base/IBase";
import { IHospitalFilters } from "../../interfaces/base/IFilters";
import { ISearchHospital } from "../../interfaces/http/ISearchHospital";
import { HospitalPayload } from "../../models/payloads/hospital.payload";
import { HospitalViewModel } from "../../models/views/hospital.view";
import { SearchHospitalViewModel } from "../../models/views/search-hospital.view";
import { AutocompleteService } from "../base/autocomplete.service";
import { MasterDataHttpService } from "../http/master-data-http.service";

@Injectable()
export class HospitalWrapperService {
	constructor(
		private httpService: MasterDataHttpService,
		private autocompleteService: AutocompleteService // private hospitalClinicStateService: HospitalClinicStateService
	) {}

	getHospitalTypes(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getHospitalTypes(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}

	getAllHospital(filters: IHospitalFilters = {}): Observable<IPageableData<HospitalViewModel>> {
		return this.httpService.getAllHospital(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => HospitalViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	addHospital(payload: HospitalPayload): Observable<HospitalViewModel> {
		return this.httpService.addHospital(payload).pipe(map(response => HospitalViewModel.mapFromHttpModel(response)));
	}

	detachHospital(id: string, payload: HospitalPayload): Observable<string> {
		return of(id);
		// return this.httpService.detachHospital(id, payload);
	}

	getRelationship(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getRelationship(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}

	getPatientType(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getPatientType(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}

	getSearchHospital(): Observable<ISubTableData<ISearchHospital>> {
		return this.httpService.getSearchHospital().pipe(
			map(response => {
				const { items, total } = response;
				const data = items.map(item => SearchHospitalViewModel.mapFromHttpModel(item));
				return { items: data, total };
			})
		);
	}
}
