import { formatLocalDateTime } from "@shared/functions";
import { IConcurrencyRequestV2CamelCase } from "../interfaces/base/IConcurrencyV2CamelCase";
import { IIpdWorkListReturnMedication } from "../interfaces/http/IIpdWorkListReturnMedication";
import {
	IIpdWorkListReturnedMedicationView,
	IpdWorkListReturnedMedicationViewModel
} from "./ipd-work-list-returned-medication.view";
import { ReturnMedicationStatusEnum } from "@shared/enums/return-medication-status.enum";
import { IPDWorkListOrderType } from "@shared/enums/ipd-worklist.enum";

export interface IIpdWorkListReturnMedicationView extends IConcurrencyRequestV2CamelCase {
	orderDate: string | null;
	orderItemId: string | null;
	orderNo: string | null;
	orderType: IPDWorkListOrderType.CONTINUE | IPDWorkListOrderType.ONEDAY | null;
	itemId: string | null;
	medicationName: string | null;
	medicationCode: string | null;
	dispensed: number;
	medicationUnit: string | null;
	returned: number;
	batchNo: string | null;
	outlet: string | null;
	// triggerSearch$: BehaviorSubject<IReturnMedicationFilters>;
	// returnedListObs$: Observable<IDataV2<IIpdWorkListReturnedMedicationView>>;
	returnedList: Array<IIpdWorkListReturnedMedicationView>;
	hasReturnedList: boolean;
	// isLoading$: BehaviorSubject<boolean>;
	isViewed: boolean;
	notCompletedCount: number;
}

export class IpdWorkListReturnMedicationViewModel implements IIpdWorkListReturnMedicationView {
	orderDate: string | null;
	orderItemId: string | null;
	orderNo: string | null;
	orderType: IPDWorkListOrderType.CONTINUE | IPDWorkListOrderType.ONEDAY | null;
	itemId: string | null;
	medicationName: string | null;
	medicationCode: string | null;
	dispensed: number;
	medicationUnit: string | null;
	returned: number;
	batchNo: string | null;
	outlet: string | null;
	// triggerSearch$: BehaviorSubject<IReturnMedicationFilters>;
	// returnedListObs$: Observable<IDataV2<IIpdWorkListReturnedMedicationView>>;
	returnedList: Array<IIpdWorkListReturnedMedicationView>;
	hasReturnedList: boolean;
	// isLoading$: BehaviorSubject<boolean>;
	isViewed: boolean;
	notCompletedCount: number;

	id: number;
	isActive: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	createdAt: string | null;
	createdBy: string | null;
	createdByName: string | null;
	updatedAt: string | null;
	updatedBy: string | null;
	updatedByName: string | null;
	deletedAt: string | null;
	deletedBy: string | null;
	deletedByName: string | null;

	static mapFromHttpModel(httpData: IIpdWorkListReturnMedication): IIpdWorkListReturnMedicationView {
		const viewData: IIpdWorkListReturnMedicationView = new IpdWorkListReturnMedicationViewModel();
		const returnedList = (httpData.returned_list ?? [])
			.filter(
				element =>
					element.returned_status === ReturnMedicationStatusEnum.PENDING ||
					element.returned_status === ReturnMedicationStatusEnum.RETURNED
			)
			.map(element => IpdWorkListReturnedMedicationViewModel.mapFromHttpModel(element));
		const completedReturnedCount =
			(httpData.returned_list ?? [])
				.filter(element => element.returned_status === ReturnMedicationStatusEnum.RETURNED)
				.map(element => IpdWorkListReturnedMedicationViewModel.mapFromHttpModel(element))?.length ?? 0;

		viewData.id = httpData.id;
		viewData.isActive = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.createdAt = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.createdBy = httpData.created_by;
		viewData.createdByName = httpData.created_by_name;
		viewData.updatedAt = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updatedBy = httpData.updated_by ?? null;
		viewData.updatedByName = httpData.updated_by_name ?? null;
		viewData.deletedAt = httpData.deleted_at ? formatLocalDateTime(httpData.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deletedBy = httpData.deleted_by ?? null;
		viewData.deletedByName = httpData.deleted_by_name ?? null;

		viewData.orderDate = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY") : "";
		viewData.orderItemId = httpData.order_item_id;
		viewData.orderNo = httpData.order_no;
		viewData.orderType = httpData.order_type as any;
		viewData.itemId = httpData.item_id;
		viewData.medicationName = httpData.item_name;
		viewData.medicationCode = null;
		viewData.dispensed = isNaN(httpData.dispensed) ? 0 : Number(httpData.dispensed);
		viewData.medicationUnit = httpData.unit;
		viewData.returned = returnedList.length
			? returnedList.map(element => element.returned ?? 0).reduce((a, b) => a + b)
			: 0;
		viewData.batchNo = httpData.batch_no;
		viewData.outlet = httpData.outlet;
		// viewData.isLoading$ = new BehaviorSubject(true);
		viewData.isViewed = false;
		// viewData.triggerSearch$ = new BehaviorSubject({
		// 	...defaultSearchPayload,
		// 	order_no: viewData.orderNo ?? undefined
		// } as IReturnMedicationFilters);
		// viewData.returnedListObs$ = viewData.triggerSearch$.pipe(
		// 	tap(() => {
		// 		viewData.isLoading$.next(true);
		// 	}),
		// 	switchMap(res => {
		// 		return ipdPatientWorkListReturnMedicationWrapperService.getReturnedMedicationList(res);
		// 	}),
		// 	tap(() => {
		// 		viewData.isLoading$.next(false);
		// 	})IpdWorkListReturnedMedicationViewModel
		// );

		viewData.returnedList = returnedList;
		viewData.hasReturnedList = returnedList.length > 0;
		viewData.notCompletedCount = viewData.dispensed - completedReturnedCount;

		return viewData;
	}
}
