import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { LanguageEnum } from "@shared/enums/translation-language.enum";
import { removeLocalStorageItem, setLocalStorageItem } from "@shared/functions";
import { IDecodedInfo } from "@shared/models/interfaces/base/ICardReader";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";

import { ScanPatientDialogComponent } from "../../scan-patient-dialog/scan-patient-dialog.component";
import { KIOSK_ROUTES } from "../kiosk-main/kiosk-main.component";

@Component({
	selector: "app-check-patient",
	templateUrl: "./check-patient.component.html",
	styleUrls: ["./check-patient.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class CheckPatientComponent extends BaseComponent implements OnInit {
	languageEnum = LanguageEnum;
	currentSelectedLang = LanguageEnum.ENGLISH;
	data: any;
	@Output() updateRoute = new EventEmitter<unknown>();

	constructor(private matDialog: MatDialog, private nidCardReaderService: NIDCardReaderService) {
		super();
	}

	ngOnInit() {
		this.initCardReader();
		removeLocalStorageItem("NNID");
		removeLocalStorageItem("patientId");
		removeLocalStorageItem("patientIdUlid");
		removeLocalStorageItem("parentAppointmentId");
	}

	getDefaultCallbacks() {
		return {
			onOpen: function () {},
			onClose: function () {},
			onRead: this.onCardRead.bind(this),
			onError: function (error: any) {}
		};
	}

	openScanPatientDialog() {
		this.matDialog
			.open(ScanPatientDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					isHideSearchInput: true
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (qrId: string) => {
					if (qrId) {
						setLocalStorageItem("patientId", qrId);
						this.updateRoute.emit(KIOSK_ROUTES.INFORMATION);
					}
				}
			});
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
			this.data = data;

			setLocalStorageItem("NNID", JSON.stringify(this.data));
			this.updateRoute.emit(KIOSK_ROUTES.INFORMATION);
		}
	}
}
