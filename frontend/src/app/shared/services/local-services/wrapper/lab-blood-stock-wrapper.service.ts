import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { LabBloodStockHttpService } from "../http/lab-blood-stock-http.service";
import { LabBloodStockViewModel } from "@shared/models/view/lab-blood-stock.view";
import { ILabBloodBankFilter } from "@shared/models/interfaces/filters/ILabBloodBankFilter";
import { LabBloodStockPayload } from "@shared/models/payload/lab-blood-stock.payload";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { ICorpLabItem } from "@shared/models/interfaces/http/ICorpLabItem";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { LabBloodDisposePayload } from "@shared/models/payload/lab-blood-dispose.payload";
import { LabBloodReservePayload } from "@shared/models/payload/lab-blood-reserve.payload";
import { PatientHttpService } from "../http/patient-http.service";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { LabBloodReservedViewModel } from "@shared/models/view/lab-blood-reserved.view";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { IPatient } from "@shared/models/interfaces/http/IPatient";
import { IStaff } from "@shared/models/interfaces/http/IStaff";
import { SharedHttpService } from "@shared/services/global-services/http/shared-http.service";

@Injectable()
export class LabBloodStockWrapperService {
	constructor(
		private labBloodStockHttpService: LabBloodStockHttpService,
		private autocompleteService: AutocompleteService,
		private patientHttpService: PatientHttpService,
		private sharedHttpService: SharedHttpService
	) {}

	getLabBloodStockList(filters: ILabBloodBankFilter): Observable<IDataV2<LabBloodStockViewModel>> {
		return this.labBloodStockHttpService.getLabBloodStockList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => LabBloodStockViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getLabBloodStockById(stockId: number): Observable<LabBloodStockViewModel> {
		return this.labBloodStockHttpService
			.getLabBloodStockById(stockId)
			.pipe(map(response => LabBloodStockViewModel.mapFromHttpModel(response)));
	}

	createLabBloodStock(payload: LabBloodStockPayload): Observable<LabBloodStockViewModel> {
		return this.labBloodStockHttpService
			.createLabBloodStock(payload)
			.pipe(map(response => LabBloodStockViewModel.mapFromHttpModel(response)));
	}

	updateLabBloodStock(stockId: number, payload: LabBloodStockPayload): Observable<LabBloodStockViewModel> {
		return this.labBloodStockHttpService
			.updateLabBloodStock(stockId, payload)
			.pipe(map(response => LabBloodStockViewModel.mapFromHttpModel(response)));
	}

	getAutoCompleteBloodType(filter: ICommonFiltersV2): Observable<AutoCompleteOption<ICorpLabItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpLabItem>(
			this.labBloodStockHttpService.getLabItemList(filter),
			item => AutoCompleteOption.mapData<ICorpLabItem>(item, ["id"], ["item_name_english"], ["item_name_local"])
		);
	}

	disposeBloodStock(type: string, payload: LabBloodDisposePayload): Observable<IBaseV2<string>> {
		return this.labBloodStockHttpService.disposeBloodStock(type, payload);
	}

	reserveBloodStock(payload: LabBloodReservePayload): Observable<IBaseV2<string>> {
		return this.labBloodStockHttpService.reserveBloodStock(payload);
	}

	getAutoCompletePatientId(organizationId: string, filter: ICustomFilters): Observable<AutoCompleteOption<IPatient>[]> {
		return this.autocompleteService.getAutocompleteOptions<IPatient>(
			this.patientHttpService.getAllPatients(organizationId, filter),
			item => AutoCompleteOption.mapData<IPatient>(item, ["idUlid"], ["id"], ["id"])
		);
	}

	getAutoCompletePatientName(
		organizationId: string,
		filter: ICustomFilters
	): Observable<AutoCompleteOption<IPatient>[]> {
		return this.autocompleteService.getAutocompleteOptions<IPatient>(
			this.patientHttpService.getAllPatients(organizationId, filter),
			item =>
				AutoCompleteOption.mapData<IPatient>(
					item,
					["idUlid"],
					["patientPersonDetail", "firstName"],
					["patientPersonDetail", "firstName_th"]
				)
		);
	}

	getAutoCompleteStaff(organizationId: string, filter: ICustomFilters): Observable<AutoCompleteOption<IStaff>[]> {
		return this.autocompleteService.getAutocompleteOptions<IStaff>(
			this.patientHttpService.getOrganizationStaffList(organizationId, filter),
			item =>
				AutoCompleteOption.mapData<IStaff>(
					item,
					["idUlid"],
					["personDetail", "firstName"],
					["personDetail", "middleName"]
				)
		);
	}

	getBloodBankEnumFilters(filter: any = {}): Observable<any> {
		return this.sharedHttpService.getEnumType(filter).pipe(
			map(response => {
				let formattedContent: Array<any> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map(enumData => {
						formattedContent.push({
							label: enumData.name,
							value: enumData.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}
}
