import { Injectable } from "@angular/core";
import { OPDVisitAddQueuePayload } from "@shared/models/payload/opd-visit-queue-payload";
import { QueueHttpService } from "../http/queue-http-service";
import { map, Observable } from "rxjs";
import { OPDVisitQueueViewModel } from "@shared/models/view/opd-visit-queue.view";
import { PatientQueueMonitorViewModel } from "@shared/models/view/patient-queue-monitor.view";

@Injectable()
export class QueueWrapperService {
	constructor(private queueHttpService: QueueHttpService) {}

	addQueue(payload: OPDVisitAddQueuePayload): Observable<OPDVisitQueueViewModel> {
		return this.queueHttpService
			.addQueue(payload)
			.pipe(map(response => OPDVisitQueueViewModel.mapForViewModel(response)));
	}

	holdQueue(holdData: { qin_id?: number; qin_num?: string }): Observable<OPDVisitQueueViewModel> {
		return this.queueHttpService
			.holdQueue(holdData)
			.pipe(map(response => OPDVisitQueueViewModel.mapForViewModel(response)));
	}

	callQueue(vn: string): Observable<OPDVisitQueueViewModel> {
		return this.queueHttpService.callQueue(vn).pipe(map(response => OPDVisitQueueViewModel.mapForViewModel(response)));
	}

	transferQueue(queueId: number, counter?: number): Observable<OPDVisitQueueViewModel> {
		return this.queueHttpService
			.transferQueue(queueId, counter)
			.pipe(map(response => OPDVisitQueueViewModel.mapForViewModel(response)));
	}

	getQueueDetails(visitNo: string[]): Observable<OPDVisitQueueViewModel[]> {
		return this.queueHttpService.getQueueDetails(visitNo).pipe(
			map(response => {
				if (response) {
					let formattedContent = response.map(item => OPDVisitQueueViewModel.mapForViewModel(item));
					return formattedContent;
				} else return response as any;
			})
		);
	}

	closeQueue(vn: string): Observable<boolean> {
		return this.queueHttpService.closeQueue(vn);
	}

	getMonitorDetailsById(payload: { id: string }): Observable<PatientQueueMonitorViewModel> {
		return this.queueHttpService
			.getMonitorDetailsById(payload)
			.pipe(map(response => PatientQueueMonitorViewModel.mapFromHttpModel(response)));
	}

	getNextQueueDetails(): Observable<OPDVisitQueueViewModel> {
		return this.queueHttpService
			.getNextQueueDetails()
			.pipe(map(response => OPDVisitQueueViewModel.mapForViewModel(response)));
	}

	generateAudioByUrl(payload: { message: string; language: string }): Observable<Blob> {
		return this.queueHttpService.generateAudioByUrl(payload);
	}
}
