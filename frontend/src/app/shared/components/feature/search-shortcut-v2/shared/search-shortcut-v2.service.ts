import { Injectable } from "@angular/core";
import { IManageShortcutDialogV2Service } from "./IManageShortcutDialogV2Service";
import { SearchShortcutV2ViewModel } from "@shared/models/view/search-shortcut-v2.view";
import { Observable } from "rxjs";
import { FormGroup } from "@angular/forms";

@Injectable({
	providedIn: "root"
})
export class SearchShortcutV2Service implements IManageShortcutDialogV2Service {
	formCreate: FormGroup<any>;

	constructor() {}

	getList(): Observable<SearchShortcutV2ViewModel[]> {
		throw new Error("Method not implemented.");
	}
	add(formValue: any): Observable<SearchShortcutV2ViewModel> {
		throw new Error("Method not implemented.");
	}
	update(id: number, formValue: any): Observable<SearchShortcutV2ViewModel> {
		throw new Error("Method not implemented.");
	}
	delete(id: number): Observable<any> {
		throw new Error("Method not implemented.");
	}
}
