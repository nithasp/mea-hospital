import { map, Observable } from "rxjs";
// import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AutocompleteService } from "src/app/features/restricted-features/setting/core/services/base/autocomplete.service";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IPageableData, ISubTableData } from "../../interfaces/base/IBase";
import { ICommonFilters } from "../../interfaces/base/IFilters";
import { IDropdownItem, IDropdownItemDivision } from "../../interfaces/http/IDropdownItem";
import { ISearchHospital } from "../../interfaces/http/ISearchHospital";
import { AddDevicePayload, UpdateDevicePayload } from "../../models/payloads/device.payload";
import { UpdateDocumentSignerPayload } from "../../models/payloads/documentSigner.payload";
import { HospitalPayload } from "../../models/payloads/hospital.payload";
import { AddHospitalTypePayload, UpdateHospitalTypePayload } from "../../models/payloads/hospitalType.payload";
import { UpdateMedicalRightPayload } from "../../models/payloads/medicalRight.payload";
import { UpdateTreatmentRightPayload } from "../../models/payloads/treatmentRight.payload";
import { DeviceViewModel } from "../../models/views/device.view";
import { DiseaseViewModel } from "../../models/views/disease.view";
import { DocumentSignerViewModel } from "../../models/views/documentSigner.view";
import { HospitalViewModel } from "../../models/views/hospital.view";
import { HospitalTypeViewModel } from "../../models/views/hospitalType.view";
import { MedicalRightViewModel } from "../../models/views/medicalRight.view";
import { MedicalTreatmentRightViewModel } from "../../models/views/medicalTreatmentRight.view";
import { SearchHospitalViewModel } from "../../models/views/search-hospital.view";
import { MasterDataHttpService } from "../http/master-data-http.service";
// import { HospitalViewModel } from "../../models/views/hospital.view";
// import { MasterDataHttpService } from "../http/master-data-http.service";

@Injectable()
export class MasterDataWrapperService {
	constructor(
		private httpService: MasterDataHttpService,
		private autocompleteService: AutocompleteService // private hospitalClinicStateService: HospitalClinicStateService
	) {}

	// NOTE: --- SERVICES for Setting Hospital page ---
	// TODO: move all the Setting Hospital SERVICES to here

	updateHospital(payload: HospitalPayload): Observable<HospitalViewModel> {
		return this.httpService.updateHospital(payload).pipe(map(response => HospitalViewModel.mapFromHttpModel(response)));
	}

	updateStatusHospital(id: number, status: number): Observable<{}> {
		return this.httpService.updateStatusHospital(id, status).pipe(map(response => response));
	}

	deleteHospital(id: number): Observable<{}> {
		return this.httpService.deleteHospital(id).pipe(map(response => response));
	}

	// NOTE: --- SERVICES for Setting Hospital-type page ---

