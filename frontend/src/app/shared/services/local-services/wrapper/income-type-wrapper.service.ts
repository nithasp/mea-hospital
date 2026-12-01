import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IncomeTypePayload } from "@shared/models/payload/income-type.payload";
import { IncomeTypeViewModal } from "@shared/models/view/income-type.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IncomeTypeHttpService } from "../http/income-type-http.service";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { IIncomeType } from "@shared/models/interfaces/http/IIncomeType";

@Injectable()
export class IncomeTypeWrapperService {
	constructor(private incomeTypeHttpService: IncomeTypeHttpService, private autocompleteService: AutocompleteService) {}

	addIncomeType(payload: IncomeTypePayload): Observable<IncomeTypeViewModal> {
		return this.incomeTypeHttpService
			.addIncomeType(payload)
			.pipe(map(response => IncomeTypeViewModal.mapFromHttpModel(response)));
	}

	updateIncomeType(IncomeTypeId: number, payload: IncomeTypePayload): Observable<IncomeTypeViewModal> {
		return this.incomeTypeHttpService
			.updateIncomeType(IncomeTypeId, payload)
			.pipe(map(response => IncomeTypeViewModal.mapFromHttpModel(response)));
	}

	getIncomeTypeById(IncomeTypeId: number): Observable<IncomeTypeViewModal> {
		return this.incomeTypeHttpService
			.getIncomeTypeById(IncomeTypeId)
			.pipe(map(response => IncomeTypeViewModal.mapFromHttpModel(response)));
	}

	getIncomeTypeList(filters: any): Observable<IDataV2<IncomeTypeViewModal>> {
		return this.incomeTypeHttpService.getIncomeTypeList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => IncomeTypeViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getIncomeTypeListAutocomplete(filters: any): Observable<AutoCompleteOption<any>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<any>(
			this.incomeTypeHttpService.getIncomeTypeList(filters),
			item => AutoCompleteOption.mapData<IIncomeType>(item, ["id"], ["english_name"], ["regional_name"])
		);
	}

	getIncomeTypeUploadedRecords(filters: any, file_id: number): Observable<IDataV2<IncomeTypeViewModal>> {
		return this.incomeTypeHttpService.getUploadedRecords(filters, file_id).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => IncomeTypeViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getIncomeTypeHistoryLogs(incomeTypeID: number): Observable<IDataV2<IncomeTypeViewModal>> {
		return this.incomeTypeHttpService.getIncomeTypeHistoryLogs(incomeTypeID).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => IncomeTypeViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}
}
