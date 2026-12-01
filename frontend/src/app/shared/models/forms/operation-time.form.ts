import { FormControl } from "@angular/forms";

interface IOperationTimeForm {}

export class OperationTimeForm implements IOperationTimeForm {
	or_request_id = new FormControl<number>(0);
	waiting_start_date = new FormControl<any>(null);
	waiting_start_time = new FormControl<any>(null);
	or_room_start_date = new FormControl<any>(null);
	or_room_end_date = new FormControl<any>(null);
	or_room_in_time = new FormControl<any>(null);
	or_room_out_time = new FormControl<any>(null);
	anesthesia_start_date = new FormControl<any>(null);
	anesthesia_end_date = new FormControl<any>(null);
	anesthesia_in_time = new FormControl<any>(null);
	anesthesia_out_time = new FormControl<any>(null);
	operation_start_date = new FormControl<any>(null);
	operation_end_date = new FormControl<any>(null);
	operation_in_time = new FormControl<any>(null);
	operation_out_time = new FormControl<any>(null);
	rr_start_date = new FormControl<any>(null);
	rr_start_time = new FormControl<any>(null);
	rr_end_date = new FormControl<any>(null);
	rr_end_time = new FormControl<any>(null);
}
