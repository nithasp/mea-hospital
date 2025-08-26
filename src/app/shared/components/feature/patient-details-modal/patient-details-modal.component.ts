import { forkJoin } from "rxjs";
import { finalize } from "rxjs/operators";
import {
	GuideSlipComponent
} from "src/app/features/restricted-features/registration/patient-list/print-modal/guide-slip/guide-slip.component";
import {
	OpdStickerComponent
} from "src/app/features/restricted-features/registration/patient-list/print-modal/opd-sticker/opd-sticker.component";

import { NgForOf, NgIf } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { OpdAppointmentViewModel } from "@shared/models/view/appointment.view";
import { GuideSlipViewModel } from "@shared/models/view/guid-slip.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { PatientInfoPrintModalComponent } from "../patient-info-print-modal/patient-info-print-modal.component";

@Component({
	standalone: true,
	selector: "app-patient-details-modal",
	templateUrl: "./patient-details-modal.component.html",
	styleUrls: ["./patient-details-modal.component.scss"],
	imports: [
		ModalComponent,
		AvatarComponent,
		TextInfoComponent,
		PersonComponent,
		AgeInfoComponent,
		AttachmentViewComponent,
		ButtonComponent,
		IconComponent,
		LoaderContentComponent,
		CommonDatePipe,
		IsEmptyPipe,
		NgIf,
		NgForOf,
		TranslocoModule,
		GuideSlipComponent,
		OpdStickerComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }, PatientWrapperService, PatientHttpService]
})
export class PatientDetailsModalComponent extends BaseComponent implements OnInit {
	isPatientDetailsLoading = false;
	patientDetails: PatientViewModel;
	translationLanguageEnum = TranslationLanguageEnum;
	patientVisitDetails: GuideSlipViewModel[] = [];

	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	showFooter = false;
	public patientRegPrintOption: Array<AutoCompleteOption<any>>;
	public patientInfoIDOption: Array<AutoCompleteOption<any>>;
	public langEnumOption: Array<AutoCompleteOption<any>>;

	constructor(
		private translocoService: TranslocoService,
		private patientWrapperService: PatientWrapperService,
		private sharedWrapperService: SharedWrapperService,
		public dialogRef: MatDialogRef<PatientDetailsModalComponent>,
		private matDialog: MatDialog,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			patientId: string;
			currentLanguage: string;
			showFooter: boolean;
			visitData: OpdAppointmentViewModel[];
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.showFooter = this.data?.showFooter;
		this.translocoService.setActiveLang(this.data.currentLanguage);
		if (this.data?.visitData && this.data?.visitData.length > 0) {
			this.patientVisitDetails = this.data?.visitData.map(item => GuideSlipViewModel.mapForView(item, true));
		}
		this.getPatientDetails();
		this.getPatientInfoEnum();
	}

	public getPatientInfoEnum() {
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_REGISTRATION_PRINT }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_INFO_ID_CARD }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
		])
			.pipe()
			.subscribe({
				next: response => {
					this.patientRegPrintOption = response[0] ?? [];
					this.patientInfoIDOption = response[1] ?? [];
					this.langEnumOption = response[2] ?? [];
				}
			});
	}

	getPatientDetails() {
		if (!this.data?.patientId) {
			return;
		}

		this.isPatientDetailsLoading = true;
		this.patientWrapperService
			.getPatient(this.data.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isPatientDetailsLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					this.patientDetails = response;
				}
			});
	}

	cancel() {
		this.dialogRef.close();
	}

	printGuidedSlip() {
		const content: any = window.document?.getElementById("guidedSlip")?.outerHTML;
		const newWin = window.open("");
		if (newWin) {
			newWin.document.write("<title>Document</title>");
			newWin.document.write(content);
			setTimeout(function () {
				newWin.onafterprint = newWin.close;
				newWin.print();
			}, 500);
		}
	}

	printOPDSticker() {
		const content: any = window.document?.getElementById("opdSticker")?.outerHTML;
		const newWin = window.open("");
		if (newWin) {
			newWin.document.write("<title>Document</title>");
			newWin.document.write(content);
			setTimeout(function () {
				newWin.onafterprint = newWin.close;
				newWin.print();
			}, 500);
		}
	}

	public openPatientInfoPrintDialog() {
		this.matDialog
			.open(PatientInfoPrintModalComponent, {
				autoFocus: false,
				width: "920px",
				hasBackdrop: true,
				data: {
					patient_uuid: this.data.patientId,
					printMenus: this.patientRegPrintOption,
					patientInfoMenu: this.patientInfoIDOption,
					languageMenu: this.langEnumOption
				}
			})
			.afterClosed()
			.subscribe(result => {});
	}
}
