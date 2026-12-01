import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { MedicalCodeChildPayload } from "@shared/models/payload/medical-code-child.payload";
import { MedicalCodeParentPayload } from "@shared/models/payload/medical-code-parent.payload";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { MedicalCodeHttpService } from "@shared/services/local-services/http/medical-code-http.service";

@Injectable()
export class MedicalCodeWrapperService {
	constructor(private medicalcodeHttpService: MedicalCodeHttpService) {}
	getAllMedicalCodeParentList(filters: any): Observable<IDataV2<MedicalCodeParentViewModel>> {
		return this.medicalcodeHttpService.getAllMedicalCodeParentList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => MedicalCodeParentViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	addMedicalCodeParent(payload: MedicalCodeParentPayload, params: any): Observable<MedicalCodeParentViewModel> {
		return this.medicalcodeHttpService
			.addMedicalCodeParent(payload, params)
			.pipe(map(response => MedicalCodeParentViewModel.mapFromHttpModel(response)));
	}

	updateMedicalCodeParent(
		id: number,
		payload: MedicalCodeParentPayload,
		params: any
	): Observable<MedicalCodeParentViewModel> {
		return this.medicalcodeHttpService
			.updateMedicalCodeParent(id, payload, params)
			.pipe(map(response => MedicalCodeParentViewModel.mapFromHttpModel(response)));
	}

	getMedicalCodeParentById(id: number): Observable<MedicalCodeParentViewModel> {
		return this.medicalcodeHttpService
			.getMedicalCodeParentById(id)
			.pipe(map(response => MedicalCodeParentViewModel.mapFromHttpModel(response)));
	}

	getAllMedicalCodeChildList(filters: any): Observable<IDataV2<MedicalCodeChildViewModal>> {
		return this.medicalcodeHttpService.getAllMedicalCodeChildList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => MedicalCodeChildViewModal.mapFormHttpModal(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	addMedicalCodeChild(payload: MedicalCodeChildPayload, params: any): Observable<MedicalCodeChildViewModal> {
		return this.medicalcodeHttpService
			.addMedicalCodeChild(payload, params)
			.pipe(map(response => MedicalCodeChildViewModal.mapFormHttpModal(response)));
	}

	updateMedicalCodeChild(
		id: number,
		payload: MedicalCodeChildPayload,
		params: any
	): Observable<MedicalCodeChildViewModal> {
		return this.medicalcodeHttpService
			.updateMedicalCodeChild(id, payload, params)
			.pipe(map(response => MedicalCodeChildViewModal.mapFormHttpModal(response)));
	}

	getMedicalCodeChildById(id: number, params: any): Observable<MedicalCodeChildViewModal> {
		return this.medicalcodeHttpService
			.getMedicalCodeChildById(id, params)
			.pipe(map(response => MedicalCodeChildViewModal.mapFormHttpModal(response)));
	}

	getIncomeTypeUploadedRecords(filters: any, file_id: number): Observable<IDataV2<MedicalCodeChildViewModal>> {
		return this.medicalcodeHttpService.getUploadedRecords(filters, file_id).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => MedicalCodeChildViewModal.mapFormHttpModal(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getMedicalCodeParentHistoryLogs(medicalCodeID: number): Observable<IDataV2<MedicalCodeParentViewModel>> {
		return this.medicalcodeHttpService.getMedicalCodeParentHistoryLogs(medicalCodeID).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => MedicalCodeParentViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getMedicalCodeChildHistoryLogs(medicalCodeID: number, params: any): Observable<IDataV2<MedicalCodeChildViewModal>> {
		return this.medicalcodeHttpService.getMedicalCodeChildHistoryLogs(medicalCodeID, params).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => MedicalCodeChildViewModal.mapFormHttpModal(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}
}
