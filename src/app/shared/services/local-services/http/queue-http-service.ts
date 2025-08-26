import { Injectable } from "@angular/core";
import { getCurrentLoginCounter, getCurrentNursingStation, getCurrentUserId } from "@shared/functions";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IOPDVisitQueue } from "@shared/models/interfaces/http/IOPDVisitQueue";
import { IPatientQueueMonitor } from "@shared/models/interfaces/http/IPatientQueueMonitor";
import { OPDVisitAddQueuePayload } from "@shared/models/payload/opd-visit-queue-payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { map, Observable } from "rxjs";

@Injectable()
export class QueueHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService, private authService: AuthenticationService) {}

	addAdditionalPayload(payload: any) {
		return {
			...payload,
			token_data: {
				user_his: this.authService?.currentUser?.idUlid,
				tyw_id: getCurrentNursingStation(),
				counter: getCurrentLoginCounter() ?? 1
			}
		};
	}

	addQueue(payload: OPDVisitAddQueuePayload): Observable<IOPDVisitQueue> {
		return this.baseGatewayHttpService
			.post<IBase<IOPDVisitQueue>>(`queue-ms/addQueue`, this.addAdditionalPayload(payload))
			.pipe(map(response => response.data));
	}

	holdQueue(holdData: { qin_id?: number; qin_num?: string }): Observable<IOPDVisitQueue> {
		const payload = holdData?.qin_num ? { qin_num: holdData.qin_num } : { qin_id: holdData.qin_id };
		return this.baseGatewayHttpService
			.post<IBase<IOPDVisitQueue>>(`queue-ms/holdQueue`, this.addAdditionalPayload(payload))
			.pipe(map(response => response.data));
	}

	callQueue(vn: string): Observable<IOPDVisitQueue> {
		return this.baseGatewayHttpService
			.post<IBase<IOPDVisitQueue>>(`queue-ms/callQueue`, this.addAdditionalPayload({ vn }))
			.pipe(map(response => response.data));
	}

	transferQueue(queueId: number, counter?: number): Observable<IOPDVisitQueue> {
		const payload = this.addAdditionalPayload({
			qin_id: queueId,
			qty_type: getCurrentNursingStation()
		});

		if (counter) {
			payload.token_data.counter = counter;
		}

		return this.baseGatewayHttpService
			.post<IBase<IOPDVisitQueue>>(`queue-ms/transferQueue`, payload)
			.pipe(map(response => response.data));
	}

	getQueueDetails(visitNo: string[]): Observable<IOPDVisitQueue[]> {
		return this.baseGatewayHttpService
			.post<IBase<IOPDVisitQueue[]>>(`queue-ms/getQueueInformation`, this.addAdditionalPayload({ vn: visitNo }))
			.pipe(map(response => response.data));
	}

	closeQueue(vn: string): Observable<boolean> {
		return this.baseGatewayHttpService
			.post<IBase<boolean>>(`queue-ms/closeQueue`, this.addAdditionalPayload({ qin_num: vn }))
			.pipe(map(response => response.data));
	}

	getMonitorDetailsById(payload: { id: string }): Observable<IPatientQueueMonitor> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IPatientQueueMonitor>>(`queue-ms/getMonitorCall`, payload)
			.pipe(map(response => response.data));
	}

	getNextQueueDetails(): Observable<IOPDVisitQueue> {
		return this.baseGatewayHttpService
			.post<IBase<IOPDVisitQueue>>(`queue-ms/nextQueue`, this.addAdditionalPayload({}))
			.pipe(map(response => response.data));
	}

	generateAudioByUrl(payload: { message: string; language: string }): Observable<Blob> {
		return this.baseGatewayHttpService.postBlob(`queue-ms/generateAudio`, payload);
	}
}
