import { map, Observable } from "rxjs";
import { AutocompleteService } from "src/app/features/restricted-features/setting/core/services/base/autocomplete.service";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IPageableData } from "../../interfaces/base/IBase";
import { ICommonFilters } from "../../interfaces/base/IFilters";
import { IDropdownItem } from "../../interfaces/http/IDropdownItem";
import { AddDocumentSignerPayload } from "../../models/payloads/documentSigner.payload";
import { DocumentSignerViewModel } from "../../models/views/documentSigner.view";
import { DocumentSignerHttpService } from "../http/document-signer-http.service";

@Injectable()
export class DocumentSignerWrapperService {
	constructor(
		private httpService: DocumentSignerHttpService,
		private autocompleteService: AutocompleteService // private hospitalClinicStateService: HospitalClinicStateService
	) {}

	getWorkTypes(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getWorkTypes(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}

	getAllDocumentSigner(filters: ICommonFilters = {}): Observable<IPageableData<DocumentSignerViewModel>> {
		return this.httpService.getAllDocumentSigner(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => DocumentSignerViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	addDocumentSigner(payload: AddDocumentSignerPayload): Observable<DocumentSignerViewModel> {
		return this.httpService
			.addDocumentSigner(payload)
			.pipe(map(response => DocumentSignerViewModel.mapFromHttpModel(response)));
	}

	// detachDocumentSigner(id: string, payload: AddDocumentSignerPayload): Observable<string> {
	// 	return of(id);
	// 	// return this.httpService.detachDocumentSigner(id, payload);
	// }
}
