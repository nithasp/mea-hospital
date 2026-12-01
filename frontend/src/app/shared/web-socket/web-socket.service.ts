import { Injectable } from "@angular/core";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { WebsocketConnectionStatusEnum } from "@shared/enums/websocket.enum";
import { Socket, SocketIoConfig } from "ngx-socket-io";
import { EMPTY, Observable, Subject } from "rxjs";

@Injectable({
	providedIn: "root"
})
export class WebSocketService {
	private connectionSubject: Subject<string>;
	private errorSubject: Subject<string>;

	public connected$: Observable<string> = EMPTY;
	public errors$: Observable<string> = EMPTY;
	public socket: Socket;

	public connect(): void {
		const config: SocketIoConfig = this.getConfig();

		if (!config.url) return;

		this.socket = new Socket(config);
		this.socket.emptyConfig = config;
		this.socket.connect();

		this.connected$ = this.monitorConnection();
		this.errors$ = this.setupSocketErrorListeners();
	}

	public on(eventName: string, callBack: (res?: any) => void) {
		this.socket?.on(eventName, callBack);
	}

	public emit(eventName: string, payload: any) {
		this.socket?.emit(eventName, payload);
	}

	public fromEvent(eventName: string) {
		return this.socket?.fromEvent(eventName);
	}

	public disconnect() {
		this.socket?.disconnect();
	}

	private monitorConnection(): Observable<string> {
		this.connectionSubject = new Subject<string>();

		this.socket.on("connect", () => {
			this.connectionSubject.next(WebsocketConnectionStatusEnum.CONNECTED_SUCCESSFULLY);
		});

		this.socket.on("connection", () => {
      this.connectionSubject.next(WebsocketConnectionStatusEnum.ON_CONNECTION);
		});

		this.socket.on("disconnect", () => {
      this.connectionSubject.next(WebsocketConnectionStatusEnum.DISCONNECTED_SUCCESSFULLY);
		});

		this.socket.on("disconnecting", () => {
      this.connectionSubject.next(WebsocketConnectionStatusEnum.ON_DISCONNECTION);
		});

		return this.connectionSubject.asObservable();
	}

	private setupSocketErrorListeners(): Observable<string> {
		this.errorSubject = new Subject<string>();

		this.socket.on("error", (error: Error) => {
			this.errorSubject.next("error " + error);
		});

		this.socket.on("connect_error", (connectionError: Error) => {
			this.errorSubject.next("connect_error " + (connectionError?.message || connectionError));
		});

		this.socket.on("connect_timeout", (connectionError: Error) => {
			this.errorSubject.next("connect_timeout " + (connectionError?.message || connectionError));
		});

		this.socket.on("reconnect_error", () => {
			this.errorSubject.next("reconnect_error");
		});

		this.socket.on("reconnect_failed", () => {
			this.errorSubject.next("reconnect_failed");
		});

		return this.errorSubject.asObservable();
	}

	private getConfig() {
		if (!APP_SETTINGS.websocket_url) return {} as SocketIoConfig;

		const url = new URL(APP_SETTINGS.websocket_url);
		const webSocketConfig: SocketIoConfig = {
			url: url.origin,
			options: {
				transports: ["websocket"],
				reconnection: true,
				autoConnect: false
			}
		};
		return webSocketConfig;
	}
}
