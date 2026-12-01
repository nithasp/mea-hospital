import { saveAs } from "file-saver";

import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PDF_MIME_TYPE } from "@shared/constants/utility";
import { SocketDomainEnum } from "@shared/enums/socket-type.enum";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

@Component({
	selector: "app-appointment-note-dialog",
	templateUrl: "./appointment-note-dialog.component.html",
	styleUrls: ["./appointment-note-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class AppointmentNoteDialogComponent extends BaseComponent implements OnInit {
	patientDocuments: IAttachment[] = [];
	selectedDocument: IAttachment | undefined;
	currentPDFUrl: SafeResourceUrl | null;

	constructor(
		private domSanitizer: DomSanitizer,
		private patientWrapperService: PatientWrapperService,
		@Inject(MAT_DIALOG_DATA) public data: { appointmentNote: string; isConsultationTransfer: boolean }
	) {
		super();
	}

	ngOnInit() {
		if (!this.data.isConsultationTransfer) {
			// this.getDocuments();
		}
	}

	// TODO: need to remove below api call or get patient visit documents
	getDocuments() {
		this.patientWrapperService
			.getPatient("01h8zv9zdapd42eqamgeh4w670")
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					response?.patientDocuments.forEach(item => {
						this.patientDocuments.push(...item.documents.filter(attachment => attachment.mimeType === PDF_MIME_TYPE));
					});
					this.selectedDocument = this.patientDocuments.at(0);
				}
			});
	}

	onDocumentSelected(document: IAttachment) {
		this.selectedDocument = document;
	}

	downloadDocument() {
		this.getDocumentApiCall().subscribe({
			next: response => {
				saveAs(response);
			}
		});
	}

	getDocumentApiCall() {
		return this.patientWrapperService
			.getDocuments(PDF_MIME_TYPE, SocketDomainEnum.PATIENT, this.selectedDocument?.fileName as string)
			.pipe(this.pickFirstOrUntil());
	}

	onPrintDocument() {
		this.getDocumentApiCall().subscribe({
			next: response => {
				const fileURL = URL.createObjectURL(response);
				this.currentPDFUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(fileURL);
				setTimeout(() => {
					const htmlElement: HTMLIFrameElement = window.document.getElementById("print-content") as HTMLIFrameElement;
					htmlElement?.contentWindow?.print();
					htmlElement.contentWindow!.addEventListener("afterprint", evt => {
						this.currentPDFUrl = null;
					});
				}, 1000);
			}
		});
	}
}
