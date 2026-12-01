import { FormControl } from "@angular/forms";

interface IGroupSelectSearchForm {
	selectedItemId: FormControl<string | number | boolean | null> | string | number | boolean | null;
	selectedItemIds: FormControl<(string | number | boolean)[] | null> | (string | number | boolean)[] | null;
	searchText: FormControl<string | number | null> | string | number | null;
}

export class GroupSelectSearchForm implements IGroupSelectSearchForm {
	selectedItemId = new FormControl<string | number | boolean | null>(null);
	selectedItemIds = new FormControl<(string | number | boolean)[] | null>(null);
	searchText = new FormControl<string | number | null>(null);
}

export class GroupSelectSearchFormModel implements IGroupSelectSearchForm {
	selectedItemId: string | number | boolean | null;
	selectedItemIds: (string | number | boolean)[] | null;
	searchText: string | number | null;
}