	getAllHospitalType(filters: ICommonFilters = {}): Observable<IPageableData<HospitalTypeViewModel>> {
		return this.httpService.getAllHospitalType(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => HospitalTypeViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}
	getHospitalTypeDetail(hospitalTypeId: string): Observable<HospitalTypeViewModel> {
		return this.httpService
			.getHospitalTypeDetail(hospitalTypeId)
			.pipe(map(response => HospitalTypeViewModel.mapFromHttpModel(response)));
	}
	addHospitalType(payload: AddHospitalTypePayload): Observable<HospitalTypeViewModel> {
		return this.httpService
			.addHospitalType(payload)
			.pipe(map(response => HospitalTypeViewModel.mapFromHttpModel(response)));
	}
	updateHospitalType(payload: UpdateHospitalTypePayload): Observable<HospitalTypeViewModel> {
		return this.httpService
			.updateHospitalType(payload)
			.pipe(map(response => HospitalTypeViewModel.mapFromHttpModel(response)));
	}

	// NOTE: --- SERVICES for Setting Device page ---

	getAllDevice(filters: ICommonFilters = {}): Observable<IPageableData<DeviceViewModel>> {
		return this.httpService.getAllDevice(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => DeviceViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}
	getDeviceDetail(deviceId: string): Observable<DeviceViewModel> {
		return this.httpService.getDeviceDetail(deviceId).pipe(map(response => DeviceViewModel.mapFromHttpModel(response)));
	}
	addDevice(payload: AddDevicePayload): Observable<DeviceViewModel> {
		return this.httpService.addDevice(payload).pipe(map(response => DeviceViewModel.mapFromHttpModel(response)));
	}
	updateDevice(payload: UpdateDevicePayload): Observable<DeviceViewModel> {
		return this.httpService.updateDevice(payload).pipe(map(response => DeviceViewModel.mapFromHttpModel(response)));
	}

	// NOTE: --- SERVICES for Setting Medical-right page ---

	getAllMedicalRight(filters: ICommonFilters = {}): Observable<IPageableData<MedicalRightViewModel>> {
		return this.httpService.getAllMedicalRight(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => MedicalRightViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}
	getMedicalRightDetail(medicalRightId: string): Observable<MedicalRightViewModel> {
		return this.httpService
			.getMedicalRightDetail(medicalRightId)
			.pipe(map(response => MedicalRightViewModel.mapFromHttpModel(response)));
	}
	updateMedicalRight(payload: UpdateMedicalRightPayload): Observable<MedicalRightViewModel> {
		return this.httpService
			.updateMedicalRight(payload)
			.pipe(map(response => MedicalRightViewModel.mapFromHttpModel(response)));
	}

	// NOTE: --- SERVICES for Setting Treatment-right page ---
	// TODO: move all the Setting Treatment-right SERVICES to here

	updateTreatmentRight(payload: UpdateTreatmentRightPayload): Observable<MedicalTreatmentRightViewModel> {
		return this.httpService
			.updateTreatmentRight(payload)
			.pipe(map(response => MedicalTreatmentRightViewModel.mapFromHttpModel(response)));
	}

	// NOTE: --- SERVICES for Setting Document-signer page ---
	// TODO: move all the Setting Document-signer SERVICES to here

	updateDocumentSigner(payload: UpdateDocumentSignerPayload): Observable<DocumentSignerViewModel> {
		return this.httpService
			.updateDocumentSigner(payload)
			.pipe(map(response => DocumentSignerViewModel.mapFromHttpModel(response)));
	}

	// NOTE: --- API for All Dropdown ---
	// TODO: move all the Dropdown SERVICES to here
	getSuggestionTypes(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getSuggestionTypes(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}
	getRights(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getRights(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}
	getRightTypes(): Observable<Array<AutoCompleteOption<IDropdownItem>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItem>(this.httpService.getRightTypes(), item =>
			AutoCompleteOption.mapData<IDropdownItem>(item, ["id"], ["name"])
		);
	}

	// NOTE: --- API for extra form ---
	getSearchHospital(): Observable<ISubTableData<ISearchHospital>> {
		return this.httpService.getSearchHospital().pipe(
			map(response => {
				const { items, total } = response;
				const data = items.map(item => SearchHospitalViewModel.mapFromHttpModel(item));
				return { items: data, total };
			})
		);
	}

	getDivision(isAllOption?: boolean): Observable<Array<AutoCompleteOption<IDropdownItemDivision>>> {
		return this.autocompleteService.getAutocompleteOptions<IDropdownItemDivision>(
			this.httpService.getDivision(isAllOption),
			item => AutoCompleteOption.mapData<IDropdownItemDivision>(item, ["id"], ["division"])
		);
	}

	getDiseaseList(): Observable<Array<DiseaseViewModel>> {
		return this.httpService.getDiseaseList().pipe(
			map(response => {
				const data = response.map(item => DiseaseViewModel.mapFromHttpModel(item));
				return data;
			})
		);
	}
}
