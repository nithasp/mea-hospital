import { Observable } from "rxjs";
import { finalize, map } from "rxjs/operators";
import { saveAs } from "file-saver";
import { PatientDocumentFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-document-form/patient-document-form.component";
import { PatientMedicalBenefitFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-medical-benefit-form/patient-medical-benefit-form.component";

import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	TemplateRef,
	ViewChild,
	OnChanges,
	SimpleChanges
} from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PDF_MIME_TYPE, TAB_LOAD_DELAY, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { HistoryLogEnum } from "@shared/enums/history-log.enum";
import { HttpErrorStatusEnum, HttpStatusEnum } from "@shared/enums/http-status.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { RelationEntityEnum } from "@shared/enums/relation-entity.enum";
import { SocketDomainEnum } from "@shared/enums/socket-type.enum";
import { PatientDocumentViewModel, PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { NationalityEnum } from "@shared/enums/nationality.enum";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-view-patient",
	templateUrl: "./view-patient.component.html",
	styleUrls: ["./view-patient.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class ViewPatientComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@ViewChild("medicalBenefitTab") medicalBenefitTab: TemplateRef<any>;
	@ViewChild("documentTab") documentTab: TemplateRef<any>;
	@ViewChild("medicalBenefitForm") medicalBenefitFormComponent: PatientMedicalBenefitFormComponent;
	@ViewChild("documentForm") documentFormComponent: PatientDocumentFormComponent;
	@Input() isCreateVisit = false;
  @Input() isEditPlan = false;
  @Input() visitData: VisitViewModel;
  @Input() noDocumentTab: boolean;
	@Input() showBanner: boolean = true;
	@Input() patientData: PatientViewModel = {} as PatientViewModel;
	@Input() isLoading: boolean = true;
	@Output() patientInfo = new EventEmitter<{ patient: PatientViewModel; organizationId: string }>();
	tabs: ITab[] = [];

	organizationId: string;
	historyLogEnum = HistoryLogEnum;

	patientId: string;
	patientDetails: PatientViewModel = {} as PatientViewModel;
	isPatientDetailsLoading = true;
	patientStatusEnum = PatientStatusEnum;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	relationEntityEnum = RelationEntityEnum;
	alertNoteCount: number = 0;
	isConcealPatient: boolean = false;
  isNonThaiPatient: boolean = false;
  nationalityEnum = NationalityEnum;
	constructor(
		private translocoService: TranslocoService,
		private router: Router,
		private matDialog: MatDialog,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private patientWrapperService: PatientWrapperService,
		private companyWrapperService: CompanyWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.handleParams();
		this.getCompanyDetails();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if(changes["patientData"] && changes["patientData"]?.currentValue) {
			this.savePatientResponse(this.patientData);
		}

		if(changes["isLoading"]) {
			this.isPatientDetailsLoading = this.isLoading ?? false;
		}
	}

	private handleParams() {
		this.patientId = this.activatedRoute.snapshot.params["patientId"];
	}

	public savePatientResponse(data: PatientViewModel) {
		this.patientDetails = data;

		if(this.patientDetails?.nationalityValue && !this.patientDetails?.nationalityValue.includes(this.nationalityEnum.THAI.toUpperCase())){
			this.isNonThaiPatient = true;
		}else{
			this.isNonThaiPatient = false;
		}
		this.isConcealPatient = this.patientDetails.isConcealPatient;
		this.patientInfo.emit({ patient: this.patientDetails, organizationId: this.organizationId });
	}

	public handlePatientLoadError(err: any) {
		if (
			this.utilityService.getErrorCode(err) === HttpStatusEnum.SERVER_ERROR &&
			this.utilityService.getFirstError(err.error)?.domain === HttpErrorStatusEnum.MODEL_NOT_FOUND
		) {
			this.router.navigate(["/registration/patient-list/"]).then(() => {
				this.utilityService.showSnackBarCloseLabel(
					this.translocoService.translate("Patient not found.", {}, "registration")
				);
			});
		}
	}

	private getPatientDetails() {
		if (!this.patientId) return;

		if(!this.showBanner) {
			this.patientInfo.emit({ patient: {} as PatientViewModel, organizationId: this.organizationId });
			// this.isPatientDetailsLoading = false;
			return;
		}
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.organizationId = response?.idUlid;
					this.getPatientDetails();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.tabs = [
				{
					label$: this.translocoService.selectTranslate("Payer Type", {}, "registration"),
					contentTemplate: this.medicalBenefitTab
				},
				{
					label$: this.translocoService.selectTranslate("Document", {}, "registration"),
					contentTemplate: this.documentTab
				}
			];

      if(this.noDocumentTab) {
        this.tabs.splice(1,1);
      }
		}, 500);
	}

	patientEditClick() {
		this.router.navigate(["../edit"], { relativeTo: this.activatedRoute });
	}

	downloadDocument(item: PatientDocumentViewModel) {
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

	openPrintDialog(item: PatientDocumentViewModel) {
		if (!item?.documents?.length) {
			return;
		}
		const document = item.documents[0];
		if (document?.mimeType !== PDF_MIME_TYPE) {
			if (item.idUlid) {
				const content: any = window.document?.getElementById(item.idUlid)?.outerHTML;
				const newWin = window.open("");
				if (newWin) {
					newWin.document.write("<title>Document</title>");
					newWin.document.write(content);
					const newWinImg = newWin.document.querySelector(`[title="${document.fileName}"]`) as HTMLElement;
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
