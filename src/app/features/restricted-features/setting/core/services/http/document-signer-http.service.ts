import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";

import { IBase, IPageableData } from "../../interfaces/base/IBase";
import { ICommonFilters } from "../../interfaces/base/IFilters";
import { IDocumentSigner } from "../../interfaces/http/IDocumentSigner";
import { IDropdownItem } from "../../interfaces/http/IDropdownItem";
import { AddDocumentSignerPayload } from "../../models/payloads/documentSigner.payload";

import { ModuleHttpService } from "./module-http.service";

@Injectable()
export class DocumentSignerHttpService {
	constructor(private baseHttpService: ModuleHttpService) {}

	getWorkTypes(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-work-type`)
			.pipe(map(response => response.data));
	}

	getAllDocumentSigner(filters: ICommonFilters = {}): Observable<IPageableData<IDocumentSigner>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDocumentSigner>>>(
				`master/list-signatory`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST, // TODO: check what enum use for?
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	addDocumentSigner(payload: AddDocumentSignerPayload): Observable<IDocumentSigner> {
		return this.baseHttpService
			.post<IBase<IDocumentSigner>>(`master/add-signatory`, payload)
			.pipe(map(response => response.data));
	}

	// detachDocumentSigner(id: string, payload: AddDocumentSignerPayload): Observable<string> {
	// 	return this.baseHttpService.patch<string>(`master/delete-signatory/${id}`, payload);
	// }
}
