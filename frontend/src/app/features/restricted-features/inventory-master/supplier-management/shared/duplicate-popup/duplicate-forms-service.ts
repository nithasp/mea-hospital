import { BehaviorSubject, Observable } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class DuplicateFormsTransferService {
	private data = new BehaviorSubject<any>(null);

	setData(value: any) {
		this.data.next(value);
	}

	getData(): Observable<any> {
		return this.data.asObservable();
	}

	clearData() {
		this.data.next(null);
	}
}
