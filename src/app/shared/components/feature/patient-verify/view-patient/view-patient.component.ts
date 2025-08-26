import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { HeaderModule } from '@layout/header/header.module';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { PageModule } from '@layout/page/page.module';
import { SubHeaderComponent } from '@layout/sub-header/sub-header.component';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { AgeInfoComponent } from '@shared/components/wrapper/age-info/age-info.component';
import { EntityUpdatedAtInfoComponent } from '@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component';
import { NoteAlertComponent } from '@shared/components/wrapper/note-alert/note-alert.component';
import { PersonComponent } from '@shared/components/wrapper/person/person.component';
import { TAB_LOAD_DELAY, PDF_MIME_TYPE } from '@shared/constants/utility';
import { AgeDisplayFormatEnum } from '@shared/enums/age-display-format.enum';
import { HistoryLogEnum } from '@shared/enums/history-log.enum';
import { HttpStatusEnum, HttpErrorStatusEnum } from '@shared/enums/http-status.enum';
import { PatientStatusEnum } from '@shared/enums/patient-status.enum';
import { RelationEntityEnum } from '@shared/enums/relation-entity.enum';
import { SocketDomainEnum } from '@shared/enums/socket-type.enum';
import { PatientViewModel, PatientDocumentViewModel, PatientMedBenefitViewModel } from '@shared/models/view/patient.view';
import { CommonDatePipe } from '@shared/pipes/common-date.pipe';
import { CommonTimePipe } from '@shared/pipes/common-time.pipe';
import { ConcealPatientPipe } from '@shared/pipes/conceal-patient.pipe';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { PatientWrapperService } from '@shared/services/local-services/wrapper/patient-wrapper.service';
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { BreadcrumbComponent } from '@ui/breadcrumb/breadcrumb.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { StepperComponent } from '@ui/stepper/stepper.component';
import { ITab } from '@ui/tabs/tab/tab.interfaces';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import saveAs from 'file-saver';
import { finalize, Observable, map } from 'rxjs';
import { PatientMedicalBenefitFormComponent } from '../patient-medical-benefit-form/patient-medical-benefit-form.component';
import { PatientBannerModule } from '../../patient-banner/patient-banner.module';
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { PatientDocumentFormComponent } from "./patient-document-form/patient-document-form.component";
import { VisitViewModel } from '@shared/models/view/visit.view';
@Component({
    selector: 'app-view-patient',
    templateUrl: './view-patient.component.html',
    standalone: true,
    styleUrls: ['./view-patient.component.scss'],
    imports: [
        CommonModule,
        PageLayoutsModule,
        HeaderModule,
        PageModule,
        PatientBannerModule,
        BreadcrumbComponent,
        SubHeaderComponent,
        StepperComponent,
        EntityUpdatedAtInfoComponent,
        NoteAlertComponent,
        ButtonComponent,
        IconComponent,
        LoaderContentComponent,
        PersonComponent,
        CardComponent,
        BlockInfoComponent,
        TextInfoComponent,
        AgeInfoComponent,
        ConcealPatientPipe,
        IsEmptyPipe,
        CommonDatePipe,
        CommonTimePipe,
        RouterModule,
        TranslocoModule,
        TabComponent,
        PatientMedicalBenefitFormComponent,
        TextTitleComponent,
        AttachmentViewComponent,
        BlockInfoDetailComponent,
        PatientDocumentFormComponent
    ]
})
export class ViewPatientComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("medicalBenefitTab") medicalBenefitTab: TemplateRef<any>;
	@ViewChild("documentTab") documentTab: TemplateRef<any>;
	@ViewChild("medicalBenefitForm") medicalBenefitFormComponent: PatientMedicalBenefitFormComponent;
	@ViewChild("documentForm") documentFormComponent: PatientDocumentFormComponent;
	@Input() isCreateVisit = false;
	@Output() patientInfo = new EventEmitter<{ patient: PatientViewModel; organizationId: string }>();
	tabs: ITab[] = [];

	organizationId: string;
	historyLogEnum = HistoryLogEnum;

	patientId: string;
  visitId: string | null;
	patientDetails: PatientViewModel = {} as PatientViewModel;
	isPatientDetailsLoading = true;
	patientStatusEnum = PatientStatusEnum;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	relationEntityEnum = RelationEntityEnum;
	alertNoteCount: number = 0;
	isConcealPatient: boolean = false;
  paymentData : Array<PatientMedBenefitViewModel>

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

	private handleParams() {
		this.patientId = this.activatedRoute.snapshot.params["patientId"];
    this.visitId = this.activatedRoute.snapshot.queryParams['visitId'] ?? null;
	}

	private getPatientDetails() {
		if (!this.patientId) return;
		this.isPatientDetailsLoading = true;
		this.patientWrapperService
			.getPatient(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isPatientDetailsLoading = false;
					this.changeDetectorRef.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					this.patientDetails = response;
					this.isConcealPatient = this.patientDetails.isConcealPatient;
					this.patientInfo.emit({ patient: this.patientDetails, organizationId: this.organizationId });
				},
				error: (err: any) => {
					if (
						this.utilityService.getErrorCode(err) === HttpStatusEnum.SERVER_ERROR &&
						this.utilityService.getFirstError(err.error)?.domain === HttpErrorStatusEnum.MODEL_NOT_FOUND
					) {
						this.router.navigate(["/registration/patient-list/"]).then(() => {
							this.utilityService.showSnackBarCloseLabel(
								this.translocoService.translate("Patient not found.", {}, "registration")
							);
						});
						return;
					}
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}


  saveVisitResponse(data: VisitViewModel){
    this.paymentData = data.paymentMethods;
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
		}, TAB_LOAD_DELAY);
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
