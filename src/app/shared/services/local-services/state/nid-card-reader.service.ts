import { Injectable, OnDestroy } from "@angular/core";
import { getLocalStorageItem, setLocalStorageItem } from "@shared/functions";
import { IDecodedInfo } from "@shared/models/interfaces/base/ICardReader";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";

enum NIDCardReaderStatus {
	AgentConnecting = "AgentConnecting",
	NoAgentConnected = "NoAgentConnected",
	AgentConnected = "AgentConnected",
	CardRead = "CardRead",
	NoCardRead = "NoCardRead"
}

class NIDWebSocket {
	wSocket: WebSocket | null;
	debugFlag: boolean;
	callbacks: any;

	constructor(options: any = {}) {
		this.wSocket = null;
		this.debugFlag = options.debug || false;
		this.callbacks = options.callbacks || {};
	}

	log(message: any) {
		if (this.debugFlag) {
			console.log(message);
		}
	}

	initWebsocket() {
		this.wSocket = new WebSocket("ws://localhost:14820/TDKWAgent");
		this.wSocket.onopen = this.onOpen.bind(this);
		this.wSocket.onmessage = this.onMessage.bind(this);
		this.wSocket.onclose = this.onClose.bind(this);
		this.wSocket.onerror = this.onError.bind(this);
	}

	closeWebsocket() {
		(this.wSocket as WebSocket)?.close();
	}

	onOpen() {
		this.log("WebSocket: onopen() event called.");
	}

	onMessage(evt: any) {
		this.onGetMessage(evt.data);
	}

	onClose() {
		if (this.callbacks.onClose) {
			this.callbacks.onClose();
		}

		this.log("WebSocket: onclose() event called.");
	}

	onError(evt: any) {
		if (this.callbacks.onError) {
			this.callbacks.onError(evt);
		}
		this.log("WebSocket: onerror() event called.");
	}

	wSocketSend(json_Str: string, callback?: any) {
		this.log(">" + json_Str);
		(this.wSocket as WebSocket)?.send(json_Str);
		if (callback) {
			this.callbacks[JSON.parse(json_Str).Command] = callback;
		}
	}

	onGetMessage(jsonString: string) {
		const msgObj = JSON.parse(jsonString);

		if (this.callbacks[msgObj.Message]) {
			this.callbacks[msgObj.Message](msgObj);
		}
	}

	getAutoReadOptions() {
		const JS_OBJ = {
			Command: "GetAutoReadOptions"
		};
		this.wSocketSend(JSON.stringify(JS_OBJ));
	}

	setAutoReadOptions(options?: any) {
		const JS_OBJ = {
			Command: "SetAutoReadOptions",
			AutoRead: true,
			IDATextRead: true,
			IDNumberRead: true,
			IDPhotoRead: true,
			IDTextRead: true,
			...options
		};
		this.wSocketSend(JSON.stringify(JS_OBJ));
	}

	getReaderList() {
		const JS_OBJ = {
			Command: "GetReaderList"
		};
		this.wSocketSend(JSON.stringify(JS_OBJ));
	}

	selectReader(readername = "") {
		const JS_OBJ = {
			Command: "SelectReader",
			ReaderName: readername
		};
		this.wSocketSend(JSON.stringify(JS_OBJ));
	}

	readNIDCard(options: any) {
		this.getReaderList();
		const JS_OBJ = {
			Command: "ReadIDCard",
			IDNumberRead: true,
			IDTextRead: true,
			IDATextRead: true,
			IDPhotoRead: true,
			...options
		};
		this.wSocketSend(JSON.stringify(JS_OBJ));
	}
}

@Injectable()
export class NIDCardReaderService implements OnDestroy {
	currentReader = "";
	callbacks: NIDCardReaderCallback = {} as NIDCardReaderCallback;
	webSocket: NIDWebSocket;
	status: NIDCardReaderStatus = NIDCardReaderStatus.NoAgentConnected;

	constructor() {
		this.webSocket = new NIDWebSocket({
			debug: false,
			callbacks: {
				onClose: this.handleClose.bind(this),
				AgentStatusE: this.handleAgentStatus.bind(this),
				CardStatusChangeE: this.handleCardStatusChange.bind(this),
				GetReaderListR: this.handleGetReaderList.bind(this),
				ReadIDCardR: this.handleReadIDCard.bind(this),
				SelectReaderR: this.handleSelectReader.bind(this),
				AutoReadIDCardE: this.handleAutoReadIDCard.bind(this)
			}
		});
	}

	public getStatus() {
		return this.status;
	}

	setCurrentCardData(data: CardReaderDecodedDataViewModel) {
		setLocalStorageItem("CardData", JSON.stringify(data));
	}

	getCurrentCardData() {
		return JSON.parse(getLocalStorageItem("CardData") as string) as CardReaderDecodedDataViewModel;
	}

	clearCurrentCardData() {
		localStorage.removeItem("CardData");
	}

