import { FormControl } from "@angular/forms";

interface IGroupCheckSelectForm {
	selectedGroupIndex: FormControl<number | null> | number | null;
	isSelected: FormControl<boolean | null> | boolean | null;
	selectedCheckbox: FormControl<string | number | boolean | null> | string | number | boolean | null;
	selectedDropdown: FormControl<string | number | boolean | null> | string | number | boolean | null;
}

export class GroupCheckSelectForm implements IGroupCheckSelectForm {
	selectedGroupIndex = new FormControl<number | null>(null);
	isSelected = new FormControl<boolean | null>(false);
	selectedCheckbox = new FormControl<string | number | boolean | null>(null);
	selectedDropdown = new FormControl<string | number | boolean | null>(null);
}

export class GroupCheckSelectFormModel implements IGroupCheckSelectForm {
	selectedGroupIndex: number | null;
	isSelected: boolean | null;
	selectedCheckbox: string | number | boolean | null;
	selectedDropdown: string | number | boolean | null;
}
