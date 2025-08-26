import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";

import { IBase, IPageableData, ISubTableData } from "../../interfaces/base/IBase";
import { ICommonFilters, IHospitalFilters } from "../../interfaces/base/IFilters";
import { IDevice } from "../../interfaces/http/IDevice";
import { IDisease } from "../../interfaces/http/IDisease";
import { IDocumentSigner } from "../../interfaces/http/IDocumentSigner";
import { IDropdownItem, IDropdownItemDivision } from "../../interfaces/http/IDropdownItem";
import { IHospital } from "../../interfaces/http/IHospital";
import { IHospitalType } from "../../interfaces/http/IHospitalType";
import { IMedicalRight } from "../../interfaces/http/IMedicalRight";
import { IMedicalTreatmentRight } from "../../interfaces/http/IMedicalTreatmentRight";
import { ISearchHospital } from "../../interfaces/http/ISearchHospital";
import { AddDevicePayload, UpdateDevicePayload } from "../../models/payloads/device.payload";
import { UpdateDocumentSignerPayload } from "../../models/payloads/documentSigner.payload";
import { HospitalPayload } from "../../models/payloads/hospital.payload";
import { AddHospitalTypePayload, UpdateHospitalTypePayload } from "../../models/payloads/hospitalType.payload";
import { UpdateMedicalRightPayload } from "../../models/payloads/medicalRight.payload";
import { UpdateTreatmentRightPayload } from "../../models/payloads/treatmentRight.payload";

import { ModuleHttpService } from "./module-http.service";

@Injectable()
export class MasterDataHttpService {
	constructor(private baseHttpService: ModuleHttpService) {}

	// NOTE: --- API for Setting Hospital page ---
	getAllHospital(filters: IHospitalFilters = {}): Observable<IPageableData<IHospital>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHospital>>>(
				`master/list-hospital`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	addHospital(hospitalData: HospitalPayload): Observable<IHospital> {
		return this.baseHttpService
			.post<IBase<IHospital>>(`master/add-hospital`, hospitalData)
			.pipe(map(response => response.data));
	}

	updateHospital(hospitalData: HospitalPayload): Observable<IHospital> {
		return this.baseHttpService
			.post<IBase<IHospital>>(`master/edit-hospital`, hospitalData)
			.pipe(map(response => response.data));
	}

	updateStatusHospital(id: number, status: number): Observable<{}> {
		return this.baseHttpService.post<IBase<{}>>(`master/enabled-hospital/${id}/${status}`, null);
	}

	deleteHospital(id: number): Observable<{}> {
		return this.baseHttpService.delete<IBase<{}>>(`master/delete-hospital/${id}`);
	}

	// NOTE: --- API for Setting Hospital-type page ---

	getAllHospitalType(filters: ICommonFilters = {}): Observable<IPageableData<IHospitalType>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHospitalType>>>(
				`master/list-hospital-type`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getHospitalTypeDetail(hospitalTypeId: string): Observable<IHospitalType> {
		return this.baseHttpService
			.get<IBase<IHospitalType>>(`master/view-hospital-type/${hospitalTypeId}`)
			.pipe(map(response => response.data));
	}

	addHospitalType(payload: AddHospitalTypePayload): Observable<IHospitalType> {
		return this.baseHttpService
			.post<IBase<IHospitalType>>(`master/add-hospital-type`, payload)
			.pipe(map(response => response.data));
	}

	updateHospitalType(payload: UpdateHospitalTypePayload): Observable<IHospitalType> {
		return this.baseHttpService
			.post<IBase<IHospitalType>>(`master/edit-hospital-type`, payload)
			.pipe(map(response => response.data));
	}

	// NOTE: --- API for Setting Device page ---

	getAllDevice(filters: ICommonFilters = {}): Observable<IPageableData<IDevice>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDevice>>>(
				`master/list-device`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getDeviceDetail(deviceId: string): Observable<IDevice> {
		return this.baseHttpService
			.get<IBase<IDevice>>(`master/view-device/${deviceId}`)
			.pipe(map(response => response.data));
	}

	addDevice(payload: AddDevicePayload): Observable<IDevice> {
		return this.baseHttpService.post<IBase<IDevice>>(`master/add-device`, payload).pipe(map(response => response.data));
	}

	updateDevice(payload: UpdateDevicePayload): Observable<IDevice> {
		return this.baseHttpService
			.post<IBase<IDevice>>(`master/edit-device`, payload)
			.pipe(map(response => response.data));
	}

	// NOTE: --- API for Setting Medical-right page ---

	getAllMedicalRight(filters: ICommonFilters = {}): Observable<IPageableData<IMedicalRight>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IMedicalRight>>>(
				`master/list-medical-rights`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getMedicalRightDetail(medicalRightId: string): Observable<IMedicalRight> {
		return this.baseHttpService
			.get<IBase<IMedicalRight>>(`master/view-medical-rights/${medicalRightId}`)
			.pipe(map(response => response.data));
	}

	updateMedicalRight(payload: UpdateMedicalRightPayload): Observable<IMedicalRight> {
		return this.baseHttpService
			.post<IBase<IMedicalRight>>(`master/edit-medical-rights`, payload)
			.pipe(map(response => response.data));
	}

	// NOTE: --- API for Setting Treatment-right page ---
	// TODO: move all the Setting Treatment-right API to here

	updateTreatmentRight(payload: UpdateTreatmentRightPayload): Observable<IMedicalTreatmentRight> {
		return this.baseHttpService
			.post<IBase<IMedicalTreatmentRight>>(`master/edit-referral-welfare`, payload)
			.pipe(map(response => response.data));
	}

	// NOTE: --- API for Setting Document-signer page ---
	// TODO: move all the Setting Document-signer API to here

	updateDocumentSigner(payload: UpdateDocumentSignerPayload): Observable<IDocumentSigner> {
		return this.baseHttpService
			.post<IBase<IDocumentSigner>>(`master/edit-signatory`, payload)
			.pipe(map(response => response.data));
	}

	// NOTE: --- API for All Dropdown ---
	getHospitalTypes(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-hospital-type`)
			.pipe(map(response => response.data));
	}

	getRelationship(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-relationship`)
			.pipe(map(response => response.data));
	}

	getPatientType(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-patient-type`)
			.pipe(map(response => response.data));
	}

	getSuggestionTypes(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-suggestion-type`)
			.pipe(map(response => response.data));
		// { id: 1, name: "ให้คำปรึกษาภายใน" }, { id: 2, name: "ให้คำปรึกษาภายนอก" }
	}

	getRights(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-rights`)
			.pipe(map(response => response.data));
	}

	getRightTypes(): Observable<IPageableData<IDropdownItem>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItem>>>(`master/list-type-rights`)
			.pipe(map(response => response.data));
	}

	// NOTE: --- API for extra form ---
	getSearchHospital(): Observable<ISubTableData<ISearchHospital>> {
		return this.baseHttpService
			.post<IBase<ISubTableData<ISearchHospital>>>(`master/search-hospital`, { search: "", field: "hospital_code" })
			.pipe(map(response => response.data));
	}

	getDivision(isAllOption?: boolean): Observable<IPageableData<IDropdownItemDivision>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDropdownItemDivision>>>(`datafilter/division${isAllOption ? "/?type_list=all" : ""}`)
			.pipe(map(response => response.data));
	}

	getDiseaseList(): Observable<Array<IDisease>> {
		return this.baseHttpService.get<IBase<Array<IDisease>>>(`master/list-disease`).pipe(map(response => response.data));
	}
}
