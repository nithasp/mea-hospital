import { forkJoin, merge } from "rxjs";
import { compact, flatten } from "lodash";

import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import {
	PrescriptionConditionForm,
	PrescriptionConditionFormModel
} from "@shared/models/forms/corp-pharmacy-item.form";
import { PatientOrderForm, PatientOrderFormModel } from "@shared/models/forms/patient-order.form";
import { PatientOrderLabForm, PatientOrderLabFormModel } from "@shared/models/forms/patient-order-lab.form";
import {
	PatientOrderMedicationForm,
	PatientOrderMedicationFormModel
} from "@shared/models/forms/patient-order-medication.form";
import {
	MedicationPrescriptionForm,
	MedicationPrescriptionFormModel
} from "@shared/models/forms/patient-order-medication-prescription.form";
import {
	PatientOrderNutritionFormGroup,
	PatientOrderNutritionFormGroupModel
} from "@shared/models/forms/patient-order-nutrition.form";
import {
	PatientOrderProcedureForm,
	PatientOrderProcedureFormModel
} from "@shared/models/forms/patient-order-procedure.form";
import {
	PatientOrderRadiologyForm,
	PatientOrderRadiologyFormModel
} from "@shared/models/forms/patient-order-radiology.form";
import { PatientOrderSupplyForm, PatientOrderSupplyFormModel } from "@shared/models/forms/patient-order-supply.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { PatientAppointmentViewModel } from "@shared/models/view/patient-appointment.view";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-appointment-detail",
	templateUrl: "./appointment-detail.component.html",
	styleUrls: ["./appointment-detail.component.scss"]
})
export class AppointmentDetailComponent extends BaseComponent implements OnInit {
	@ViewChild("appointmentItemDrawer") appointmentItemDrawer: DrawerComponent;
	public viewModalData: PatientAppointmentViewModel;
	public placedPatientOrderForm: FormGroup<PatientOrderForm>;
	public orderData: PatientOrderViewModel[];
	public severityList: IChipSet[];
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>>;
	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	public placedOrdersList: PatientOrderViewModel;
	public currentPatientVisit: VisitViewModel;
	public isPatientOrderLoading: boolean = false;
	private currentRoute: string;

