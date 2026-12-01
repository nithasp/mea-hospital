import { Injectable } from "@angular/core";
import { WebSocketService } from "../web-socket.service";
import { Observable, Subject, takeUntil } from "rxjs";
import { WebsocketRequestEnum, WebsocketResponseEnum } from "@shared/enums/websocket.enum";
import { getCurrentLoginCounter, getCurrentNursingStation } from "@shared/functions";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";

@Injectable({
	providedIn: "root"
})
export class OpdPatientListConnectorService {
	private unSub$ = new Subject<void>();
	private socketRequestEnum = WebsocketRequestEnum;
	private socketResponseEnum = WebsocketResponseEnum;

  public connected$: Observable<string>;
	public errors$: Observable<string>;

	constructor(
    private socketService: WebSocketService, 
    private authService: AuthenticationService
  ) {}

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

	public sendAddQueue(payload: any) {
		this.socketService.emit(this.socketRequestEnum.OPD_PATIENT_LIST_ADD_QUEUE, JSON.stringify(this.appendPayload(payload)));
	}

	public sendCallQueue(payload: any) {
		this.socketService.emit(this.socketRequestEnum.OPD_PATIENT_LIST_CALL_QUEUE, JSON.stringify(this.appendPayload(payload)));
	}

	public sendHoldQueue(payload: any) {
		this.socketService.emit(this.socketRequestEnum.OPD_PATIENT_LIST_HOLD_QUEUE, JSON.stringify(this.appendPayload(payload)));
	}

	public sendTransferQueue(payload: any) {
		this.socketService.emit(this.socketRequestEnum.OPD_PATIENT_LIST_TRANSFER_QUEUE, JSON.stringify(this.appendPayload(payload)));
	}

  public sendNextQueue(payload: any){
    this.socketService.emit(this.socketRequestEnum.OPD_PATIENT_LIST_NEXT_QUEUE, JSON.stringify(this.appendPayload(payload)));
  }

	public sendCompleteQueue(payload: any) {
		this.socketService.emit(this.socketRequestEnum.OPD_PATIENT_LIST_CLOSE_QUEUE, JSON.stringify(this.appendPayload(payload)));
	}

	public listenAddQueue(callBack: (res?: any) => void) {
		this.socketService.on(this.socketResponseEnum.OPD_PATIENT_LIST_QUEUE_ADDED, callBack);
	}

	public listenCallQueue(callBack: (res?: any) => void) {
		this.socketService.on(this.socketResponseEnum.OPD_PATIENT_LIST_QUEUE_CALLED, callBack);
	}

	public listenHoldQueue(callBack: (res?: any) => void) {
		this.socketService.on(this.socketResponseEnum.OPD_PATIENT_LIST_QUEUE_HOLD, callBack);
	}

  public listenTransferQueue(callBack: (res?: any) => void) {
		this.socketService.on(this.socketResponseEnum.OPD_PATIENT_LIST_QUEUE_TRANSFER, callBack);
	}

	public listenCompleteQueue(callBack: (res?: any) => void) {
		this.socketService.on(this.socketResponseEnum.OPD_PATIENT_LIST_QUEUE_CLOSED, callBack);
	}

  public listenAddQueueIndividual(callBack: (res?:any) => void) {
    this.socketService.on(this.socketResponseEnum.OPD_PATIENT_LIST_QUEUE_ADDED_INDIVIDUAL, callBack);
  }

	public closeConnection(): void {
		this.socketService.disconnect();
    this.unSub$.next();
		this.unSub$.complete();
	}

  private appendPayload(payload: any) {
		return {
			...payload,
			token_data: {
				user_his: this.authService?.currentUser?.idUlid,
				tyw_id: getCurrentNursingStation(),
				counter: payload.token_data?.counter ?? getCurrentLoginCounter() ?? 1
			}
		};
	}
}
