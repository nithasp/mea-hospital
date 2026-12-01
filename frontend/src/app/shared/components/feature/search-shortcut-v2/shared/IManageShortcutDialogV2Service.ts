import { AbstractControl, FormGroup } from "@angular/forms";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { Observable } from "rxjs";

export interface IManageShortcutDialogV2Service<
	Result = any,
	FormCreateType extends { [K in keyof FormCreateType]: AbstractControl<any, any> } = any
> {
	formCreate: FormGroup<FormCreateType>;

	getList(): Observable<Array<SearchShortcutV2ViewModel>>;
	add(formValue: FormGroup<FormCreateType>["value"]): Observable<Result>;
	update(id: number, formValue: FormGroup<FormCreateType>["value"]): Observable<Result>;
	delete(id: number): Observable<Result>;
}
