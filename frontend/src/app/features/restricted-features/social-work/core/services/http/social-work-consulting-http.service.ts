import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { IDropdownItemDivision } from "src/app/features/restricted-features/setting/core/interfaces/http/IDropdownItem";

import { Injectable } from "@angular/core";
import { PDF_MIME_TYPE } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";

import { IBase, IPageableData } from "../../interfaces/base/IBase";
import { ICommonFilters, IPaginationFilters } from "../../interfaces/base/IFilters";
import { ISuggestion } from "../../interfaces/http/ISuggestion";
import { ConsultingPayload } from "../../models/payloads/consulting.payload";
import { SocialWorkReportPayload } from "../../models/payloads/social-work-report.payload";

import { ModuleHttpService } from "./module-http.service";

@Injectable()
export class SocialWorkConsultingHttpService {
	constructor(private baseHttpService: ModuleHttpService) {}

	getAllSocialWorkConsulting(filters: ICommonFilters = {}): Observable<IPageableData<ISuggestion>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ISuggestion>>>(
				`suggestion/list-suggestion`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST, // TODO: check what enum use for?
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getSocialWorkConsultingByPatient(
		patient_id: string,
		filters: IPaginationFilters = {}
	): Observable<IPageableData<ISuggestion>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ISuggestion>>>(
				`suggestion/list-suggestion/${patient_id}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	addConsulting(payload: ConsultingPayload): Observable<ISuggestion> {
		return this.baseHttpService
			.post<IBase<ISuggestion>>(`suggestion/save-data`, payload)
			.pipe(map(response => response.data));
	}
	viewConsulting(suggestion_id: string): Observable<ISuggestion> {
		return this.baseHttpService
			.get<IBase<ISuggestion>>(`suggestion/view/${suggestion_id}`)
			.pipe(map(response => response.data));
	}
	updateConsulting(suggestion_id: string, payload: ConsultingPayload): Observable<ISuggestion> {
		return this.baseHttpService
			.post<IBase<ISuggestion>>(`suggestion/edit/${suggestion_id}`, payload)
			.pipe(map(response => response.data));
	}

	getReportPdfByFilter(payload: SocialWorkReportPayload): Observable<any> {
		return this.baseHttpService.postDocument(PDF_MIME_TYPE, `report/report-suggestion`, payload);
	}

	getDivision(isAllOption?: boolean): Observable<IPageableData<IDropdownItemDivision>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItemDivision>>>(`getdata/division${isAllOption ? "/?type_list=all" : ""}`)
			.pipe(map(response => response.data));
	}
}
