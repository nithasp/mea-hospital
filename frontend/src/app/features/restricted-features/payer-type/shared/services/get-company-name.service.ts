import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class GetCompanyNameService {
	private NameSource = new BehaviorSubject<string>("");
	currentNameSource = this.NameSource.asObservable();
	constructor() {}

	changeCompanyName(name: string) {
		this.NameSource.next(name);
	}

	resetService() {
		this.NameSource = new BehaviorSubject<string>("");
	}
}
