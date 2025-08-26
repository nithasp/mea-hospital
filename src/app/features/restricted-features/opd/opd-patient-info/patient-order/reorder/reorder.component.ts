import { ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { parseDate } from "@shared/functions";
import {
	PrescriptionConditionForm,
	PrescriptionConditionFormModel
} from "@shared/models/forms/corp-pharmacy-item.form";
import {
	PatientOrderLabForm,
	PatientOrderLabFormModel,
	PatientOrderLabOrderForm
} from "@shared/models/forms/patient-order-lab.form";
import {
	MedicationPrescriptionForm,
	MedicationPrescriptionFormModel
} from "@shared/models/forms/patient-order-medication-prescription.form";
import {
	PatientOrderMedicationForm,
	PatientOrderMedicationFormModel,
	PatientOrderMedicationOrderForm
} from "@shared/models/forms/patient-order-medication.form";
import { PatientOrderNutritionForm, PatientOrderNutritionFormGroup, PatientOrderNutritionFormGroupModel } from "@shared/models/forms/patient-order-nutrition.form";
import {
	PatientOrderProcedureForm,
	PatientOrderProcedureFormModel,
	PatientOrderProcedureOrderForm
} from "@shared/models/forms/patient-order-procedure.form";
import {
	PatientOrderRadiologyForm,
	PatientOrderRadiologyFormModel
} from "@shared/models/forms/patient-order-radiology.form";
import {
	PatientOrderSupplyForm,
	PatientOrderSupplyFormModel,
	PatientOrderSupplyOrderForm
} from "@shared/models/forms/patient-order-supply.form";
import { PatientOrderForm, PatientOrderFormModel } from "@shared/models/forms/patient-order.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IBtnCheckboxFilterConfig } from "@shared/models/interfaces/computed/IFilter";
import { IPlacedOrderSheetFilter } from "@shared/models/interfaces/filters/IPatientOrderFilter";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { compact, flatten } from "lodash";
import { Observable, finalize, merge } from "rxjs";

@Component({
	selector: "app-reorder",
	templateUrl: "./reorder.component.html",
	styleUrls: ["./reorder.component.scss"]
})
export class ReorderComponent extends BaseComponent implements OnInit {
	public isLoading: boolean = false;
	public placedOrdersList: PatientOrderViewModel[] = [];
	public selectedToReorderForm: FormGroup<PatientOrderForm>;
	public patientId: string;
	public currentPatientVisit: VisitViewModel;
	public labClassFilterConfig: IBtnCheckboxFilterConfig;
	public resetBtnFilter = { value: false };
	public selectedRadiologyToReorder: Array<FormGroup<PatientOrderRadiologyForm>> = [];
	public selectedLabOrderUpdateToReorder: Array<FormGroup<PatientOrderLabOrderForm>> = [];
	public selectedProcedureUpdateToReorder: Array<FormGroup<PatientOrderProcedureOrderForm>> = [];
	public selectedSupplyOrderUpdateToReorder: Array<FormGroup<PatientOrderSupplyOrderForm>> = [];
	public selectedMedicationToReorder: Array<FormGroup<PatientOrderMedicationOrderForm>> = [];
	public selectedNutritionToReorder: Array<FormGroup<PatientOrderNutritionForm>> = [];
	public catalogFilterOption: Array<AutoCompleteOption<any>> = [
		{ id: "medical_package", value: "Medical Package", data: {} },
		{ id: "medication", value: "Medication", data: {} },
		{ id: "radiology", value: "Radiology", data: {} },
		{ id: "lab", value: "Lab", data: {} },
		{ id: "nutrition", value: "Nutrition", data: {} },
		{ id: "blood", value: "Blood", data: {} },
		{ id: "procedure_service", value: "Procedure & Service", data: {} },
		{ id: "supply", value: "Supply", data: {} },
		{ id: "custom", value: "Custom", data: {} }
	];
	public selectedOrderType: string[] = [
		"medical_package",
		"medication",
		"radiology",
		"lab",
		"nutrition",
		"blood",
		"procedure_service",
		"supply",
		"custom"
	];
	public placedPatientOrderForm: FormGroup<PatientOrderForm>;
	public severityList: IChipSet[] = [];
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	private placedOrdersFilter: ICommonFiltersV2 = {
		search_in: "lab,radiology,supply,service,medication,nutrition",
		search_text: ""
	};
	public isPlacedOrdersLoading: boolean;
  public isShowTable: boolean = true;
  public isValidFilter:boolean = true;
  private currentRoute: string;
  public isIpdOnly:boolean = false;
  public pageConfig: Partial<IPlacedOrderSheetFilter> = {};

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			orderData: PatientOrderViewModel[];
			severityList: IChipSet[];
			outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>>;
			masterTypes: IPageableData<IMasterData>;
			staffTypes: IMasterData | undefined;
			ipdOnly?:boolean;
		},
		private matDialogRef: MatDialogRef<ReorderComponent>,
    private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private patientWrapperService: PatientWrapperService,
		private appointmentWrapperService: AppointmentWrapperService,
    private opdRequestStateService: OPDRequestStateService,
    private ipdRequestStateService: IPDRequestStateService,
    private router: Router
	) {
    super();
  }

	ngOnInit(): void {
    this.currentRoute = this.router.routerState.snapshot.url;
    merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
      .pipe(this.pickUntil())
      .subscribe(res => {
        if (res) {
          this.currentPatientVisit = res;
        }
      });
	  this.initiatePage();

		this.isIpdOnly = this.data.ipdOnly ?? false;
	}

  private initiatePage() {
    this.patientId = this.currentPatientVisit.patientIdUlid;
		this.placedOrdersList = this.data.orderData;
    this.isShowTable = this.placedOrdersList.length > 0 ? true : false;
		this.initForm();
		this.labClassFilterConfig = {
			buttonText$: this.translocoService.selectTranslate("order_type", {}, "opd"),
			items: this.catalogFilterOption,
			showAvatarOnValue: false,
			label$: this.translocoService.selectTranslate("order_type", {}, "opd")
		};
  }

  public closeDialog() {
    this.matDialogRef.close();
  }

	addingOrders() {
		const selectedCatalog = {
			radiology: this.selectedRadiologyToReorder,
			lab: this.selectedLabOrderUpdateToReorder,
      nutrition: this.selectedNutritionToReorder,
			procedure_service: this.selectedProcedureUpdateToReorder,
			supply: this.selectedSupplyOrderUpdateToReorder,
			medication: this.selectedMedicationToReorder
		};
		this.matDialogRef.close(selectedCatalog);
	}
	initForm() {
		this.severityList = this.data.severityList;
		this.outletsList = this.data.outletsList;
		this.masterTypes = this.data.masterTypes;
		this.staffTypes = this.data.staffTypes;
		this.placedPatientOrderForm = this.fb.group(new PatientOrderForm());
		const result = {
			...this.placedOrdersList[0],
			organization_uuid: this.currentPatientVisit.organizationIdUlid,
			radiology: this.flattenArray(this.placedOrdersList.map(row => row.radiology)),
			lab: this.flattenArray(this.placedOrdersList.map(row => row.lab)),
      nutrition: this.flattenArray(this.placedOrdersList.map(row => row.nutrition)),
			procedure: this.flattenArray(this.placedOrdersList.map(row => row.procedure)),
			supply: this.flattenArray(this.placedOrdersList.map(row => row.supply)),
			medication: this.flattenArray(this.placedOrdersList.map(row => row.medication))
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

      this.placedPatientOrderForm.controls.nutrition.controls.items.clear();

			result.nutrition.forEach(row => {
				const newFG = this.fb.group(new PatientOrderNutritionFormGroup());

				newFG.patchValue(PatientOrderNutritionFormGroupModel.mapFromViewModel(row));

				this.placedPatientOrderForm.controls.nutrition.controls.items.push(newFG);
			});

			this.placedPatientOrderForm.controls.procedure.controls.items.clear();

			result.procedure.forEach(row => {
				if (!row.service_id.is_dental) {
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
		} catch (error) {
			console.error(error);
		}
	}

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	onLoadVisitTreatments(visitData: any) {
		if (this.isIpdOnly) {
			this.pageConfig.date = {
				type: "exact",
				date: parseDate(visitData?.startDateTime, DAYJS_DATE_FORMAT, DAYJS_DATE_FORMAT)
			}
		}
		this.visitId = visitData.visitIdUlid;
		this.loadPatientData();
	}

	public labClassFilterEmit(event: Array<any>) {
		this.selectedOrderType =
			event.length > 0
				? [...event]
				: ["medical_package", "medication", "radiology", "lab", "nutrition", "blood", "procedure_service", "supply", "custom"];
        this.showTableBlock();
	}

	public radiologyUpdate(data: Array<FormGroup<PatientOrderRadiologyForm>>) {
		this.selectedRadiologyToReorder = data;
	}

	public labOrderUpdate(data: Array<FormGroup<PatientOrderLabOrderForm>>) {
		this.selectedLabOrderUpdateToReorder = data;
	}

	public procedureUpdate(data: Array<FormGroup<PatientOrderProcedureOrderForm>>) {
		this.selectedProcedureUpdateToReorder = data;
	}

	public supplyOrderUpdate(data: Array<FormGroup<PatientOrderSupplyOrderForm>>) {
		this.selectedSupplyOrderUpdateToReorder = data;
	}

	public medicationOrderUpdate(data: Array<FormGroup<PatientOrderMedicationOrderForm>>) {
		this.selectedMedicationToReorder = data;
	}

	public nutritionOrderUpdate(data: Array<FormGroup<PatientOrderNutritionForm>>) {
		this.selectedNutritionToReorder = data;
	}

	get selectedCount(): number {
		const count =
			this.selectedRadiologyToReorder.length +
			this.selectedLabOrderUpdateToReorder.length +
			this.selectedNutritionToReorder.length +
			this.selectedProcedureUpdateToReorder.length +
			this.selectedSupplyOrderUpdateToReorder.length +
			this.selectedMedicationToReorder.length;

		return count > 0 ? count : 0;
	}

	get showRadiology(): string {
		const show = this.selectedOrderType.includes("radiology");
		return show ? "" : "hidden";
	}

	get showLab(): string {
		const show = this.selectedOrderType.includes("lab");
		return show ? "" : "hidden";
	}

	get showNutriton(): string {
		const show = this.selectedOrderType.includes("nutrition");
		return show ? "" : "hidden";
	}

	get showProcedureService(): string {
		const show = this.selectedOrderType.includes("procedure_service");
		return show ? "" : "hidden";
	}

	get showSupply(): string {
		const show = this.selectedOrderType.includes("supply");
		return show ? "" : "hidden";
	}

	get showMedication(): string {
		const show = this.selectedOrderType.includes("medication");
		return show ? "" : "hidden";
	}

	isPatientDetailsLoading: boolean;
	isAppointmentView = true;
	visitId: string;
	loadPatientData() {
		this.isPlacedOrdersLoading = true;
		let obs$: Observable<PatientViewModel | VisitViewModel> = this.patientWrapperService.getPatient(this.patientId);
		// TODO: Need to uncomment below if block when backend api is completed
		if (this.isAppointmentView) {
			obs$ = this.appointmentWrapperService.getVisitById(this.visitId);
		}
		obs$
			.pipe(
				finalize(() => {
					this.isPatientDetailsLoading = false;
					this.cdr.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					this.currentPatientVisit = response as VisitViewModel;
					this.cdr.detectChanges();
					if (this.isIpdOnly && this.currentPatientVisit.visitOriginValue === 'IPD') {
						return this.getOrderSheetData();
					}
					else {
						this.fetchPlacedOrders();
					}
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	public fetchPlacedOrders() {
		this.isPlacedOrdersLoading = true;

		this.placedOrdersList = [];

		this.patientOrderWrapperService
			.getPlacedPatientOrders(this.currentPatientVisit.visitIdUlid, this.placedOrdersFilter)
			.pipe(finalize(() => (this.isPlacedOrdersLoading = false)))
			.subscribe({
				next: res => {
					if (res) {
						this.placedOrdersList = res.content ?? [];
            this.isShowTable = this.placedOrdersList.length > 0 ? true : false;
						this.placedOrdersList.forEach(row => {
							if (row.procedure.length > 0) {
								row.procedure.forEach(procedure => {
									procedure.order_no = row.order_no;
								});
							}
						});

						const result = {
							...this.placedOrdersList[0],
							organization_uuid: this.currentPatientVisit.organizationIdUlid,
							radiology: this.flattenArray(this.placedOrdersList.map(row => row.radiology)),
							lab: this.flattenArray(this.placedOrdersList.map(row => row.lab)),
              nutrition: this.flattenArray(this.placedOrdersList.map(row => row.nutrition)),
							procedure: this.flattenArray(this.placedOrdersList.map(row => row.procedure)),
							supply: this.flattenArray(this.placedOrdersList.map(row => row.supply)),
							medication: this.flattenArray(this.placedOrdersList.map(row => row.medication))
						};

						try {
							this.placedPatientOrderForm = this.fb.group(new PatientOrderForm());

							const mappedData = PatientOrderFormModel.mapFromViewModel(result);

							this.placedPatientOrderForm.patchValue(mappedData);

							//NOTE - Form Array are not automatically initialized during patch, so it needs to be manually set.

							this.placedPatientOrderForm.controls.radiology.controls.items.clear();

							result.radiology.forEach(row => {
								const newFG = this.fb.group(new PatientOrderRadiologyForm());

								delete row.order_id;
								newFG.patchValue(PatientOrderRadiologyFormModel.mapFromViewModel(row));

								this.placedPatientOrderForm.controls.radiology.controls.items.push(newFG);
							});

							this.placedPatientOrderForm.controls.lab.controls.items.clear();

							result.lab.forEach(row => {
								const newFG = this.fb.group(new PatientOrderLabForm());

								newFG.patchValue(PatientOrderLabFormModel.mapFromViewModel(row));

								this.placedPatientOrderForm.controls.lab.controls.items.push(newFG);
							});

              this.placedPatientOrderForm.controls.nutrition.controls.items.clear();

              result.nutrition.forEach(row => {
                const newFG = this.fb.group(new PatientOrderNutritionFormGroup());
        
                newFG.patchValue(PatientOrderNutritionFormGroupModel.mapFromViewModel(row));
        
                this.placedPatientOrderForm.controls.nutrition.controls.items.push(newFG);
              });

							this.placedPatientOrderForm.controls.procedure.controls.items.clear();

							result.procedure.forEach(row => {
								if (!row.service_id.is_dental) {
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
								this.cdr.detectChanges();
							});
						} catch (error) {
							console.error(error);
						}
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
      this.isValidFilter=true;
	}

	public getOrderSheetData(){
		this.isLoading = true;
		this.placedOrdersList = [];
		if (this.currentPatientVisit.admissionId) {
			this.pageConfig.admission_number = this.currentPatientVisit.admissionId;
		}
		else {
			this.pageConfig.admission_number = this.currentPatientVisit.admitRequestId;
		}
		this.patientOrderWrapperService
		.getPlacedPatientOrdersSheet(this.pageConfig)
		.pipe(this.pickFirstOrUntil(),finalize(() => (this.isLoading = false,this.isPlacedOrdersLoading = false)))
		.subscribe({
			next: res => {	
				if (res) {
					this.placedOrdersList = res.content ?? [];
					this.isShowTable = this.placedOrdersList.length > 0 ? true : false;
					this.placedOrdersList.forEach(row => {
						if (row.procedure.length > 0) {
							row.procedure.forEach(procedure => {
								procedure.order_no = row.order_no;
							});
						}
					});
				}

				const result = {
					...this.placedOrdersList[0],
					organization_uuid: this.currentPatientVisit.organizationIdUlid,
					radiology: this.flattenArray(this.placedOrdersList.map(row => row.radiology)),
					lab: this.flattenArray(this.placedOrdersList.map(row => row.lab)),
	  nutrition: this.flattenArray(this.placedOrdersList.map(row => row.nutrition)),
					procedure: this.flattenArray(this.placedOrdersList.map(row => row.procedure)),
					supply: this.flattenArray(this.placedOrdersList.map(row => row.supply)),
					medication: this.flattenArray(this.placedOrdersList.map(row => row.medication))
				};

				try {
					this.placedPatientOrderForm = this.fb.group(new PatientOrderForm());

					const mappedData = PatientOrderFormModel.mapFromViewModel(result);

					this.placedPatientOrderForm.patchValue(mappedData);

					//NOTE - Form Array are not automatically initialized during patch, so it needs to be manually set.

					this.placedPatientOrderForm.controls.radiology.controls.items.clear();

					result.radiology.forEach(row => {
						const newFG = this.fb.group(new PatientOrderRadiologyForm());

						delete row.order_id;
						newFG.patchValue(PatientOrderRadiologyFormModel.mapFromViewModel(row));

						this.placedPatientOrderForm.controls.radiology.controls.items.push(newFG);
					});

					this.placedPatientOrderForm.controls.lab.controls.items.clear();

					result.lab.forEach(row => {
						const newFG = this.fb.group(new PatientOrderLabForm());

						newFG.patchValue(PatientOrderLabFormModel.mapFromViewModel(row));

						this.placedPatientOrderForm.controls.lab.controls.items.push(newFG);
					});

	  this.placedPatientOrderForm.controls.nutrition.controls.items.clear();

	  result.nutrition.forEach(row => {
		const newFG = this.fb.group(new PatientOrderNutritionFormGroup());

		newFG.patchValue(PatientOrderNutritionFormGroupModel.mapFromViewModel(row));

		this.placedPatientOrderForm.controls.nutrition.controls.items.push(newFG);
	  });

					this.placedPatientOrderForm.controls.procedure.controls.items.clear();

					result.procedure.forEach(row => {
						if (!row.service_id.is_dental) {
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
						this.cdr.detectChanges();
					});
				} catch (error) {
					console.error(error);
				}
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
		this.isValidFilter=true;
	  }

	showTableBlock() {
		const categoryWiseOrderData = [];
		this.selectedOrderType.map(orderType => {
			switch (orderType) {
				case "radiology":
					if (this.showRadiology === "" && !!this.placedPatientOrderForm.controls.radiology.controls.items.length) {
						categoryWiseOrderData.push("medication");
					}
					break;

				case "medication":
					if (this.showMedication === "" && !!this.placedPatientOrderForm.controls.medication.controls.items.length) {
						categoryWiseOrderData.push("medication");
					}
					break;

				case "lab":
					if (this.showLab === "" && !!this.placedPatientOrderForm.controls.lab.controls.items.length) {
						categoryWiseOrderData.push("lab");
					}
					break;

				case "nutrition":
					if (this.showNutriton === "" && !!this.placedPatientOrderForm.controls.nutrition.controls.items.length) {
						categoryWiseOrderData.push("nutrition");
					}
					break;

				case "procedure_service":
					if (
						this.showProcedureService === "" &&
						!!this.placedPatientOrderForm.controls.procedure.controls.items.length
					) {
						categoryWiseOrderData.push("procedure_service");
					}
					break;

				case "supply":
					if (this.showSupply === "" && !!this.placedPatientOrderForm.controls.supply.controls.items.length) {
						categoryWiseOrderData.push("supply");
					}
					break;

				default:
					console.log("Invalid order type");
			}
		});
		if (categoryWiseOrderData.length > 0) {
			this.isShowTable =  true;
		} else {
			this.isShowTable = false;
      this.isValidFilter=false;
		}
	}
}
