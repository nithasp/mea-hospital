import { Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { IDecodedInfo } from "@shared/models/interfaces/base/ICardReader";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";

@Component({
	selector: "app-card-reader-dialog",
	templateUrl: "./card-reader-dialog.component.html",
	styleUrls: ["./card-reader-dialog.component.scss"]
})
export class CardReaderDialogComponent extends BaseComponent implements OnInit {
	inputWithRequired = new FormControl("");

	constructor(
		private marDialogRef: MatDialogRef<CardReaderDialogComponent>,
		private nidCardReaderService: NIDCardReaderService
	) {
		super();
	}

	ngOnInit() {
		this.initCardReader();
	}

	getDefaultCallbacks() {
		return {
			onOpen: function () {
				console.log("Connection opened!");
			},
			onClose: function () {
				console.log("Connection closed.");
			},
			onRead: this.onCardRead.bind(this),
			onError: function (error: any) {
				console.error("Error:", error);
			}
		};
	}

	initCardReader() {
		this.nidCardReaderService.init({ callbacks: this.getDefaultCallbacks() });
		this.startCardReading();
	}

	startCardReading() {
		if (this.nidCardReaderService.webSocket.wSocket) {
			this.nidCardReaderService.onReadCard();
		}
	}

	onCardRead(data: IDecodedInfo) {
		if (data) {
			const viewData = CardReaderDecodedDataViewModel.mapFromDecodedInfo(data);
			this.nidCardReaderService.setCurrentCardData(viewData);
			this.marDialogRef.close(data);
		}
	}

	onCardError() {}

	onDialogWrapperClose(data: boolean) {
		this.nidCardReaderService.close();
	}

	onSearchClick() {
		this.marDialogRef.close(this.inputWithRequired.value);
	}
}
