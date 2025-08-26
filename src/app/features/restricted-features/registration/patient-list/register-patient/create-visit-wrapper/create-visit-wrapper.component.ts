import { EMPTY, Observable, forkJoin, of, throwError } from "rxjs";
import { catchError, finalize, switchMap, take } from "rxjs/operators";
import { CreateVisitFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/creat-visit-form/create-visit-form.component";
import { PatientDocumentFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-document-form/patient-document-form.component";
import { PatientMedicalBenefitFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-medical-benefit-form/patient-medical-benefit-form.component";
import { ViewPatientComponent } from "src/app/features/restricted-features/registration/patient-list/view-patient/view-patient.component";
import { ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientInfoPrintModalComponent } from "@shared/components/feature/patient-info-print-modal/patient-info-print-modal.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { AppointmentStatusEnum } from "@shared/enums/appointment-status.enum";
import { AppointmentTypeEnum } from "@shared/enums/appointment-type.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { HistoryLogEnum } from "@shared/enums/history-log.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getLocalUTCEndDateTime, getLocalUTCStartDateTime } from "@shared/functions/date.functions";
import { PatientDocumentFormModel, PatientMedBenefitFormModel } from "@shared/models/forms/patient.form";
import { CreateVisitFormModel } from "@shared/models/forms/visit.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { AppointmentPayload, VisitPayload } from "@shared/models/payload/appointment.payload";
import { GuideSlipViewModel } from "@shared/models/view/guid-slip.view";
import { PatientMedBenefitViewModel, PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { IStepperStep } from "@ui/stepper/stepper.interfaces";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { PatientInfoPayload } from "@shared/models/payload/patient.payload";
import { getCurrentInstitution } from "@shared/functions";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { PaymentTypePayload } from "@shared/models/payload/payment-type.payload";
import { remove, uniqBy } from "lodash";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";

@Component({
	selector: "app-create-visit-wrapper",
	templateUrl: "./create-visit-wrapper.component.html",
	styleUrls: ["./create-visit-wrapper.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class CreateVisitWrapperComponent extends BaseComponent implements OnInit {
	isVerifyPatientStep: boolean = true;
	isSubmitting: boolean = false;
	@ViewChild("createVisitForm") createVisitFormComponent: CreateVisitFormComponent;
	@ViewChild("visitComponent") viewPatientComponent: ViewPatientComponent;
	medicalBenefitFormComponent: PatientMedicalBenefitFormComponent;
	documentFormComponent: PatientDocumentFormComponent;
	activeLanguage: string;
	counter = 0;
	isVerifyPayment = false;
	historyLogEnum = HistoryLogEnum;
	organizationId: string;
	patientDetails: PatientViewModel;
  visitData: VisitViewModel;
  priorityPaymentPlanId: string | null;
  callUpdatePricing: boolean;
  public visitId: string;
	stepperSteps: IStepperStep[] = [
		{
			step: 1,
			stepLabel$: this.translocoService.selectTranslate("Verify Patient", {}, "registration"),
			url: "verify-patient",
			isActive: true,
			id: "verifyPatient"
		},
		{
			step: 2,
			stepLabel$: this.translocoService.selectTranslate("Create visit", {}, "registration"),
			url: "create-visit",
			id: "createVisit"
		}
	];
	patientAppointments: GuideSlipViewModel[] = [];
	savedVisits: CreateVisitFormModel[] = [];
	appointmentStatus: number[];
	patientId: string;
	appointmentId: string;
	isEditVisit: boolean;
	isAppointmentVisit: boolean;
  isEditPlan : boolean;
	appointmentData: any;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	isViewVisit: boolean;
	isDisabled: boolean = false;
  newData: boolean = false;

  public patientRegPrintOption: Array<AutoCompleteOption<any>>;
	public patientInfoIDOption: Array<AutoCompleteOption<any>>;
	public langEnumOption: Array<AutoCompleteOption<any>>;
	public isLoading: boolean = true;

	constructor(
		private masterDataService: MasterDataService,
		private matDialog: MatDialog,
		private translocoService: TranslocoService,
		private route: ActivatedRoute,
		private changeDetectorRef: ChangeDetectorRef,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private router: Router,
		private appointmentWrapperService: AppointmentWrapperService,
		private appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private activatedRoute: ActivatedRoute,
		private _patientWrapperService: PatientWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.activeLanguage = this.translocoService.getActiveLang();
		this.handleParam();
		this.getAppointStatus();
		if (this.isEditVisit) {
			this.updateStepper(true);
		}
    this.getPatientInfoEnum();
	}

	generateVisitLevelPlanPayload(addedVisitBenefits: PatientMedBenefitFormModel[]) {
		const deletedVisitPlanIds = [...this.medicalBenefitFormComponent.locallyDeletedBenefits].filter(item => item.paymentTypeFormGroup?.planId).map(row => row.paymentTypeFormGroup.planId) as string [];
		const deletedVisitPlans = [
			...remove(addedVisitBenefits, _x => deletedVisitPlanIds.includes(_x.paymentTypeFormGroup?.planId)).map(_x => _x.idUlid),
			...this.medicalBenefitFormComponent.locallyAddedVisitBenefits.filter(_v => !_v.isSelectedForVisit).map(_x => _x.idUlid)
		];
    const payload = addedVisitBenefits.map((item,index) => PaymentTypePayload.mapForPayload(item, index, true, true, true));

		return {
      deletedItems: deletedVisitPlans ?? [],
      paymentData : payload
    }
	}

	generatePatientUpdatePayload(viewData: PatientViewModel, medicalBenefitData: PatientMedBenefitFormModel[], deletedMedicalBenefitData: string[]): PatientInfoPayload {
		const patientPayload = PatientInfoPayload.mapFromViewModel(this.patientDetails, medicalBenefitData, deletedMedicalBenefitData);
		patientPayload.organizationIdUlid = this.organizationId;
		patientPayload.patientIdUlid = this.patientId;
		patientPayload.masPatientBillingCodeId = this.medicalBenefitFormComponent.billingCodeControl.value;
		if(!patientPayload.msoIdUlid) {
			patientPayload.msoIdUlid = getCurrentInstitution();
		}

		return patientPayload;
	}

  updateVisitLevelPlan(visitComponent: ViewPatientComponent){
		this.isVerifyPayment = true;
		this.medicalBenefitFormComponent = visitComponent.medicalBenefitFormComponent;

		const addedVisitBenefits = this.medicalBenefitFormComponent.locallyAddedVisitBenefits.filter(_v => _v.isSelectedForVisit);
    const paymentMethodPayload = this.generateVisitLevelPlanPayload(addedVisitBenefits);

    this.callUpdatePricing = this.priorityPaymentPlanId !== addedVisitBenefits[0]?.idUlid ? true : false;

		/* Payload mapping for patient level plan - starts */
		const addedPatientBenefits = [...this.medicalBenefitFormComponent.locallyAddedBenefits];
		const deletedPatientBenefits = [...this.medicalBenefitFormComponent.locallyDeletedBenefits].filter(item => item.idUlid).map(row => row.idUlid);

		const patientPayload = this.generatePatientUpdatePayload(this.patientDetails, addedPatientBenefits, deletedPatientBenefits);
		/* Payload mapping for patient level plan - ends */

		this._patientWrapperService
			.updatePatientVisitDetails(paymentMethodPayload, this.patientId, this.visitId)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(res =>
					this._patientWrapperService.addUpdatePatient(patientPayload).pipe(
						catchError(err => {
							this.utilityService.displayErrorSnackbarWithMessage("Failed to update patient details.");
							return throwError(() => err);
						})
					)
				),
				switchMap(res => {
					if (this.callUpdatePricing) {
						return this._patientWrapperService.updatePricingForPriorityPlan(this.patientId, this.visitId, { patientType: "OPD" });
					} else {
						return of(false);
					}
				}),
				catchError(err => throwError(() => err)),
				finalize(() => {
					this.isVerifyPayment = false;
				})
			)
			.subscribe({
				next: res => {
					this.router.navigate([`registration/patient-list/checked-in`]);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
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
		const patientPayload = this.generatePatientUpdatePayload(this.patientDetails, addedBenifits, deletedBenifits);

		this.medicalBenefitFormComponent
			.verifyPatientPayment()
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(res => {
					if (res?.length) return of(null);
					return this._patientWrapperService.addUpdatePatient(patientPayload).pipe(
						catchError(err => {
							this.utilityService.displayErrorSnackbarWithMessage("Failed to update patient details.");
							return throwError(() => err);
						})
					)
					}
				),
				catchError(err => throwError(() => err)),
				finalize(() => {
					this.isVerifyPayment = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					this.counter = 0;

					const updatedPatientPaymentMethods = response.patientPaymentMethods.map(item => PatientMedBenefitFormModel.mapFromViewModel(item));

					this.medicalBenefitFormComponent.locallyAddedBenefits.forEach(_plan => {
						if(_plan.paymentTypeValue !== PaymentTypeEnum.SELF_PAY && _plan.isSelectedForVisit && !_plan?.parentPpmIdUlid) {
							const ppmId = updatedPatientPaymentMethods.find(_updatedPlan => _plan.paymentTypeFormGroup?.planId === _updatedPlan.paymentTypeFormGroup?.planId && _updatedPlan.paymentTypeValue !== PaymentTypeEnum.SELF_PAY)?.idUlid ?? null;

							_plan.idUlid = ppmId as string;
						}
					});

					this.updateStepper(true);
					this.documentFormComponent = visitComponent.documentFormComponent;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

  editPayerPlan() {
    this.router.navigate([`../edit-payer-plan`], {
      relativeTo: this.route
    })
  }

	copyFromAppointment(data: any) {
		this.appointmentData = data;
	}

	goToCreateVisit(visitComponent: ViewPatientComponent) {
		this.verifyPaymentType(visitComponent);
	}

	getPatientDetails(data: { patient: PatientViewModel; organizationId: string }) {
		if (!data.patient) return;
		// this.patientDetails = data.patient;
		this.organizationId = data.organizationId;
	}

	handleParam() {
		this.patientId = this.activatedRoute.snapshot.params["patientId"];
		this.isEditVisit = this.activatedRoute.snapshot.data["isEditVisit"] || false;
    this.isEditPlan = this.activatedRoute.snapshot.data["isEditPlan"] || false;
		this.isAppointmentVisit = this.activatedRoute.snapshot.data["isAppointmentVisit"] || this.activatedRoute.snapshot.queryParams["isAppointmentVisit"] || false;
		if (this.isAppointmentVisit) {
			this.appointmentId = this.activatedRoute.snapshot.params["appointmentId"] || this.activatedRoute.snapshot.queryParams["appointmentId"];
		}
		this.isViewVisit = this.activatedRoute.snapshot.data["isViewVisit"] || false;
    this.newData = this.activatedRoute.snapshot.data['isNewDate'] || false;
    this.visitId = this.route.snapshot.params["visitId"];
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

  public getPatientInfoEnum() {
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_REGISTRATION_PRINT }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_INFO_ID_CARD }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
		])
			.pipe()
			.subscribe({
				next: response => {
					this.patientRegPrintOption = response[0] ? response[0].filter((_x, y) => y === 0 || y === 2) : [];
					this.patientInfoIDOption = response[1] ?? [];
					this.langEnumOption = response[2] ?? [];

				}
			});
	}

  private openPatientInfoPrintDialog() {

		this.matDialog
			.open(PatientInfoPrintModalComponent, {
				autoFocus: false,
				width: "920px",
				hasBackdrop: true,
        data: {
					patient_uuid: this.patientId,
          printMenus: this.patientRegPrintOption,
					patientInfoMenu: this.patientInfoIDOption,
          patientAppointments: this.patientAppointments,
					languageMenu: this.langEnumOption,
          is_guided:true
        }
			})
			.afterClosed()
			.subscribe(() => {
      });
	}

	createVisit() {
		if (!this.createVisitFormComponent.locallyAddedVisit.length) {
			this.createVisitFormComponent.visitForm.markAllAsTouched();
			// this.medicalBenefitFormComponent.patientMedicalBenefitFormGroup.markAllAsTouched();
			if (this.createVisitFormComponent.visitForm.invalid) {
				this.utilityService.scrollToError();
				return;
			}
			if (!this.isAppointmentVisit) {
				return;
			}
		}

		this.isSubmitting = true;
		const payload = this.generatePayload() as { items: VisitPayload[] };
		let obs$: Observable<any> = EMPTY;
		obs$ = this.appointmentWrapperService.createVisit(this.patientId, payload as { items: VisitPayload[] });

		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubmitting = false;
				}),
				switchMap(response => {
          if(this.isEditVisit){
            this.utilityService.showSnackBarCloseLabel(
              this.translocoService.translate("patient_visit_edit_successfully", {}, "registration")
            );
          }else {
            this.utilityService.showSnackBarCloseLabel(
              this.translocoService.translate("Patient visit created successfully", {}, "registration")
            );
          }
					if (response?.firstVisit) {
						setTimeout(() => {
							this.utilityService.showSnackBarCloseLabel(
								this.translocoService.translate(
									"This is a new patient. The Patient Card Fee has been added.",
									{},
									"registration"
								)
							);
						}, 1000);
					}

					this.pageConfig.q.filters = {
						appointmentStatuses: this.appointmentStatus,
						fromVisitDatetime: getLocalUTCStartDateTime(),
						toVisitDatetime: getLocalUTCEndDateTime()
					};
					// checking walk in visit present or not if yes open guide slip otherwise redirect to listing
					const walkedInVisit = this.createVisitFormComponent.locallyAddedVisit.find(
						visit => visit.visitTypeValue === AppointmentTypeEnum.WALK_IN
					);
					if (!walkedInVisit) {
            this.openPatientInfoPrintDialog();
						this.router.navigate(["../../patients"], { relativeTo: this.activatedRoute });
						return EMPTY;
					}
					return this.appointmentWrapperService.getPatientAppointment(this.patientId, this.pageConfig);
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					this.openPatientInfoPrintDialog();

					setTimeout(() => {
						this.router.navigate(["../../patients"], { relativeTo: this.activatedRoute });
					}, 500);
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	onCancelAllClick() {
		this.createVisitFormComponent.openCancelVisitDialog({} as CreateVisitFormModel, true);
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

	savePatientResponse(data: PatientViewModel) {
		if(data.patientStatus === PatientStatusEnum.DECEASED) {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate("You cannot create a visit for deceased patient", {}, "registration"),
				"error"
			);
			this.router.navigate(["/registration/patient-list"]).then();
		}
		this.patientDetails = data;
	}

  saveVisitResponse(data: VisitViewModel){
    this.priorityPaymentPlanId = data.paymentMethods[0]?.idUlid ?? null;
    this.visitData = data;
  }

	generatePayload() {
		let locallyAddedDeletedBenefits: PatientMedBenefitFormModel[];
		let billingCode: any;
		let documents: IDeletableEntity<PatientDocumentFormModel, string>;
		let visits: CreateVisitFormModel | CreateVisitFormModel[];
		let payload: { items: AppointmentPayload[] | VisitPayload[] } | VisitPayload;
		if (this.isEditVisit) {
			locallyAddedDeletedBenefits = this.patientDetails.patientPaymentMethods.map(item =>
				PatientMedBenefitFormModel.mapFromViewModel(item)
			);
			billingCode = this.patientDetails.billingCodeId;
			documents = {
				items: this.patientDetails.patientDocuments.map(item => PatientDocumentFormModel.mapFromViewModel(item)),
				deletedItems: [] as string[]
			};
		} else {
			locallyAddedDeletedBenefits = [
				...this.medicalBenefitFormComponent.locallyAddedBenefits,
				...this.medicalBenefitFormComponent.locallyDeletedBenefits
			];
			billingCode = this.patientDetails.billingCodeId;
			documents = {
				items: this.documentFormComponent.locallyAddedDocuments,
				deletedItems: this.documentFormComponent.locallyDeletedDocuments
			};
		}
		if (this.isEditVisit) {
			visits = this.createVisitFormComponent.locallyAddedVisit as CreateVisitFormModel[];
			payload = {
				items: visits.map(item => VisitPayload.mapForPayload(billingCode, item, locallyAddedDeletedBenefits, documents))
			};
		} else {
			visits = this.createVisitFormComponent.locallyAddedVisit as CreateVisitFormModel[];
      if(!visits.length) {
        visits = [this.createVisitFormComponent.visitForm.getRawValue() as CreateVisitFormModel];
      }
			payload = {
				items: visits.map(item =>
					AppointmentPayload.mapForPayload(billingCode, item, locallyAddedDeletedBenefits, documents)
				)
			};
		}
		return payload;
	}

	patientEditClick() {
		this.router.navigate(["../edit"], { relativeTo: this.route });
	}
}
