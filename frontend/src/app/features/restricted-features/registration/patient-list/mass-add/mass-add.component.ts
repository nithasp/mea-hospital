import { finalize, switchMap } from "rxjs/operators";
import { CreateVisitFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/creat-visit-form/create-visit-form.component";
import { PatientMedicalBenefitFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/patient-medical-benefit-form/patient-medical-benefit-form.component";

import { Location } from "@angular/common";
import { ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientDocumentFormModel, PatientMedBenefitFormModel } from "@shared/models/forms/patient.form";
import { CreateVisitFormModel } from "@shared/models/forms/visit.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { IMassBatchDetails, IPatientBatch } from "@shared/models/interfaces/http/IMassAdd";
import { AppointmentPayload, MassVisitAddPayload, VisitPayload } from "@shared/models/payload/appointment.payload";
import { PatientMedBenefitViewModel } from "@shared/models/view/patient.view";
import { Person } from "@shared/models/view/person.view";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { MassAddWrapperService } from "@shared/services/local-services/wrapper/mass-add-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";

import { PatientCheckedInDialogComponent } from "../patient-checke-in-dialog/patient-checked-in-dialog.component";
import { MassAddPaymentDataPayload, PatientBatchPaymentDataPayload } from "@shared/models/payload/mass-add.payload";
import { Observable, of } from "rxjs";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { SeverityEnum } from "@shared/enums/severityEnum";

@Component({
	selector: "app-mass-add",
	templateUrl: "./mass-add.component.html",
	styleUrls: ["./mass-add.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class MassAddComponent extends BaseComponent implements OnInit {
	@ViewChild("createVisitFormComponent") createVisitFormComponent: CreateVisitFormComponent;
	@ViewChild("medicalBenefitFormComponent") medicalBenefitFormComponent: PatientMedicalBenefitFormComponent;

	selectedPatient: IChipSet[] = [];
	batchId: string;
	organizationId: string;
	batchPatients: IPatientBatch[] = [];
	paymentDetails: PatientMedBenefitViewModel[] = [];
	isSubmitting = false;
	firstSeverity: string = SeverityEnum.EMERGENCY;

	constructor(
		private translocoService: TranslocoService,
		private changeDetectorRef: ChangeDetectorRef,
		private matDialog: MatDialog,
		private activatedRoute: ActivatedRoute,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private massAddWrapperService: MassAddWrapperService,
		private nameTranslationPipe: NameTranslationPipe,
		private router: Router,
		private location: Location
	) {
		super();
	}

	ngOnInit() {
		this.batchId = this.activatedRoute.snapshot.params["batchId"];
		this.getCompanyDetails();
		this.initComponent();
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data?.idUlid;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	initComponent() {
		this.getMassBatchDetails();
	}

	getMassBatchDetails() {
		if (!this.batchId) return;
		this.massAddWrapperService
			.getMassBatchDetails(this.batchId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.batchPatients = [...response.patientBatchDetails];
					const paymentDetails: PatientMedBenefitViewModel[] = [];
					this.batchPatients.forEach((patient, pIndex) => {
						if (Array.isArray(patient.patient?.patientPaymentMethods)) {
							patient.patient.patientPaymentMethods.forEach((method, index) => {
								const viewData = PatientMedBenefitViewModel.mapFromHttpModel(method, patient.patient?.idUlid);
								viewData.isHidden = !(pIndex === 0 && index === 0);
								paymentDetails.push(viewData);
							});
						}
					});
					this.paymentDetails = paymentDetails;
					this.firstSeverity = this.batchPatients[0].severity.label;
					this.getPatientIds(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getPatientIds(batchData: IMassBatchDetails) {
		const patients = batchData.patientBatchDetails.map(item => item.patient);
		if (patients.length)
			this.selectedPatient = patients.map(item => ({
				id: item.id as string,
				value: `${this.nameTranslationPipe.transform(
					Person.mapFromMinifiedPatientDetails(item),
					"firstLastWithInitials"
				)} (${item.id})` as string
			}));
	}

	onChipRemove(chipData: IChipSet) {
		this.selectedPatient = this.selectedPatient.filter(item => item.id !== chipData.id);
		if (!this.selectedPatient.length) this.back();
	}

	back() {
		this.location.back();
	}

	onSave() {
		this.createVisitFormComponent.visitForm.markAllAsTouched();
		if (!this.medicalBenefitFormComponent.locallyAddedBenefits.length)
			this.medicalBenefitFormComponent.patientMedicalBenefitFormGroup.markAllAsTouched();
		if (this.createVisitFormComponent.visitForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		this.isSubmitting = true;
		this.medicalBenefitFormComponent.mapSelfPayModeDataToLocalData();

		const patientIdUlIds = this.selectedPatient.map(item => this.batchPatients.find(data => data.patient.id === item.id)?.patientIdUlid as string);

		const mappedPayload: MassAddPaymentDataPayload = MassAddPaymentDataPayload.mapForPayload(patientIdUlIds, this.medicalBenefitFormComponent.locallyAddedBenefits);

		this.massAddWrapperService
			.addPatientBatchList(this.organizationId, mappedPayload)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(res => this.createVisits(res)),
				finalize(() => {
					this.isSubmitting = false;
				})
			)
			.subscribe({
				next: response => {
					this.openDialogOnSave();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	createVisits(patientPaymentBatchResponse: IMassBatchDetails) {
		return this.massAddWrapperService
			.creatMassPatientVisit(this.organizationId, this.batchId, this.generatePayload(patientPaymentBatchResponse))
	}

	openDialogOnSave() {
		const dialogRef = this.matDialog.open(PatientCheckedInDialogComponent, {
			data: {
				selectedPatient: this.selectedPatient
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.router.navigate([`../../../patients`], { relativeTo: this.activatedRoute });
				}
			});
	}

	generatePayload(patientPaymentBatchResponse: IMassBatchDetails): { items: MassVisitAddPayload[] } {
		const payload: { items: MassVisitAddPayload[] } = { items: [] };
		const visit = this.createVisitFormComponent.visitForm.value as CreateVisitFormModel;

		const patientBatchDetails = patientPaymentBatchResponse.patientBatchDetails;

		this.selectedPatient.forEach(item => {
			const patientIdUlid = this.batchPatients.find(data => data.patient.id === item.id)?.patientIdUlid;
			const medBenefits: PatientMedBenefitFormModel[] = [];
			this.medicalBenefitFormComponent.mapSelfPayModeDataToLocalData();

			const patientPaymentData = patientBatchDetails.find(_x => _x.patientIdUlid === patientIdUlid)?.patient.patientPaymentMethods;

			this.medicalBenefitFormComponent.locallyAddedBenefits.forEach(benefit => {
				if (!benefit.idUlid || (benefit.idUlid && benefit.patientIdUlid === patientIdUlid)) {
					const plan = patientPaymentData?.find(_plan => {
						switch (benefit.paymentTypeValue) {
							case PaymentTypeEnum.SELF_PAY:
								return _plan.paymentMethod?.label === PaymentTypeEnum.SELF_PAY;
								break;

							case PaymentTypeEnum.INSURANCE:
								return _plan?.insurance?.masPlan?.id === benefit.paymentTypeFormGroup.planId;
								break;

							case PaymentTypeEnum.GOVERNMENT_MANAGEMENT:
								return _plan?.government?.masPlan?.id === benefit.paymentTypeFormGroup.planId;
								break;

							case PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT:
								return _plan?.companyContract?.masPlan?.id === benefit.paymentTypeFormGroup.planId;
								break;

							default:
								return false;
								break;
						}
					});

					benefit.parentPpmIdUlid = plan?.idUlid ?? null;

					medBenefits.push(benefit);
				}
			});


			const data = VisitPayload.mapForPayload(
				this.medicalBenefitFormComponent.billingCodeControl.value as string,
				visit,
				medBenefits,
				{} as IDeletableEntity<PatientDocumentFormModel, string>,
				true
			);

			data.severity = this.batchPatients.find(_patient => _patient.patientIdUlid === patientIdUlid)?.severity.idInt as number;

			const mappedPayload = MassVisitAddPayload.mapForPayload(patientIdUlid as string, [data]);
			payload.items.push(mappedPayload);
		});
		return payload;
	}
}
