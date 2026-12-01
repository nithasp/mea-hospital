import { FormControl, Validators } from "@angular/forms";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { SearchShortcutViewModel } from "@shared/models/view/search-shortcut.view";

interface IShortcutForm {
	idInt: FormControl<number | null> | number | null;
	title: FormControl<string | null> | string | null;
	priority: FormControl<number | null> | number | null;
	actualText: FormControl<string | null> | string | null;
	shortcutFunctionalityValue: FormControl<string | null> | string | null;
	shortcutFunctionalityId: FormControl<number | null> | number | null;
}

export class ShortcutForm implements IShortcutForm {
	idInt = new FormControl<number | null>(null);
	title = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	priority = new FormControl<number | null>(null);
	actualText = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	shortcutFunctionalityValue = new FormControl<string | null>(null);
	shortcutFunctionalityId = new FormControl<number | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class ShortcutModel implements IShortcutForm, IConcurrencyRequest {
	idInt: number | null;
	title: string | null;
	priority: number | null;
	actualText: string | null;
	shortcutFunctionalityValue: string | null;
	shortcutFunctionalityId: number | null;
	recordVersion?: number;

	static mapFromViewModel(viewData: SearchShortcutViewModel): ShortcutModel {
		const formData = new ShortcutModel();
		formData.idInt = viewData.idInt;
		formData.title = viewData.title;
		formData.priority = viewData.priority;
		formData.actualText = viewData.actualText;
		formData.shortcutFunctionalityId = viewData.shortcutFunctionalityId;
		formData.shortcutFunctionalityValue = viewData.shortcutFunctionalityValue;
		formData.recordVersion = viewData.recordVersion;

		return formData;
	}
}
