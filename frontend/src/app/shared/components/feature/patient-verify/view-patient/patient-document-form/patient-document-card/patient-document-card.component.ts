import { Observable } from "rxjs";
import { finalize, map } from "rxjs/operators";
import { saveAs } from "file-saver";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PDF_MIME_TYPE } from "@shared/constants/utility";
import { SocketDomainEnum } from "@shared/enums/socket-type.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { PatientDocumentFormModel } from "@shared/models/forms/patient.form";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { PatientDocumentViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

import { AttachmentViewComponent } from "../../../../../../../ui/attachment-view/attachment-view.component";
import { BlockInfoDetailComponent } from "../../../../../../../ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "../../../../../../../ui/button/button.component";
import { IconComponent } from "../../../../../../../ui/icon/icon.component";
import { TextInfoComponent } from "../../../../../../../ui/text/text-info/text-info.component";
import { TextTitleComponent } from "../../../../../../../ui/text/text-title/text-title.component";
import { CommonDatePipe } from "../../../../../../pipes/common-date.pipe";
import { IsEmptyPipe } from "../../../../../../pipes/is-empty.pipe";
import { EntityUpdatedAtInfoComponent } from "../../../../../wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { PersonComponent } from "../../../../../wrapper/person/person.component";
import { ProgressStatusWrapperComponent } from "../../../../../wrapper/progress-status-wrapper/progress-status-wrapper.component";

@Component({
	selector: "app-patient-document-card",
	templateUrl: "./patient-document-card.component.html",
	styleUrls: ["./patient-document-card.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }],
	imports: [
		CommonModule,
		BlockInfoDetailComponent,
		TextTitleComponent,
		TextInfoComponent,
		AttachmentViewComponent,
		ProgressStatusWrapperComponent,
		ButtonComponent,
		IconComponent,
		EntityUpdatedAtInfoComponent,
		PersonComponent,
		CommonDatePipe,
		IsEmptyPipe,
		TranslocoModule
	]
})
export class PatientDocumentCardComponent extends BaseComponent {
	@Input() currentDate = getCurrentDateTime();
	@Input() currentUser: AppUserViewModel;

	@Input() viewData: PatientDocumentViewModel[] = [];
	@Input() formData: PatientDocumentFormModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: any | PatientDocumentFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	constructor(
		private matDialog: MatDialog,
		private patientWrapperService: PatientWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}

	onEditClicked(i: number, item: any | PatientDocumentFormModel) {
		this.editClicked.emit({ index: i, data: item });
	}

	downloadDocument(item: PatientDocumentFormModel) {
		if (!item.documents.length) {
			return;
		}
		let apiCall: Observable<void>;
		item.documents.forEach(doc => {
			item.isSaving = true;
			apiCall = this.patientWrapperService.getDocuments(doc.mimeType, SocketDomainEnum.PATIENT, doc.fileName).pipe(
				map(res => {
					saveAs(res, doc.fileName);
				})
			);
			apiCall
				.pipe(
					this.pickUntil(),
					finalize(() => (item.isSaving = false))
				)
				.subscribe({
					next: () => {}
				});
		});
	}

	openPrintDialog(item: PatientDocumentFormModel) {
		if (!item?.documents?.length) {
			return;
		}
		const document = item.documents[0];
		if (document?.mimeType !== PDF_MIME_TYPE) {
			if (document.idUlid) {
				const content: any = window.document?.getElementById(document?.idUlid)?.outerHTML;
				const newWin = window.open("");
				if (newWin) {
					newWin.document.write("<title>Document</title>");
					newWin.document.write(content);
					const newWinImg: any = newWin.document.querySelector(`[title="${document.fileName}"]`);
					newWinImg.style.width = "100%";
					newWinImg.style.height = "100%";
					newWinImg.style.objectFit = "contain";
					setTimeout(function () {
						newWin.onafterprint = newWin.close;
						newWin.print();
					}, 500);
				}
			}
			return;
		} else {
			item.isSaving = true;
			this.patientWrapperService
				.getDocuments(document.mimeType, SocketDomainEnum.PATIENT, document.fileName)
				.pipe(
					this.pickUntil(),
					finalize(() => (item.isSaving = false))
				)
				.subscribe({
					next: res => {
						const fileURL = URL.createObjectURL(res);
						window.open(fileURL, "_blank");
					}
				});
		}
	}
}
