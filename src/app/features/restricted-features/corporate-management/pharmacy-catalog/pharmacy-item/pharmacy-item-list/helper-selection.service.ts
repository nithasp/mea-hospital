import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class HelperSelectionService {
	private selectedCategoryIdSource = new BehaviorSubject<number | null>(null);
	selectedCategoryId$ = this.selectedCategoryIdSource.asObservable();

	constructor() {}

	setSelectedCategoryId(id: number | null): void {
		console.log("Selected id", id);
		this.selectedCategoryIdSource.next(id);
	}
}
