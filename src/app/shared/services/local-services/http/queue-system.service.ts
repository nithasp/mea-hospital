import { BehaviorSubject, map, Observable } from "rxjs";
import { MonitorViewModel } from "src/app/features/restricted-features/queue/models/views/monitor.view";

import { Injectable } from "@angular/core";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { QueueStationPayload } from "@shared/models/payload/queue-monitor-config.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class QueueSystemHttpService {
	private _MonitorConfig$ = new BehaviorSubject<MonitorViewModel | null>(null);

	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	// state
	get monitor(): MonitorViewModel | null {
		return this._MonitorConfig$.value;
	}

	setMonitor(monitor: MonitorViewModel) {
		this._MonitorConfig$.next(monitor);
	}

	// http service with correct type
	getMonitorSetting(): Observable<MonitorViewModel> {
		return this.baseGatewayHttpService.postV2<MonitorViewModel>(`v1/queue-ms/getMonitorSetting`, {});
	}

	updateMonitorSetting(body: any) {
		return this.baseGatewayHttpService.postV2(`v1/queue-ms/setMonitorConfig`, body);
	}

	getTypeWork() {
		return this.baseGatewayHttpService.postV2(`v1/queue-ms/getTypeWork`, {});
	}

	// Fetch fresh monitor data
	fetchMonitorData(): Observable<MonitorViewModel> {
		return this.getMonitorSetting().pipe(
			map(response => {
				this.setMonitor(response); // Update the internal state if needed
				return response;
			})
		);
	}

	setMonitorConfig(payload: QueueStationPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBase<string>>(`queue-ms/setMonitorConfig`, payload)
			.pipe(map(response => response.data));
	}

	addMonitorSetting(payload: QueueStationPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBase<string>>(`queue-ms/addMonitor`, payload)
			.pipe(map(response => response.data));
	}
}
