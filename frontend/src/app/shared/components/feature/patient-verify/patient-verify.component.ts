import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { TranslocoService, TranslocoModule } from '@jsverse/transloco';
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { AppointmentStatusEnum } from "@shared/enums/appointment-status.enum";
import { HistoryLogEnum } from "@shared/enums/history-log.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { CreateVisitFormModel } from "@shared/models/forms/visit.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { GuideSlipViewModel } from "@shared/models/view/guid-slip.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { IStepperStep } from "@ui/stepper/stepper.interfaces";
import { finalize, take } from "rxjs";
import { PatientDocumentFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-document-form/patient-document-form.component";
import { PatientMedicalBenefitFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-medical-benefit-form/patient-medical-benefit-form.component";
import { ViewPatientComponent } from "./view-patient/view-patient.component";
import { CommonModule } from "@angular/common";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { PageModule } from "@layout/page/page.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { NoteAlertComponent } from "@shared/components/wrapper/note-alert/note-alert.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { PatientBannerModule } from "../patient-banner/patient-banner.module";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { PayerTypeHttpService } from "@shared/services/local-services/http/payer-type-http.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { CorpPatientBillingCodeHttpService } from "@shared/services/local-services/http/corp-patient-billing-code-http.service";
import { InsuranceManagementWrapperServices } from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { InsuranceManagementHttpServices } from "@shared/services/local-services/http/insurance-management-http.services";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import { GovernmentManagementHttpServices } from "@shared/services/local-services/http/government-management-http.services";
import { PatientInfoPayload } from "@shared/models/payload/patient.payload";
import { getCurrentInstitution } from "@shared/functions";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

@Component({
	selector: "app-patient-verify",
  standalone: true,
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
    ViewPatientComponent,
    TranslocoModule
   ],
   providers: [
    PayerTypeWrapperService,
    PayerTypeHttpService,
    CorpPatientBillingCodeWrapperService,
    CorpPatientBillingCodeHttpService,
    InsuranceManagementWrapperServices,
    InsuranceManagementHttpServices,
    GovernmentManagementWrapperServices,
    GovernmentManagementHttpServices
  ],
	templateUrl: "./patient-verify.component.html",
	styleUrls: ["./patient-verify.component.scss"]
})
export class PatientVerifyComponent extends BaseComponent implements OnInit {

  @Input() stepper:IStepperStep[];
	@Input() isVerifyPayment = false;

  @Output() verify:EventEmitter<void> = new EventEmitter<void>();
  @Output() cancel:EventEmitter<void> = new EventEmitter<void>();

  isVerifyPatientStep: boolean = true;
	isSubmitting: boolean = false;
	medicalBenefitFormComponent: PatientMedicalBenefitFormComponent | any;
	documentFormComponent: PatientDocumentFormComponent | any;
	activeLanguage: string;
	counter = 0;
	historyLogEnum = HistoryLogEnum;
	organizationId: string;
	patientDetails: PatientViewModel;
	stepperSteps: IStepperStep[] = [

	];
	patientAppointments: GuideSlipViewModel[] = [];
	savedVisits: CreateVisitFormModel[] = [];
	appointmentStatus: number[];
	patientId: string;
	appointmentId: string;
	isEditVisit: boolean;
	isAppointmentVisit: boolean;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	constructor(
		private masterDataService: MasterDataService,
		private translocoService: TranslocoService,
		private route: ActivatedRoute,
		private changeDetectorRef: ChangeDetectorRef,
		private utilityService: UtilityService,
		private router: Router,
		private appointmentWrapperService: AppointmentWrapperService,
		private activatedRoute: ActivatedRoute,
		private _patientWrapperService: PatientWrapperService
	) {
		super();
	}

	ngOnInit() {
    this.stepperSteps = [...this.stepperSteps,...this.stepper];
		this.activeLanguage = this.translocoService.getActiveLang();
		this.handleParam();
		this.getAppointStatus();
		if (this.isEditVisit) {
			this.updateStepper(true);
		}
	}

	verifyPaymentType(visitComponent: ViewPatientComponent) {
		if (!visitComponent?.medicalBenefitFormComponent?.locallyAddedBenefits?.length) {
			return;
		}
		this.medicalBenefitFormComponent = visitComponent.medicalBenefitFormComponent;
		this.isVerifyPayment = true;
		// this.getPatientsAppointmentList();

		const addedBenifits = [...this.medicalBenefitFormComponent.locallyAddedBenefits];
		const deletedBenifits = [...this.medicalBenefitFormComponent.locallyDeletedBenefits].filter(item => item.idUlid).map(row => row.idUlid);

		const patientPayload = PatientInfoPayload.mapFromViewModel(this.patientDetails, addedBenifits, deletedBenifits);
		patientPayload.organizationIdUlid = this.organizationId;
		patientPayload.patientIdUlid = this.patientId;
		patientPayload.masPatientBillingCodeId = this.medicalBenefitFormComponent.billingCodeControl.value;
		if(!patientPayload.msoIdUlid) {
			patientPayload.msoIdUlid = getCurrentInstitution();
		}

		this.medicalBenefitFormComponent
			.verifyPatientPayment()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isVerifyPayment = false;
				})
			)
			.subscribe({
				next: (response:any) => {
					if (response?.length) return;
					this.counter = 0;
					this.updatePatientDetails(patientPayload);
          this.verify.emit();
					// this.updateStepper(true);

					this.documentFormComponent = visitComponent.documentFormComponent;
				},
				error: (err:any) => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	private updatePatientDetails(payload: PatientInfoPayload) {
		this._patientWrapperService
			.addUpdatePatient(payload)
			.pipe(take(1))
			.subscribe({
				next: res => console.log(res),
				error: err => console.log(err),
			})
	}

	goToCreateVisit(visitComponent: ViewPatientComponent) {
		this.verifyPaymentType(visitComponent);
	}

	getPatientDetails(data: { patient: PatientViewModel; organizationId: string }) {
		if (!data.patient) return;
		this.patientDetails = data.patient;
		this.organizationId = data.organizationId;
	}

	handleParam() {
		this.patientId = this.activatedRoute.snapshot.params["patientId"];
		this.isEditVisit = this.activatedRoute.snapshot.data["isEditVisit"] || false;
		this.isAppointmentVisit = this.activatedRoute.snapshot.data["isAppointmentVisit"] || false;
		if (this.isAppointmentVisit) {
			this.appointmentId = this.activatedRoute.snapshot.params["appointmentId"];
		}
	}

	updateStepper(flag: boolean) {
		const verifyPatientStep: IStepperStep = this.stepperSteps.find(item => item.id == "verifyPatient") as IStepperStep;
		const createVisitStep: IStepperStep = this.stepperSteps.find(item => item.id == "createVisit") as IStepperStep;
		verifyPatientStep.isActive = !flag;
		verifyPatientStep.isCompleted = flag;
		createVisitStep.isActive = flag;
		this.isVerifyPatientStep = !flag;
		this.changeDetectorRef.detectChanges();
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

	getAppointStatus() {
		return this.masterDataService
			.getMasterTypes(MasterDataEnum.APPOINTMENT_STATUS, [AppointmentStatusEnum.CHECKED_IN])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.appointmentStatus = response?.items.map(item => item.idInt);
				}
			});
	}

	patientEditClick() {
		this.router.navigate(["../edit"], { relativeTo: this.route });
	}

  cancelClicked(){
    this.cancel.emit()
  }
}
