import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class OpdSharedService {
	private patientListResponseSubject = new BehaviorSubject<any>(null);
	private reloadQueueDataSubject = new BehaviorSubject<boolean>(false);

	patientListResponse$ = this.patientListResponseSubject.asObservable();
	reloadQueueData$ = this.reloadQueueDataSubject.asObservable();

	private queueInfoCountsSource = new BehaviorSubject<{ label: string; count: number }[]>([]);
	queueInfoCounts$ = this.queueInfoCountsSource.asObservable();

	// Method to update the patientListResponse
	setPatientListResponse(response: any): void {
		this.patientListResponseSubject.next(response);
	}

	triggerQueueDataReload() {
		this.reloadQueueDataSubject.next(true);
	}

	setQueueInfoCounts(queueInfoCounts: { label: string; count: number }[]) {
		this.queueInfoCountsSource.next(queueInfoCounts);
	}
}
