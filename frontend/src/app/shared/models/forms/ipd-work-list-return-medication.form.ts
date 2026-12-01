import { FormControl, Validators } from "@angular/forms";
import { IIpdWorkListReturnedMedicationView } from "../view/ipd-work-list-returned-medication.view";
import { ReturnMedicineDialogInput } from "src/app/features/restricted-features/ipd/work-list/return-medication/return-medicinces-dialog";

export interface IIpdWorkListReturnMedicationForm {
	id: FormControl<number | null>;
	medicationName: FormControl<string | null>;
	dispensedQuantity: FormControl<number | null>;
	notCompletedCount: FormControl<number | null>;
	unit: FormControl<string | null>;
	returnedQuantity: FormControl<number | null>;
	batchNo: FormControl<string | null>;
	outlet: FormControl<string | null>;
	returnBy: FormControl<string | null>;
	returnNote: FormControl<string | null>;
	orderItemId: FormControl<number | null>;
	drugId: FormControl<string | null>;
}

export class IpdWorkListReturnMedicationForm implements IIpdWorkListReturnMedicationForm {
	id: FormControl<number | null> = new FormControl(null);
	medicationName: FormControl<string | null> = new FormControl(null);
	dispensedQuantity: FormControl<number | null> = new FormControl(null);
	notCompletedCount: FormControl<number | null> = new FormControl(null);
	unit: FormControl<string | null> = new FormControl(null);
	returnedQuantity: FormControl<number | null> = new FormControl(null, Validators.required);
	batchNo: FormControl<string | null> = new FormControl(null);
	outlet: FormControl<string | null> = new FormControl(null);
	returnBy: FormControl<string | null> = new FormControl(null);
	returnNote: FormControl<string | null> = new FormControl(null);
	orderItemId: FormControl<number | null> = new FormControl(null);
	drugId: FormControl<string | null> = new FormControl(null);

	static mapFromReturnMedicineDialogInput(viewData: ReturnMedicineDialogInput): IIpdWorkListReturnMedicationForm {
		const formData: IIpdWorkListReturnMedicationForm = new IpdWorkListReturnMedicationForm();

		formData.id.setValue(null);
		formData.medicationName.setValue(viewData.medicationName);
		formData.dispensedQuantity.setValue(viewData.dispensedQuantity + (viewData.returned ?? 0));
		formData.notCompletedCount.setValue(viewData.notCompletedCount);
		formData.unit.setValue(viewData.unit);
		formData.returnedQuantity.setValue(viewData.returned ?? null);
		formData.batchNo.setValue(viewData.batchNo);
		formData.outlet.setValue(viewData.outlet);
		formData.returnBy.setValue(viewData.returnBy);
		formData.returnNote.setValue(viewData.returnNotes ?? null);
		formData.orderItemId.setValue(viewData.orderItemId);
		formData.drugId.setValue(viewData.drugId);

		return formData;
	}
}
