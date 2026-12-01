import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

interface IpdBedTransfer {
	
	date: FormControl<string | null> | string | null;
    time: FormControl<string | null> | string | null;
    to_ward: FormControl<string | null> | string | null;
    to_station: FormControl<string | null> | string | null;
    bed_id: FormControl<number | null> | number | null;
    note: FormControl<string | null> | string | null;
    is_hold: FormControl<number | null> | number | null;
    is_ipd_transfer:FormControl<number | null> | number | null;
}

export class IpdBedTransferForm implements IpdBedTransfer {
	
    date = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
    time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
    to_ward = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
    to_station = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
    bed_id = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
    note = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
    is_hold = new FormControl<number | null>(0);
    is_ipd_transfer = new FormControl<number | null>(null);
}

export class IpdBedTransferFormModel implements IpdBedTransfer {
	
	date: string | null;
    time: string | null;
    to_ward: string |null;
    to_station: string | null;
    bed_id: number | null;
    note: string | null;
    is_hold: number | null;
    is_ipd_transfer: number | null;
	
	static mapFromViewModel(viewData: any): IpdBedTransferFormModel {
		const formData = new IpdBedTransferFormModel();
        formData.date = viewData.date;
        formData.time = viewData.time;
        formData.to_ward = viewData?.to_ward;
        formData.bed_id = viewData.bed_id;
        formData.note = viewData.note;
        formData.is_hold = viewData.is_hold;
        formData.is_ipd_transfer = viewData.is_ipd_transfer;
		
		return formData;
	}
}