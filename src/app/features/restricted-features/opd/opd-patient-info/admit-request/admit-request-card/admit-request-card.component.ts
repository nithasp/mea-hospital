import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { IconComponent } from "@ui/icon/icon.component";

import { IAdmitRequestCardInput } from "../shared/models/interfaces";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { MatDialog } from "@angular/material/dialog";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { BaseComponent } from "@shared/components/base/base.component";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TranslocoModule, TranslocoService, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { AdmissionOrderViewComponent } from "../admission-order-view/admission-order-view.component";
import { OpdPatientInfoModule } from "../../opd-patient-info.module";
import { ReDiagnosisComponent } from "../../examination-note/examination-diagnosis/re-diagnosis/re-diagnosis.component";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-admit-request-card",
	templateUrl: "./admit-request-card.component.html",
	styleUrls: ["./admit-request-card.component.scss"],
	standalone: true,
	//changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		AccordionModule,
		IsEmptyPipe,
		ChipSetComponent,
		IconComponent,
		ButtonComponent,
		UpdateAtInfoV2Component,
		InputTextareaComponent,
		FormatDateTimePipe,
		TranslocoModule,
		OpdPatientInfoModule
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class AdmitRequestCardComponent extends BaseComponent implements OnInit {
	@Input({ required: true }) data: IAdmitRequestCardInput;
	@Output() onEditClick: EventEmitter<void> = new EventEmitter();
	@Output() onDeleteClick: EventEmitter<void> = new EventEmitter();
	@ViewChild("viewDrawerComponent") viewDrawerComponent: AdmissionOrderViewComponent;

	protected noteControl: FormControl<string | null>;
	public isViewOnly = false;
	public languageOptions: Array<AutoCompleteOption<IEnumData>> = [];
	public currentLanguage: string;
	public dateTime = DATETIME_DISPLAY_FORMAT;

	constructor(
		private activeRoute: ActivatedRoute,
		private matDialog: MatDialog,
		private _opdWrapperService: OpdWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private translocoService: TranslocoService,
		private opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.getEnumData();
		this.noteControl = new FormControl<string | null>(this.data.note);
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];

		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isBillPaid) this.isViewOnly = true;
		});

		if (this.translocoService.getActiveLang() === "en") {
			this.currentLanguage = "EN";
		}
		if (this.translocoService.getActiveLang() === "th") {
			this.currentLanguage = "TH";
		}

		this.translocoService.langChanges$.subscribe({
			next: lang => {
				if (lang == "en") {
					this.currentLanguage = "EN";
				}
				if (lang == "th") {
					this.currentLanguage = "TH";
				}
			}
		});
	}

	private getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.languageOptions = res;
				}
			});
	}

	protected editAdmitRequest(): void {
		if (this.data.requestStatus !== "Pending") {
			return;
		}

		this.onEditClick.emit();
	}

	protected deleteAdmitRequest(): void {
		if (this.data.requestStatus !== "Pending") {
			return;
		}

		this.onDeleteClick.emit();
	}

	public openPrintModal() {
		const LanguageId = this.languageOptions.find(item => item.value === this.currentLanguage)?.id;
		const dialogRef = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printAdmitRequest,
				filters: {
					id: this.data.id,
					language: LanguageId
				}
			}
		});
	}

	public printAdmitRequest = (filters: { id: number; language: number; th_lang?: boolean }) => {
		delete filters.th_lang;
		return this._opdWrapperService.printAdmitRequest(filters);
	};

	public onViewActionClick() {
		// this.viewDrawerComponent.showDelete = false;
		this.viewDrawerComponent.toggleDrawer();
	}
}
