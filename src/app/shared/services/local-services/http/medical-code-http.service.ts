import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IMedicalCodeChild } from "@shared/models/interfaces/http/IMedicalCodeChild";
import { IMedicalCodeParent } from "@shared/models/interfaces/http/IMedicalCodeParent";
import { MedicalCodeChildPayload } from "@shared/models/payload/medical-code-child.payload";
import { MedicalCodeParentPayload } from "@shared/models/payload/medical-code-parent.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class MedicalCodeHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getAllMedicalCodeParentList(filters: any): Observable<IDataV2<IMedicalCodeParent>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeParent>>>(`medical_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	addMedicalCodeParent(payload: MedicalCodeParentPayload, params: any): Observable<IMedicalCodeParent> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IMedicalCodeParent>>(`medical_code`, payload, params)
			.pipe(map(response => response.data));
	}

	updateMedicalCodeParent(id: number, payload: MedicalCodeParentPayload, params: any): Observable<IMedicalCodeParent> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IMedicalCodeParent>>(`medical_code/${id}`, payload)
			.pipe(map(response => response.data));
	}

	getMedicalCodeParentById(id: number): Observable<IMedicalCodeParent> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IMedicalCodeParent>>(`medical_code/${id}`)
			.pipe(map(response => response.data));
	}

	getAllMedicalCodeChildList(filters: any): Observable<IDataV2<IMedicalCodeChild>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeChild>>>(`medical_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	addMedicalCodeChild(payload: MedicalCodeChildPayload, params: any): Observable<IMedicalCodeChild> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IMedicalCodeChild>>(`medical_code`, payload, params)
			.pipe(map(response => response.data));
	}

	updateMedicalCodeChild(id: number, payload: MedicalCodeChildPayload, params: any): Observable<IMedicalCodeChild> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IMedicalCodeChild>>(`medical_code/${id}`, payload, params)
			.pipe(map(response => response.data));
	}

	getMedicalCodeChildById(id: number, params: any): Observable<IMedicalCodeChild> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IMedicalCodeChild>>(`medical_code/${id}`, params)
			.pipe(map(response => response.data));
	}

	getUploadedRecords(filters: any, file_id: number): Observable<IDataV2<IMedicalCodeChild>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeChild>>>(`bulk_upload/medical_code/${file_id}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getMedicalCodeParentHistoryLogs(medicalCodeID: number): Observable<IDataV2<IMedicalCodeParent>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeParent>>>(`medical_code/logs/${medicalCodeID}`)
			.pipe(map(response => response.data));
	}

	getMedicalCodeChildHistoryLogs(medicalCodeID: number, params: any): Observable<IDataV2<IMedicalCodeChild>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeChild>>>(`medical_code/logs/${medicalCodeID}`, params)
			.pipe(map(response => response.data));
	}
}
