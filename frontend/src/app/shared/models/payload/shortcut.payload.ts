import { ShortcutModel } from "@shared/models/forms/shortcut.form";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { SearchShortcutViewModel } from "@shared/models/view/search-shortcut.view";

export class ShortcutPayload extends ConcurrencyPayload {
	shortcutIdInt: number | null;
	title: string | null;
	actualText: string | null;
	shortcutFunctionality: number | null;
	priority: number | null;

	static mapShortcutFormModel(formData: ShortcutModel) {
		const payload = new ShortcutPayload();
		payload.shortcutIdInt = formData.idInt;
		payload.title = formData.title;
		payload.actualText = formData.actualText;
		payload.priority = formData.priority;
		payload.shortcutFunctionality = formData.shortcutFunctionalityId;

		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}

export class ShortcutPriorityPayload {
	idInt: number;
	priority: number;

	static mapFromViewModel(viewData: SearchShortcutViewModel): ShortcutPriorityPayload {
		const payload = new ShortcutPriorityPayload();

		payload.idInt = viewData.idInt;
		payload.priority = viewData.priority;

		return payload;
	}
}
