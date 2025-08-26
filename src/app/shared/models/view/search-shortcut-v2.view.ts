import { AbstractControl, FormGroup } from "@angular/forms";

export class SearchShortcutV2ViewModel <T extends { [K in keyof T]: AbstractControl<any, any>; } = any>{
	id: number;
	title: string;
	formdGroup: FormGroup<T>;

	static mapFormViewModel<D = any>(viewData: D, mapperFunction: (viewData: D) => any, idKey: string, titleKey: string) {
		const viewModel = new SearchShortcutV2ViewModel();

		viewModel.id = (viewData as any)[idKey];
		viewModel.title = (viewData as any)[titleKey];
		viewModel.formdGroup = new FormGroup(mapperFunction(viewData));

		return viewModel;
	}
}
