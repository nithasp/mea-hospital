import { Subject } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class PoSharedService {
	private eventSource = new Subject<any>();
	event$ = this.eventSource.asObservable();

	emitEvent(data: any) {
		this.eventSource.next(data);
	}
}
