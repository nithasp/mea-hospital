import { FormControl, Validators } from "@angular/forms";

interface IInventoryMasterMembersForm {
	id: FormControl<number | null> | number | null;
	memberId: FormControl<string | null> | string | null;
	memberName: FormControl<string | null> | string | null;
	memberRole: FormControl<string | null> | string | null;
	staffUuid: FormControl<string | null> | string | null;
	userType: FormControl<number | null> | number | null;
}

export class InventoryMasterMembersForm implements IInventoryMasterMembersForm {
	id = new FormControl<number | null>(null);
	memberId = new FormControl<string | null>(null);
	memberName = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});

	memberRole = new FormControl<string | null>(null);
	staffUuid = new FormControl<string | null>(null);
	userType = new FormControl<number | null>(null);
}

export class InventoryMasterMembersFormModel {
	id: number;
	memberName: string;
	memberRole: string;
	staffUuid: string;
	userType: number;

	static mapFromViewModel(viewData: any): InventoryMasterMembersFormModel {
		const formData = new InventoryMasterMembersFormModel();

		formData.id = viewData.id;
		formData.memberName = viewData.memberName;
		formData.memberRole = viewData.memberRole;
		formData.staffUuid = viewData.staffUuid;
		formData.userType = viewData.userType;

		return formData;
	}
}
