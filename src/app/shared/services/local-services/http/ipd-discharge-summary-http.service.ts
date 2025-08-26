import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IPlacedOrderSheetFilter } from "@shared/models/interfaces/filters/IPatientOrderFilter";
import { IIpdDischargeSummary } from "@shared/models/interfaces/http/IIpdDischargeSummary";
import { IPatientOrder } from "@shared/models/interfaces/http/IPatientOrder";
import { IpdDischargeSummaryPayload } from "@shared/models/payload/ipd-discharge-summary.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { map, Observable } from "rxjs";

@Injectable()
export class IpdDischargeSummaryHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService) {}

	getDischargeSummary(admissionId: number): Observable<IIpdDischargeSummary> {
		return this._baseGatewayHttpService
			.get<IBaseV2<IIpdDischargeSummary>>(`admission/discharge-summary/${admissionId}`)
			.pipe(map(response => response?.data));
	}

	saveDischargeSummary(payload: IpdDischargeSummaryPayload): Observable<string> {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`admission/discharge-summary`, payload)
			.pipe(map(response => response?.data));
	}

	initiateDischargeSummaryStatus(
		payload: { initiated_by: string; initiated_at: string },
		admissionId: number
	): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`admission/discharge-summary/initiate/${admissionId}`, payload)
			.pipe(map(response => response?.data));
	}

	reverseDischargeSummaryStatus(reverseReason: string, admissionId: number): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`admission/discharge-summary/reverse/${admissionId}`, {
				reverse_reason: reverseReason
			})
			.pipe(map(response => response?.data));
	}

	updateFinalDischargeSummaryStatus(
		payload: { completed_by: string; completed_at: string },
		admissionId: number
	): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`admission/discharge-summary/complete/${admissionId}`, payload)
			.pipe(map(response => response?.data));
	}

	getHomeMedicationList(filters: Partial<IPlacedOrderSheetFilter>): Observable<IDataV2<IPatientOrder>> {
		return this._baseGatewayHttpService
			.postWrapper<IBaseV2<IDataV2<IPatientOrder>>>(
				`patient_order/work_list/list`,
				filters,
				ErrorHandlerEnum.IPD_DISCHARGE_SUMMARY_HOME_MEDICATION_LIST
			)
			.pipe(map(response => response.data));
	}

	deleteTemplateFile(imageId: number): Observable<IBaseV2<string>> {
		return this._baseGatewayHttpService
			.delete<IBaseV2<string>>(`patient_order/patient_bucket/${imageId}`, {})
			.pipe(map(response => response));
	}

	printDischargeSummaryTemplate(filters: { th_lang: boolean }): Observable<IBaseV2<{ Pdf: any }>> {
		return this._baseGatewayHttpService.get(`admission/discharge-summary/print`, setFilter(filters));
	}

	printDischargeSummaryCauseOfDeathTemplate(): Observable<IBaseV2<{ Pdf: any }>> {
		return this._baseGatewayHttpService.get(`admission/discharge-summary/print/cause-of-death`);
	}
}
