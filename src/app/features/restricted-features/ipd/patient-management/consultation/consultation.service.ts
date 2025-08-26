// consultation.service.ts
import { BehaviorSubject, Subject } from "rxjs";

import { Injectable } from "@angular/core";

import { consultStatusEnum } from "./consultation-list/consultation-list.component";

@Injectable({
	providedIn: "root"
})
export class ConsultationService {
	private consultationRefreshSource = new BehaviorSubject<boolean>(false);
	private consultUpdateSubject = new Subject<consultStatusEnum>();

	// Observable streams
	consultationRefreshed$ = this.consultationRefreshSource.asObservable();
	consultUpdate$ = this.consultUpdateSubject.asObservable();

	constructor() {}

	// Method to call to refresh consultations
	refreshConsultations(): void {
		this.consultationRefreshSource.next(true);
	}

	// Method to call to update consultations status
	emitConsultUpdate(status: consultStatusEnum) {
		this.consultUpdateSubject.next(status);
	}
}