	init(options: { callbacks?: NIDCardReaderCallback }) {
		this.status = NIDCardReaderStatus.NoAgentConnected;
		this.callbacks = (options?.callbacks as NIDCardReaderCallback) || {};
		this.webSocket.initWebsocket();
	}

	reconnectAgent() {
		this.webSocket.initWebsocket();
	}

	close() {
		this.status = NIDCardReaderStatus.NoAgentConnected;
		this.webSocket.closeWebsocket();
	}

	handleClose() {
		if (this.callbacks?.onClose) {
			this.callbacks.onClose();
		}
	}

	handleAgentStatus(data: any) {
		if (data.Status === 1) {
			this.callbacks?.onOpen();
			this.status = NIDCardReaderStatus.AgentConnected;
		} else {
			this.callbacks?.onClose();
			this.callbacks?.onError("Agent connection error!"); // Trigger onError callback
		}
	}

	handleCardStatusChange(data: any) {
		this.setAutoConfig();
		if (data.Status === 1) {
			console.log("Card present!");
			this.status = NIDCardReaderStatus.CardRead;
		} else if (data.Status === -16) {
			console.log("Card absent!");
			this.status = NIDCardReaderStatus.NoCardRead;
			this.clearCurrentCardData();
		} else {
			this.callbacks?.onError("Card status unknown!"); // Trigger onError callback
			console.log("Card status unknown!");
		}
	}

	handleGetReaderList(data: any) {
		if (data.ReaderList && data.ReaderList[0]) {
			this.currentReader = data.ReaderList[0];
		} else {
			this.callbacks?.onError("Card Reader Not Found!");
			console.log("Card Reader Not Found!");
		}
	}

	handleSelectReader(data: any) {
		if (data.Status >= 0) {
			console.log("Card Reader Selected");
		} else {
			this.callbacks?.onError("No Card Reader Selected"); // Trigger onError callback
			console.log("No Card Reader Selected");
		}
	}

	handleReadIDCard(data: any) {
		console.log(data);
		if (data.Status === -16) {
			this.callbacks?.onError("Failed to Read NID Card"); // Trigger onError callback
			console.log("Failed to Read NID Card");
		} else {
			if (this.callbacks.onRead) this.callbacks.onRead(this.decodeNIDInfo(data));
		}
	}

	handleAutoReadIDCard(data: any) {
		console.log(data);
		if (data.Status !== 0) {
			this.callbacks?.onError("Failed to Read NID Card"); // Trigger onError callback
			console.log("Failed to Read NID Card");
		} else {
			if (this.callbacks.onRead) this.callbacks.onRead(this.decodeNIDInfo(data));
		}
	}

	setAutoConfig() {
		this.webSocket.setAutoReadOptions();
	}

	getReaderList() {
		this.webSocket.getReaderList();
	}

	readCard(options: any) {
		this.webSocket.readNIDCard(options);
	}

	selectReader(readerName: any) {
		this.webSocket.selectReader(readerName);
	}

	async onReadCard(options?: any) {
		try {
			this.getReaderList();
			await this.delay(1000); // delay for 1 second
			this.selectReader(this.currentReader);
			await this.delay(1000); // delay for 1 second
			this.readCard(options);
		} catch (e) {
			this.callbacks?.onError(e);
		}
	}

	delay(duration: any) {
		return new Promise(resolve => setTimeout(resolve, duration));
	}

	decodeNIDInfo(data: any): IDecodedInfo {
		const idAText = String(data.ID_AText)
			.split("#")
			.map(str => str.trim());
		const decodedInfo: IDecodedInfo = {
			Profile_Image: data.ID_Photo,
			NID_Number: idAText[0],
			Thai: {
				Title: idAText[1],
				FirstName: idAText[2],
				MiddleName: idAText[3],
				LastName: idAText[4]
			},
			English: {
				Title: idAText[5],
				FirstName: idAText[6],
				MiddleName: idAText[7],
				LastName: idAText[8]
			},
			Address: {
				Number: idAText[9],
				Moo: idAText[10],
				Trok: idAText[11],
				Soi: idAText[12],
				Thanon: idAText[13],
				Tambon_Khwaeng: idAText[14],
				Amphoe_Khet: idAText[15],
				Changwat: idAText[16]
			},
			Gender: idAText[17] === "1" ? "Male" : "Female",
			BirthDate: idAText[18],
			IssuePlace: idAText[19],
			IssueDate: idAText[20],
			ExpiryDate: idAText[21],
			IssueNumber: idAText[22]
		};

		return decodedInfo;
	}

	getDefaultCallbacks() {
		return {
			onOpen: function () {
				console.log("Connection opened!");
			},
			onClose: function () {
				console.log("Connection closed.");
			},
			onRead: function (data: IDecodedInfo) {
				console.log("Card data received:", data);
			},
			onError: function (error: any) {
				console.error("Error:", error);
			}
		};
	}

	ngOnDestroy() {
		this.close();
	}
}

export interface NIDCardReaderCallback {
	onOpen: Function;
	onClose: Function;
	onError: Function;
	onRead: Function;
}
