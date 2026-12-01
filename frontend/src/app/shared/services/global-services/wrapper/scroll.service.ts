import { Observable } from "rxjs";

import { EventEmitter, Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class ScrollService {
	private scrollLoadEvent = new EventEmitter<string>();

	emitScrollIdentifier(identifier: string) {
		this.scrollLoadEvent.emit(identifier);
	}

	scrollEvent(): Observable<any> {
		return this.scrollLoadEvent.asObservable();
	}
}
