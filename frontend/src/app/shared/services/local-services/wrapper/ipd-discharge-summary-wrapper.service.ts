import { Injectable } from "@angular/core";
import { IpdDischargeSummaryHttpService } from "../http/ipd-discharge-summary-http.service";
import { forkJoin, map, Observable } from "rxjs";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IPlacedOrderSheetFilter } from "@shared/models/interfaces/filters/IPatientOrderFilter";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IIpdDischargeSummaryView, IpdDischargeSummaryView } from "@shared/models/view/ipd-discharge-summary.view";
import { IpdDischargeSummaryPayload } from "@shared/models/payload/ipd-discharge-summary.payload";
import { PatientOrderMedicationViewModel } from "@shared/models/view/patient-order-medication.view";

@Injectable()
export class IpdDischargeSummaryWrapperService {
	constructor(
		private _sharedWrapperService: SharedWrapperService,
		private _ipdDischargeSummaryHttpService: IpdDischargeSummaryHttpService
	) {}

	getDischargeSummary(admissionId: number): Observable<IIpdDischargeSummaryView> {
		return this._ipdDischargeSummaryHttpService
			.getDischargeSummary(admissionId)
			.pipe(map(res => IpdDischargeSummaryView.mapFromHttpModel(res)));
	}

	saveDischargeSummary(payload: IpdDischargeSummaryPayload): Observable<string> {
		return this._ipdDischargeSummaryHttpService.saveDischargeSummary(payload);
	}

	initiateDischargeSummaryStatus(
		payload: { initiated_by: string; initiated_at: string },
		admissionId: number
	): Observable<string> {
		return this._ipdDischargeSummaryHttpService.initiateDischargeSummaryStatus(payload, admissionId);
	}

	reverseDischargeSummaryStatus(reverseReason: string, admissionId: number): Observable<string> {
		return this._ipdDischargeSummaryHttpService.reverseDischargeSummaryStatus(reverseReason, admissionId);
	}

	updateFinalDischargeSummaryStatus(
		payload: { completed_by: string; completed_at: string },
		admissionId: number
	): Observable<string> {
		return this._ipdDischargeSummaryHttpService.updateFinalDischargeSummaryStatus(payload, admissionId);
	}

	getHomeMedicationList(
		payload: Partial<IPlacedOrderSheetFilter>
	): Observable<IDataV2<PatientOrderViewModel["medication"][0]>> {
		return this._ipdDischargeSummaryHttpService.getHomeMedicationList(payload).pipe(
			map(res => {
				return {
					...res,
					content: (res.content ?? []).filter(
						element =>
							(element.medication ?? []).filter(element => element.order_type?.name === OrderTypeEnum.HOME_MED).length
					)
				};
			}),
			map(res => {
				const content: Array<PatientOrderViewModel["medication"][0]> = [];

				for (const data of res.content) {
					content.push(...data.medication.map(element => PatientOrderMedicationViewModel.mapFromHttpModel(element)));
				}

				return { ...res, content };
			}),
			map(res => {
				return { ...res, total_elements: res.content.length };
			})
		);
	}

	getImageFromBucket(mimeType: string, bucketId: number) {
		return this._sharedWrapperService.downloadBucketFile(mimeType, `patient_order/patient_bucket/${bucketId}/download`);
	}

	deleteTemplateFile(imageId: number): Observable<IBaseV2<string>> {
		return this._ipdDischargeSummaryHttpService.deleteTemplateFile(imageId);
	}

	printTemplate(filters: { th_lang: boolean }): Observable<
		Array<
			IBaseV2<{
				pdf: any;
			}>
		>
	> {
		return forkJoin([
			this._ipdDischargeSummaryHttpService.printDischargeSummaryTemplate(filters).pipe(
				map(res => {
					return {
						...res,
						data: {
							pdf: res.data?.Pdf
						}
					};
				})
			),
			this._ipdDischargeSummaryHttpService.printDischargeSummaryCauseOfDeathTemplate().pipe(
				map(res => {
					return {
						...res,
						data: {
							pdf: res.data?.Pdf
						}
					};
				})
			)
		]);
	}
}
