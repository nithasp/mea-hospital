import { IPDWorkListOrderType } from "@shared/enums/ipd-worklist.enum";

export interface ReturnMedicineDialogInput {
	orderNo: number;
	id: number | undefined;
	type: IPDWorkListOrderType.CONTINUE | IPDWorkListOrderType.ONEDAY;
	medicationName: string;
	dispensedQuantity: number;
	notCompletedCount: number;
	unit: string;
	batchNo: string;
	outlet: string;
	orderItemId: number;
	returnBy: string;
	drugId: string;
	returned: number | null | undefined;
	returnNotes: string | null | undefined;
}
