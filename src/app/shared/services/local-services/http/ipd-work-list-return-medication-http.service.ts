import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IIpdWorkListReturnedMedication } from "@shared/models/interfaces/http/IIpdWorkListReturnedMedication";
import { IIpdWorkListReturnMedication } from "@shared/models/interfaces/http/IIpdWorkListReturnMedication";
import {
	IpdWorkListReturnMedicationCreatePayload,
	IpdWorkListReturnMedicationUpdatePayload
} from "@shared/models/payload/ipd-work-list-return-medication.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { map, Observable, of } from "rxjs";

@Injectable()
export class IpdWorkListReturnMedicationHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService) {}

	getReturnMedicationList(filters: ICommonFiltersV2 = {}): Observable<{
		items: Array<IIpdWorkListReturnMedication>;
		current_page: number;
		total_items: number;
		total_pages: number;
		page_size: number;
	}> {
		return this._baseGatewayHttpService
			.postWrapper<
				IBaseV2<{
					items: Array<IIpdWorkListReturnMedication>;
					current_page: number;
					total_items: number;
					total_pages: number;
					page_size: number;
				}>
			>(`patient-order/returned-medicines/get/items`, filters, ErrorHandlerEnum.IPD_PATIENT_WORK_LIST_RETURN_MEDICATION)
			.pipe(map(response => response.data));
	}

	getReturnedMedicationList(filters: ICommonFiltersV2 = {}): Observable<IDataV2<IIpdWorkListReturnedMedication>> {
		return this._baseGatewayHttpService
			.postWrapper<IBaseV2<IDataV2<IIpdWorkListReturnedMedication>>>(
				`patient-order/returned-medicines/get`,
				filters,
				ErrorHandlerEnum.IPD_PATIENT_WORK_LIST_RETURNED_MEDICATION
			)
			.pipe(map(response => response.data));
	}

	createReturnMedicine(payload: IpdWorkListReturnMedicationCreatePayload): Observable<string> {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`patient-order/returned-medicines`, payload)
			.pipe(map(response => response.data));
	}

	updateReturnMedicine(payload: IpdWorkListReturnMedicationUpdatePayload, id: number): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`patient-order/returned-medicines/${id}`, payload)
			.pipe(map(response => response.data));
	}

	cancelReturnMedicine(note: string, id: number): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`patient-order/returned-medicines/cancel/${id}`, {
				note
			})
			.pipe(map(response => response.data));
	}

	printReturnMedication(id: number): Observable<IBaseV2<{ pdf: any }>> {
		return this._baseGatewayHttpService.get(`admission-note/ipd/print/${id}`);
	}
}
