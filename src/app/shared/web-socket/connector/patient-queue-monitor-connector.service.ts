import { Injectable } from "@angular/core";
import { WebSocketService } from "../web-socket.service";
import { Observable, Subject, takeUntil } from "rxjs";
import { WebsocketRequestEnum, WebsocketResponseEnum } from "@shared/enums/websocket.enum";
import { IPatientQueueMonitor } from "@shared/models/interfaces/http/IPatientQueueMonitor";

@Injectable({
	providedIn: "root"
})
export class PatientQueueMonitorConnectorService {
	private unSub$ = new Subject<void>();
	private socketRequestEnum = WebsocketRequestEnum;
	private socketResponseEnum = WebsocketResponseEnum;
  
	public connected$: Observable<string>;
	public errors$: Observable<string>;

	constructor(private socketService: WebSocketService) {}

	public initSocketConnection(): void {
		this.socketService.connect();

    this.connected$ = this.socketService.connected$;
    this.errors$ = this.socketService.errors$

		this.socketService.connected$.pipe(takeUntil(this.unSub$)).subscribe(res => {
			console.log("Websocket Connection Status: " + res);
		});

		this.socketService.errors$.pipe(takeUntil(this.unSub$)).subscribe(res => {
			console.error("Websocket Error:  " + res);
		});
	}

	public sendAddMonitor(payload: { monitorId: string }) {
		this.socketService.emit(this.socketRequestEnum.PATIENT_QUEUE_MONITOR_ADD_MONITOR, JSON.stringify(payload));
	}

	public listenAddMonitor(callBack: (res?: any) => void) {
		this.socketService.on(this.socketResponseEnum.PATIENT_QUEUE_MONITOR_MONITOR_ADDED, callBack);
	}

	public listenMonitorDataUpdate(callBack: (res?: { status: string; data: IPatientQueueMonitor }) => void) {
		this.socketService.on(this.socketResponseEnum.PATIENT_QUEUE_MONITOR_MONITOR_DATA_UPDATE, callBack);
	}

	public closeConnection(): void {
		this.socketService.disconnect();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
