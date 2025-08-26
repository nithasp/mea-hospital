import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { PDF_MIME_TYPE } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";

import { IBase, IPageableData, ISubTableData } from "../../interfaces/base/IBase";
import { ICommonFilters, IPaginationFilters } from "../../interfaces/base/IFilters";
import { ICapabilityRegister } from "../../interfaces/http/ICapabilityRegister";
import { IDropdownItem } from "../../interfaces/http/IDropdownItem";
import { IExpense } from "../../interfaces/http/IExpense";
import { IMedicalService } from "../../interfaces/http/IMedicalService";
import { ISocialWork } from "../../interfaces/http/ISocialWork";
import { ISocialWorkDetail } from "../../interfaces/http/ISocialWorkDetail";
import { ISocialWorkRegister } from "../../interfaces/http/ISocialWorkRegister";
import { ISuggestion } from "../../interfaces/http/ISuggestion";
import { CapabilityPayload } from "../../models/payloads/capability.payload";
import { ExpensePayload } from "../../models/payloads/expense.payload";
import { SocialWorkRegisterPayload } from "../../models/payloads/social-work-register.payload";

import { ModuleHttpService } from "./module-http.service";

@Injectable()
export class SocialWorkHttpService {
	constructor(private baseHttpService: ModuleHttpService) {}

	// get_____(): Observable<IPageableData<IDropdownItem>> {
	// 	return this.baseHttpService
	// 		.get<IBase<IPageableData<IDropdownItem>>>(`master/list-_____`)
	// 		.pipe(map(response => response.data));
	// }

	// for get master data
	getRightTypes(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-type-rights`)
			.pipe(map(response => response.data));
	}

	// menu SocialWork list
	getAllSocialWork(filters: ICommonFilters = {}): Observable<IPageableData<ISocialWork>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ISocialWork>>>(
				`socialwork/list-social-work`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST, // TODO: check what enum use for?
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}
	// menu SocialWork Consulting list
	getSocialWorkConsultingBySocialId(social_id: string): Observable<ISubTableData<ISuggestion>> {
		return this.baseHttpService
			.getWrapper<IBase<ISubTableData<ISuggestion>>>(
				`socialwork/list-social-suggestion/${social_id}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST // TODO: check what enum use for?
			)
			.pipe(map(response => response.data));
	}

	// menu SocialWork Report
	getSocialWorkReportPdf(social_id: string, signatoryId: string): Observable<any> {
		return this.baseHttpService.getDocument(PDF_MIME_TYPE, `report/infringe/generate-doc/${social_id}/${signatoryId}`);
	}

	// for register form
	saveSocialWorkRegister(payload: SocialWorkRegisterPayload): Observable<ISocialWorkRegister> {
		return this.baseHttpService
			.post<IBase<ISocialWorkRegister>>(`socialwork/save-data`, payload)
			.pipe(map(response => response.data));
	}
	updateSocialWorkRegister(payload: SocialWorkRegisterPayload, socialId: string): Observable<ISocialWorkRegister> {
		return this.baseHttpService
			.post<IBase<ISocialWorkRegister>>(`socialwork/edit/${socialId}`, payload)
			.pipe(map(response => response.data));
	}
	getSocialWorkRegisterDetail(socialId: string): Observable<ISocialWorkDetail> {
		return this.baseHttpService
			.get<IBase<ISocialWorkDetail>>(`socialwork/view/${socialId}`)
			.pipe(map(response => response.data));
	}
	cancelStatusSocialWork(socialWorkId: string): Observable<Pick<ISocialWork, "status">> {
		return this.baseHttpService
			.get<IBase<Pick<ISocialWork, "status">>>(`socialwork/update-status/${socialWorkId}`)
			.pipe(map(response => response.data));
	}

	// for tab 4 Suggestion (ข้อมูลให้คำปรึกษา)
	getSocialSuggestionList(socialId: string, filters: IPaginationFilters = {}): Observable<IPageableData<ISuggestion>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ISuggestion>>>(
				`socialwork/list-social-suggestion/${socialId}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}
	deleteSuggestion(suggestion_id: string): Observable<{}> {
		return this.baseHttpService.delete<IBase<{}>>(`suggestion/${suggestion_id}`);
	}

	// for tab 2 MedicalService (ค่ารักษาพยาบาล)
	getMedicalServiceList(
		socialId: string,
		filters: IPaginationFilters = {}
	): Observable<IPageableData<IMedicalService>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IMedicalService>>>(
				`socialwork/list-medical-service/${socialId}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}
	saveMedicalService(payload: ExpensePayload): Observable<IExpense> {
		return this.baseHttpService
			.post<IBase<IExpense>>(`socialwork/medical-service/save-data`, payload)
			.pipe(map(response => response.data));
	}
	updateMedicalService(payload: ExpensePayload, medicalId: number): Observable<IExpense> {
		return this.baseHttpService
			.post<IBase<IExpense>>(`socialwork/medical-service/edit/${medicalId}`, payload)
			.pipe(map(response => response.data));
	}
  deleteMedicalService(medicalId: string | number): Observable<{}> {
		return this.baseHttpService.delete<IBase<{}>>(`socialwork/medical-service/${medicalId}`);
	}

	// for tab 3 capability (ประเมินการสูญเสียสมรรถภาพ)
	getCapabilityList(
		socialId: string,
		filters: IPaginationFilters = {}
	): Observable<IPageableData<ICapabilityRegister>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ICapabilityRegister>>>(
				`capability/list-capability/${socialId}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}
	getCapabilityDetail(capability_id: string): Observable<ICapabilityRegister> {
		return this.baseHttpService
			.get<IBase<ICapabilityRegister>>(`capability/view/${capability_id}`)
			.pipe(map(response => response.data));
	}
	saveCapability(payload: CapabilityPayload): Observable<ICapabilityRegister> {
		return this.baseHttpService
			.post<IBase<ICapabilityRegister>>(`capability/save-data`, payload)
			.pipe(map(response => response.data));
	}
	updateCapability(payload: CapabilityPayload, capability_id: string): Observable<ICapabilityRegister> {
		return this.baseHttpService
			.post<IBase<ICapabilityRegister>>(`capability/edit/${capability_id}`, payload)
			.pipe(map(response => response.data));
	}
	cancelStatusCapability(capability_id: string): Observable<{ status: number }> {
		return this.baseHttpService
			.get<IBase<{ status: number }>>(`capability/update-status/${capability_id}`)
			.pipe(map(response => response.data));
	}
	deleteCapability(capability_id: string): Observable<{}> {
		return this.baseHttpService.delete<IBase<{}>>(`capability/${capability_id}`);
	}
	getCapabilityReportPdf(capability_id: string, signatoryId: string): Observable<any> {
		return this.baseHttpService.getDocument(
			PDF_MIME_TYPE,
			`report/capability/generate-doc/${capability_id}/${signatoryId}`
		);
	}
}
