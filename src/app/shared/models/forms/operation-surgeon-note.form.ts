import { FormControl } from "@angular/forms";

interface IOperationItemSurgeonNoteForm {}

export class OperationItemSurgeonNoteForm implements IOperationItemSurgeonNoteForm {
	pre_files = new FormControl<any>([]);
	intra_files = new FormControl<any>([]);
	post_files = new FormControl<any>([]);
}

export class OperationDetailSurgeonNoteForm implements IOperationItemSurgeonNoteForm {
	or_request_id = new FormControl<number>(0);
	preop_care = new FormControl<string>("");
	operative_plan = new FormControl<string>("");
}

export class OperationDetailSurgeonNoteIntraForm implements IOperationItemSurgeonNoteForm {
	or_request_id = new FormControl<number>(0);
	position = new FormControl<string>("");
	incision = new FormControl<string>("");
	wound_type = new FormControl<string>("");
	procedures = new FormControl<string>("");
	patho_note = new FormControl<string>("");
	findings = new FormControl<string>("");
	patho = new FormControl<boolean>(true);
	operative_note = new FormControl<string>("");
}

export class OperationDetailSurgeonNotePostForm implements IOperationItemSurgeonNoteForm {
	or_request_id = new FormControl<number>(0);
	postop_diagnosis = new FormControl<string>("");
	postop_note = new FormControl<string>("");
	postop_care = new FormControl<string>("");
	complications = new FormControl<any>([]);
	surgeon_postop_complications = new FormControl<any>([]);
}