	constructor(
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService,
		private staffWrapperService: StaffWrapperService,
		private fb: FormBuilder,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
    private activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.placedPatientOrderForm = this.fb.group(new PatientOrderForm());
		this.currentRoute = this.router.routerState.snapshot.url;
		if (this.currentRoute.includes("doctor-opd") || this.currentRoute.includes("nurse-opd") || this.currentRoute.includes("operation")) {
			this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
				}
			});
		} else if (this.currentRoute.includes("ipd-nurse") || this.currentRoute.includes("ipd-doctor")) {
			this.ipdRequestStateService._currentIPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
				}
			});
		}

		if (this.currentRoute.includes("patient-review")) {
			merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.currentPatientVisit = res;
						this.loadData();
					}
				});
		}

    if (this.activatedRoute.snapshot.data["source_module"] === "lab-appointment") {
			merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.currentPatientVisit = res;
						this.loadData();
					}
				});
		}
	}

	public loadData() {
		this.isPatientOrderLoading = true;
		forkJoin({
			severityList: this.getSeverityList(),
			masterTypes: this.getMasterTypes(),
			staffTypes: this.getStaffTypes()
		}).subscribe({
			next: (result: any) => {
				this.severityList = result.severityList ?? [];
				this.masterTypes = result.masterTypes;
				this.staffTypes = result.staffTypes;
				this.initForm();
				this.isPatientOrderLoading = false;
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	private getMasterTypes() {
		return this.masterDataService.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE).pipe(this.pickFirstOrUntil());
	}

	private getStaffTypes() {
		return this.staffWrapperService.getStaffType(true, StaffTypeEnum.NURSE).pipe(this.pickFirstOrUntil());
	}

	private getSeverityList() {
		return this.sharedWrapperService
			.getSeverityChipSet({
				severity_module: "Radiology"
			})
			.pipe(this.pickFirstOrUntil());
	}

	public toggleDrawer() {
		this.appointmentItemDrawer.toggle();
	}

	initForm() {
		this.placedOrdersList = this.viewModalData?.pre_order_request;
		const result = {
			...this.placedOrdersList,
			organization_uuid: this.currentPatientVisit.organizationIdUlid,
			radiology: this.flattenArray(this.placedOrdersList?.radiology),
			lab: this.flattenArray(this.placedOrdersList?.lab),
			procedure: this.flattenArray(this.placedOrdersList?.procedure),
			supply: this.flattenArray(this.placedOrdersList?.supply),
			medication: this.flattenArray(this.placedOrdersList?.medication),
			nutrition: this.flattenArray(this.placedOrdersList?.nutrition)
		};

		const mappedData = PatientOrderFormModel.mapFromViewModel(result);
		this.placedPatientOrderForm.patchValue(mappedData);

		try {
			this.placedPatientOrderForm = this.fb.group(new PatientOrderForm());

			const mappedData = PatientOrderFormModel.mapFromViewModel(result);

			this.placedPatientOrderForm.patchValue(mappedData);

			//NOTE - Form Array are not automatically initialized during patch, so it needs to be manually set.

			this.placedPatientOrderForm.controls.radiology.controls.items.clear();

			result.radiology.forEach(row => {
				delete row.order_id;
				const newFG = this.fb.group(new PatientOrderRadiologyForm());

				newFG.patchValue(PatientOrderRadiologyFormModel.mapFromViewModel(row));

				this.placedPatientOrderForm.controls.radiology.controls.items.push(newFG);
			});

			this.placedPatientOrderForm.controls.lab.controls.items.clear();

			result.lab.forEach(row => {
				const newFG = this.fb.group(new PatientOrderLabForm());

				newFG.patchValue(PatientOrderLabFormModel.mapFromViewModel(row));

				this.placedPatientOrderForm.controls.lab.controls.items.push(newFG);
			});

			this.placedPatientOrderForm.controls.procedure.controls.items.clear();

			result.procedure.forEach(row => {
				if (!row.service_id?.is_dental) {
					const newFG = this.fb.group(new PatientOrderProcedureForm());

					newFG.patchValue(PatientOrderProcedureFormModel.mapFromViewModel(row));

					this.placedPatientOrderForm.controls.procedure.controls.items.push(newFG);
				}
			});

			this.placedPatientOrderForm.controls.supply.controls.items.clear();

			result.supply.forEach(row => {
				const newFG = this.fb.group(new PatientOrderSupplyForm());

				newFG.patchValue(PatientOrderSupplyFormModel.mapFromViewModel(row));

				this.placedPatientOrderForm.controls.supply.controls.items.push(newFG);
			});

			result.medication.forEach(row => {
				const newFG = this.fb.group(new PatientOrderMedicationForm());

				newFG.patchValue(PatientOrderMedicationFormModel.mapFromViewModel(row));

				row.prescription_item.forEach((prescription_item: any) => {
					const newPrescriptionFG = this.fb.group(new MedicationPrescriptionForm());

					newPrescriptionFG.patchValue(MedicationPrescriptionFormModel.mapFromViewModel(prescription_item));

					prescription_item.conditions.forEach((condition: any) => {
						const newConditionItem = this.fb.group(new PrescriptionConditionForm());
						newConditionItem.patchValue(PrescriptionConditionFormModel.mapFromViewModel(condition));

						newPrescriptionFG.controls.conditions.push(newConditionItem);
					});

					newFG.controls.prescription_item.push(newPrescriptionFG);
				});

				this.placedPatientOrderForm.controls.medication.controls.items.push(newFG);
			});

			this.placedPatientOrderForm.controls.nutrition.controls.items.clear();

			result.nutrition.forEach(row => {
				const newFG = this.fb.group(new PatientOrderNutritionFormGroup());

				newFG.patchValue(PatientOrderNutritionFormGroupModel.mapFromViewModel(row));

				this.placedPatientOrderForm.controls.nutrition.controls.items.push(newFG);
			});
		} catch (error) {
			console.error(error);
		}
	}

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	get isShowPerOrder(): boolean {
		const procedureLength = !!this.placedPatientOrderForm.controls.procedure.controls.items.length;
		const labLength = !!this.placedPatientOrderForm.controls.lab.controls.items.length;
		const radiologyLength = !!this.placedPatientOrderForm.controls.radiology.controls.items.length;
		const supplyLength = !!this.placedPatientOrderForm.controls.supply.controls.items.length;
		const medicationLength = !!this.placedPatientOrderForm.controls.medication.controls.items.length;
		const nutritionLength = !!this.placedPatientOrderForm.controls.nutrition.controls.items.length;

		return procedureLength || labLength || radiologyLength || supplyLength || medicationLength || nutritionLength;
	}
}
