import { finalize, forkJoin, merge } from "rxjs";
import { compact, flatten, sumBy } from "lodash";

import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import {
	CURRENCY_SYMBOL,
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH,
	MODAL_WIDTH,
	MODAL_WIDTH_SM,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import { PatientOrderAlertsEnum } from "@shared/enums/patient-order-alerts.enum";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { getCurrentDateTime, getCurrentLocalDateTime } from "@shared/functions";
import { formatChipset, getCurrentDepartment, getCurrentInstitution, getCurrentNursingStation, removeDuplicate } from "@shared/functions/utility.functions";
import { PrescriptionConditionForm } from "@shared/models/forms/corp-pharmacy-item.form";
import {
	AlertReasonForm,
	PatientOrderMedicationForm,
	PatientOrderMedicationFormModel,
	PatientOrderMedicationOrderForm
} from "@shared/models/forms/patient-order-medication.form";
import { MedicationPrescriptionForm } from "@shared/models/forms/patient-order-medication-prescription.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpCatalogPrescriptionCode } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionCode";
import { ICorpPharmacyItem } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import {
	IAcrossVisitsOrderAlert,
	IChildOrderAlert,
	IDispensingDurationALert,
	IDispensingQuantityALert,
	IDrugAllergyAlert,
	IDrugInteractionAlert,
	IPatientOrderCheckHistory,
	ISexNotifyValue
} from "@shared/models/interfaces/http/IPatientOrderCheckHistory";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { MedicationCheckMaxAlertPayload } from "@shared/models/payload/patient-order-medication.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IFlag } from "@ui/shared-resources/interfaces/IFlag";

import { ReasonRequiredAlertMultipleComponent } from "../../reason-required-alert-multiple/reason-required-alert-multiple.component";

import { DrugDueDailogComponent } from "./drug-due-dailog/drug-due-dailog.component";
import { DueFormDialogComponent } from "./due-form-dialog/due-form-dialog.component";
import { HadFormComponent } from "./had-form/had-form.component";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { IndividualOrderTablesComponent } from "../individual-order-tables.component";
import { IPatientOrderDoctor } from "../../patient-order-doctor/patient-order";
import { SelectComponent } from "@ui/controls/select/select.component";
import { QuantityConfirmDialogComponent } from "./quantity-confirm-dialog/quantity-confirm-dialog.component";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import {
	ITableColumn,
	ITableRowDisabler,
	ITableRowSelectionFormatter
} from "@ui/tables/generic-table/model/generic-table.model";
import { NonFormularyDrugFormComponent } from "./non-formulary-drug-form/non-formulary-drug-form.component";
import { PatientOrderMedicationViewModel } from "@shared/models/view/patient-order-medication.view";
import { PATIENT_ORDER_TOKEN } from "../shared/patient-order.token";
import { IPatientOrder } from "../shared/patient-order.interface";
import { GenericFormTableComponent } from "@ui/tables/generic-table/generic-form-table/generic-form-table.component";
import { MedicalOrderTypeEnum } from "@shared/enums/medical-order-type.enum";
import { NurseStationJavaViewModel } from "@shared/models/view/nurse-station.view";
import { InventoryMasterBatchNoViewModel } from "@shared/models/view/inventory-master-batch-no.view";

@Component({
	selector: "app-medication-orders",
	templateUrl: "./medication-orders.component.html",
	styleUrls: ["./medication-orders.component.scss"],
	providers: [
		{
			provide: PATIENT_ORDER_TOKEN,
			useExisting: MedicationOrdersComponent
		}
	]
})
export class MedicationOrdersComponent
	extends BaseComponent
	implements OnInit, AfterViewInit, OnChanges, IPatientOrder
{
	@Input() medicationForm: FormGroup<PatientOrderMedicationOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: any = {};
	@Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	@Input() shouldCheckHistory: boolean = true;
	@Input() formalitySystemId: any;
	@Input() componentFrom: string = "";
	@Input() orderTypeList: Array<AutoCompleteOption<any>> = [];
	@Input() orderTypeColor: Map<string, StatusEnum>;
	@Input() orderOrigin: string | any = "";
	@Input() visitOrderType: "OPD" | "IPD";
	@Input() isFavoriteOrder: boolean = false;
	@Input() isMasterPackage: boolean = false;
	@Input() isRowSelectable: boolean = false;
	@Input() customColumns: ITableColumn<FormGroup<PatientOrderMedicationOrderForm>>[];
	@Input() medicalPackage: boolean = false;
	@Input() isCustomPrice: boolean = false;
	@Input() isGetInitialPatchValue: boolean = false;
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() isSinglePrescription: boolean = false;
  @Input() disableAlerts: boolean = false;

	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() rowDeleted = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderMedicationForm>>();
	@Output() blockOrder = new EventEmitter<boolean>();
	@Output() totalMedicationSelfPayPrice = new EventEmitter<number>();
	@Output() orderNotificationListAdding = new EventEmitter<Array<string>>();
	@Output() rowSelectionChanged = new EventEmitter<any[]>();

	@ViewChild("medicationSelect") private _medicationSelect: SelectComponent;
	@ViewChild("fillDueDocumentTemplate") fillDueDocumentTemplate!: TemplateRef<any>;
	@ViewChild(IndividualOrderTablesComponent) private _individualOrderTablesComponent: IPatientOrderDoctor;
	@ViewChild(GenericFormTableComponent) private _genericFormTableComponent: GenericFormTableComponent;

	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public patientOrderStatus = PatientOrderStatusEnum;
	public isEdit: boolean = false;

	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;
	public usageType: number;

	public medicationList: any = [0];
	public showAlerts: boolean = false;
	public allMedicationAlertsList: IFlag[][] = [];
	public statusFlag = StatusEnum;
	private dispensingAlertListIds: string[] = [];
	public sameDrugFamilyList: any[] = [];
	public showingSameFamilyDrug: boolean[] = [];
	public showingHadForm: boolean[] = [];
	public showDueForm: boolean[] = [];
	public showFormulary: boolean[] = [];
	public showHadForm: boolean = false;
	public currentUserData: AppUserViewModel;
	public showDrugConsentForm: boolean[] = [];
	public showNonFormularyForm: boolean[] = [];
	public blockingOrdersList: boolean[] = [];
	public fetchingCheckAlerts: boolean[] = [];
	public maximumOrderQuantity: number = 50;
	protected nonFormularyName: string = "Nonformulary Drug";
	private currentRoute: string;
	public medRowDisabler: ITableRowDisabler = {};
	private maxQuantityDialog: boolean = false;
  public stationUuid: string = getCurrentNursingStation();

	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public itemNameFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "item_id,item_name,generic_name,search_keyword,drug_category,drug_sub_category,drug_family,drug_type"
	};

	public prescriptionCodeFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "prescription_code"
	};

  public outletFilter: ICommonFiltersV2 = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE
  }

	public supplyTypeOption: AutoCompleteOption<any>[] = [];
	public isBothDrugControlType: boolean = true;
	public isNarcoticAlert: boolean = false;
	public isPsychotropicAlert: boolean = false;
	public orderNotificationList: string[] = [];
	public isViewOnly: boolean = false;
	public currentDate = getCurrentLocalDateTime();
	public orderTypeEnum = OrderTypeEnum;
	public shortcutEnum = ShortcutEnum;
	public selectedItems: any[] = [];

	protected readonly MedicalOrderTypeEnum = MedicalOrderTypeEnum;

	constructor(
		private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private cdRef: ChangeDetectorRef,
		private authenticationService: AuthenticationService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private activatedRoute: ActivatedRoute
	) {
		super();
		this.listenVisitChanges();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];

		if (this.mode === "add" && this.rowsData.length === 0) {
			this.addRow(true);
		}

		this.authenticationService.currentUser$.pipe(this.pickFirstOrUntil()).subscribe(res => {
			this.currentUserData = res;
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setmedDisableRow();

			if (this._individualOrderTablesComponent?.form()) {
				this._individualOrderTablesComponent
					.form()
					.doctorControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.medicationForm.controls.items.controls) {
							formControl.controls.ipd_doctor_uuid.setValue(res);
						}
					});
				this._individualOrderTablesComponent
					.form()
					.onBehalfControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.medicationForm.controls.items.controls) {
							formControl.controls.ipd_is_on_behalf.setValue(res);
						}
					});
			}
		}, TABLE_LOAD_DELAY);
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["previousOrders"]) {
			if (!this.currentPatientVisit?.patientIdUlid) {
				this.authenticationService.currentUser$.pipe(this.pickFirstOrUntil()).subscribe(res => {
					this.currentUserData = res;
				});
			}
			if (this.mode === "add" && this.rowsData.length === 0) {
				this.previousOrders?.data ? this.addRow(false) : this.addRow(true);
			}
			this.patchPreviousOrders(this.previousOrders, this.rowsData.length - 1);
		}
	}


  public outletListApi  = (filters: ICommonFiltersV2 | any) => {
    filters.mso_id_ulid = getCurrentInstitution();
    return this.patientOrderWrapperService.getAutoCompleteOutlet(filters);
  }


  public constructChipSet(data: string[]){
    return formatChipset(data, false);
  }

  public initialOutletSelected(data: AutoCompleteOption<NurseStationJavaViewModel>, index: number){
    this.rowsData.at(index).get('outlet_Uuid')?.setValue(data?.data?.id_ulid);
    if(this.checkOwnStock(data, index)) return this.setBatchValidators(index);
    this.removeBatchValidators(index);
  }

  public checkOwnStock(data: AutoCompleteOption<NurseStationJavaViewModel>, index: number){
    if(data.data.station_type == 'OPD' || data.data.station_type == 'IPD'){
      this.rowsData.at(index).get('is_own_stock')?.setValue(true);
      return true;
    }else{
      this.rowsData.at(index).get('is_own_stock')?.setValue(false);
      return false;
    }
  }

  public setBatchValidators(index: number){
    this.rowsData.at(index).get('batch')?.setValidators([Validators.required]);
    this.rowsData.at(index).get('batch')?.updateValueAndValidity();
  }

  public removeBatchValidators(index: number){
    this.rowsData.at(index).get('batch')?.clearValidators();
    this.rowsData.at(index).get('batch')?.updateValueAndValidity();
  }

  public outletChanged(data: AutoCompleteOption<NurseStationJavaViewModel>,index: number, row: any){
    this.rowsData.at(index).get('outlet_Uuid')?.setValue(data?.data?.id_ulid);
    this.rowsData.at(index).get('batch')?.setValue(null);
    this.rowsData.at(index).get('batch_options')?.setValue([]);
    if(!this.checkOwnStock(data, index)){
      this.removeBatchValidators(index);
      return;
    }
    this.setBatchValidators(index);
    if(!this.rowsData.at(index).get('total_quantity')!.value){
      return;
    }
    this.getBatch(data?.data?.id_ulid,index);

  }

  public batchSelected(data: AutoCompleteOption<InventoryMasterBatchNoViewModel>[], index: number){
    const totalRemainingQty = data.reduce((sum, item) => sum + (item.data?.remaining_item_qty || 0), 0);
    const quantity = this.rowsData.at(index).get('total_quantity')!.value!;
    if(totalRemainingQty < quantity){
      this.rowsData.at(index).get("batch")!.setErrors({ insufficientQuantity: true });
    }
    else{
      this.rowsData.at(index).get("batch")!.setErrors(null);
      this.rowsData.at(index).get('batch')?.setValidators([Validators.required]);
      this.rowsData.at(index).get('batch')?.updateValueAndValidity();
    }
  }

  public getBatch(outletId: string, index: number){
    const id = this.rowsData.at(index).get('selected_drug_item')?.value?.inventory_item_info?.id;
    const qty = this.rowsData.at(index).get('total_quantity')!.value;
    if(!id || !qty){
      return;
    }
    const payload = {
      inventory_item_id: id,
      station_uuid: outletId,
      dispense_qty: qty
    }
    this.rowsData.at(index).get('batchLoading')?.setValue(true);
    this.rowsData.at(index).get('batch')?.setValue(null);
    this.rowsData.at(index).get('batch_options')?.setValue([]);
    this.patientOrderWrapperService.getBatch(payload)
    .pipe(this.pickFirstOrUntil(),
    finalize(() => {
      this.rowsData.at(index).get('batchLoading')?.setValue(false);
      this.cdRef.detectChanges();
    })
    )
    .subscribe({
      next: response => {
        this.rowsData.at(index).get("batch")?.setValue(null);
        this.rowsData.at(index).get("batch")?.setErrors(null);

        this.rowsData.at(index).get('batch_options')?.setValue(response);
        const batchNameResponse = response.length == 0 ? [] : response.filter(item => item?.data?.is_selected == 1).map(item => item.id);
        const patchedResponse = response.length == 0 ? [] : response.filter(item => item?.data?.is_selected == 1);

        this.rowsData
          .at(index)
          .get("batch")
          ?.setValue(batchNameResponse.length > 0 ? batchNameResponse : response.length ? [response[0]?.id] : []);
        this.batchSelected(batchNameResponse.length > 0 ? patchedResponse : response.length ? [response[0]] : [], index);
      }, 
      error: err => {
        this.rowsData.at(index).get('batch')?.setErrors({ stockNotAvailable: true });
      } 
    })

  }

	private listenVisitChanges() {
		this.currentRoute = this.router.routerState.snapshot.url;

		merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
				}
				if (res?.isBillPaid) this.isViewOnly = true;
			});
	}

	public prescriptionCodeFreeText(value: string) {
		return { id: null, value: value, data: { prescription_template: value } };
	}

	public get medicationAlertsList(): IFlag[] {
		return compact(flatten(this.allMedicationAlertsList));
	}

	private setFlagArray(index: number, value: IFlag): void {
		if (this.allMedicationAlertsList[index]) {
			this.allMedicationAlertsList[index].push(value);
		} else {
			this.allMedicationAlertsList[index] = [value];
		}
	}

	private patchPreviousOrders(selectedValue: any, index: number) {
		if (selectedValue?.data?.drug_item_id) {
			this.rowsData.at(index).patchValue({ ...selectedValue.data });
			this.rowsData.at(index).controls.order_item_status.reset();
		} else if (!selectedValue?.data?.id) {
			return;
		}
		let drugItemId;
		if (selectedValue && selectedValue.data) {
			drugItemId = selectedValue.data.drug_item_id;
		}
		const selectedId = selectedValue?.data?.id;
		if (drugItemId) {
			this.rowsData.at(index).patchValue({ ...selectedValue.data });
			this.patchReorderMedication(selectedValue.data, index);
			this.rowsData.at(index).controls.order_item_status.reset();
		} else {
			if (!selectedId) return;
			if (this.rowsData.at(index).controls.is_reload.value) {
				this.rowsData.at(index).patchValue({
					is_reload: false
				});
				this.cdRef.detectChanges();
			}
			this.rowsData.at(index).patchValue({
				drug_item_id: selectedId,
				is_reload: true
			});

			this.selectionChanged(selectedValue, index);
		}
	}

	private patchReorderMedication(selectedData: any, index: number) {
		selectedData.prescription_item.map((opdTemplate: any, index: number) => {
			const newPrescriptionCOdeFormGroup = this.fb.group(new MedicationPrescriptionForm());

			newPrescriptionCOdeFormGroup.patchValue({
				...opdTemplate,
				prescription_code_id: opdTemplate.selected_prescription
			});

			opdTemplate.conditions.map((condition: any, index: number) => {
				const newForm = this.fb.group<PrescriptionConditionForm>(new PrescriptionConditionForm());
				newForm.patchValue(condition);

				newPrescriptionCOdeFormGroup.controls.conditions.push(newForm);
			});
			this.rowsData.at(index).controls.prescription_item.push(newPrescriptionCOdeFormGroup);
		});
	}

	public calculateTotalSelfPayPrice(price: number, index: number) {
		this.rowsData?.at(index)?.controls?.self_pay_price?.setValue(price);
		let totalSelfPayPrice = 0;
		this.rowsData.controls.forEach((group: FormGroup) => {
			const selfPayPrice = group.get("self_pay_price")?.value || 0;
			totalSelfPayPrice += +selfPayPrice;
		});

		this.totalMedicationSelfPayPrice.emit(totalSelfPayPrice);
	}

	public initialSelection(selectedData: any, index: number) {
		selectedData = selectedData[0];
		this.allMedicationAlertsList[index] = [];
		this.showingHadForm[index] = false;
		this.showDrugConsentForm[index] = false;
		this.showNonFormularyForm[index] = false;
		this.showDueForm[index] = false;
		this.showingSameFamilyDrug[index] = false;
		this.notifyFlagVisible = false;
		this.showAlerts = true;
		if (this.shouldCheckHistory) {
			this.checkAlertList(selectedData, index);
			this.checkingSameDrugFamily(selectedData, index);
			if (selectedData.data.order_confirm_text_status !== "N" && selectedData.data.order_confirm_text) {
				this.setOrderNotificationList(selectedData.data.order_confirm_text, index);
			} else {
				this.setOrderNotificationList("", index);
			}
		}
	}

	public selectionChanged(
		selectedData: AutoCompleteOption<ICorpPharmacyItem> | AutoCompleteOption<ICorpPharmacyItem>[],
		index: number
	) {
		this.allMedicationAlertsList[index] = [];
		this.showingHadForm[index] = false;
		this.showDrugConsentForm[index] = false;
		this.showNonFormularyForm[index] = false;
		this.showDueForm[index] = false;
		this.showingSameFamilyDrug[index] = false;
    this.rowsData.at(index).get('selected_drug_item')?.setValue(null);
		let unitPrice = 0;
		if (selectedData && !Array.isArray(selectedData)) {
      if(selectedData?.id){
        this.rowsData.at(index).get('selected_drug_item')?.setValue(selectedData?.data);
      }
			if (this.isMasterPackage) {
				unitPrice = selectedData.data?.pricing?.opd_price ?? 0;
				this.rowsData.at(index).patchValue({ medication_item_price: unitPrice });
			}
			this.rowsData.at(index).patchValue({
				medication_item_id: selectedData.data.item_id,
				medication_item_name: selectedData.data.item_name,
				medication_item_indication: selectedData.data.indication,
				medication_item_special_note: selectedData.data.special_note,
				medication_item_type: this.usageType,
				// medication_item_price: selectedData.data?.pricing?.opd_price ?? 0,
				notify_ordering_person: selectedData.data.notify_ordering_person,
				pharmacokinetics: selectedData.data.pharmacokinetics,
				had_dosage_description: selectedData.data.had_dosage_description,
				price: 0,
        unit: selectedData.data.max_dispensing_unit_obj.id
			});

			const opdTemplate = selectedData.data.prescription_templates.opd_prescription;
			this.rowsData.at(index).controls.prescription_item.controls.forEach(row => {
				if (!opdTemplate.prescription_code_id) {
					row.patchValue({
						selected_prescription: opdTemplate.prescription_template,
						prescription_template: opdTemplate.prescription_template,
						medication_item_quantity: 0
					});
				} else {
					row.patchValue({
						selected_prescription: opdTemplate.prescription_code_id,
						prescription_code_id: opdTemplate.prescription_code_id,
						route_action_id: opdTemplate.action,
						route_action_name: opdTemplate.action_obj.action_name,
						prescription_quantity: opdTemplate.dispensing_quantity,
						medication_item_quantity: 0,
						prescription_unit: opdTemplate.dispensing_unit,
						prescription_unit_name: opdTemplate.dispensing_unit_obj.unit_english,
						frequency_id: opdTemplate.frequency,
						frequency_name: opdTemplate.frequency_obj.frequency_name,
						frequency_quantity: opdTemplate.frequency_obj.quantity,
						intake_id: opdTemplate.intake_obj.id,
						intake_id_name: opdTemplate.intake_obj.intake_name,
						intake_options: opdTemplate.options_obj.map(row => row.id),
						intake_options_name: opdTemplate.options_obj.map(row => row.option_name),
						prescription_template: null
					});
				}

				const prescriptionConditions =
					selectedData.data.prescription_templates.opd_prescription.prescription_conditions;

				if (prescriptionConditions?.length) {
					row.controls.conditions.clear();

					prescriptionConditions.forEach((conditionRow: any) => {
						const newForm = this.fb.group<PrescriptionConditionForm>(new PrescriptionConditionForm());
						newForm.patchValue(conditionRow);

						row.controls.conditions.push(newForm);
					});
				}
			});

			if (!this.rowsData.at(index).controls.prescription_item.length) {
				this.addMoreMedication(index);
			}

			this.valueUpdated(index);

			this.notifyFlagVisible = false;
			this.showAlerts = true;

			if (this.shouldCheckHistory) {
				this.checkAlertList(selectedData, index);
				this.checkingSameDrugFamily(selectedData, index);
				if (selectedData.data.order_confirm_text_status !== "N" && selectedData.data.order_confirm_text) {
					this.setOrderNotificationList(selectedData.data.order_confirm_text, index);
				} else {
					this.setOrderNotificationList("", index);
				}
			}
		} else {
			let orderType = this.rowsData.at(index).controls.ipd_order_type.value;
			const outletId = this.rowsData.at(index).controls.outlet_id.value;
			this.rowsData.at(index).reset();
			this.rowsData.at(index).patchValue({
				ipd_order_type: orderType,
				outlet_id: outletId
			});
		}
	}

	private setOrderNotificationList(orderConfirmText: string, index: number) {
		this.orderNotificationList[index] = orderConfirmText;
		this.orderNotificationListAdding.emit(this.orderNotificationList);
	}

	private checkingSameDrugFamily(selectedData: AutoCompleteOption<ICorpPharmacyItem>, index: number) {
		if (selectedData.data.drug_family_obj?.id) {
			const drugFamilyData = {
				id: selectedData.data.drug_family_obj.id,
				name: selectedData.data.drug_family_obj.drug_family_name,
				item_name: selectedData.value
			};
			this.sameDrugFamilyList[index] = drugFamilyData;
			const existingItemCount = this.sameDrugFamilyList.filter(
				item => item.id === selectedData.data.drug_family_obj.id
			).length;
			const existDrugFamilyIndex = this.sameDrugFamilyList.findIndex(
				item => item.id === selectedData.data.drug_family_obj.id
			);
			if (existingItemCount > 1) {
				const alertContent: IFlag = {
					id: `${drugFamilyData.name}${drugFamilyData.item_name}`,
					status: "yellow",
					isClosable: true,
					title$: this.translocoService.selectTranslate(
						"medication_same_order_same_drug_family",
						{
							old_drug_item: this.sameDrugFamilyList[existDrugFamilyIndex].item_name,
							drug_family: drugFamilyData.name,
							new_drug_item: drugFamilyData.item_name
						},
						"opd"
					)
				};
				this.allMedicationAlertsList[index] = removeDuplicate(
					this.allMedicationAlertsList[index],
					`${drugFamilyData.name}${drugFamilyData.item_name}`
				);
				this.showingSameFamilyDrug[index] = true;
				this.setFlagArray(index, alertContent);
			} else {
				this.showingSameFamilyDrug[index] = false;
			}
		} else {
			this.showingSameFamilyDrug[index] = false;
		}
	}

	private checkAlertList(selectedData: AutoCompleteOption<ICorpPharmacyItem>, itemIndex: number) {
		if (this.isMasterPackage) {
			return;
		}
		this.fetchingCheckAlerts[itemIndex] = true;
		const filters = {
			visit_uuid: this.currentPatientVisit?.visitIdUlid,
			staff_uuid: this.currentUserData?.idUlid,
			patient_uuid: this.currentPatientVisit?.patientIdUlid
		};
		this.showingHadForm[itemIndex] = false;
		this.showDrugConsentForm[itemIndex] = false;
		this.showNonFormularyForm[itemIndex] = false;
		this.showDueForm[itemIndex] = false;
		this.showingSameFamilyDrug[itemIndex] = false;
		this.showAlerts = true;

		const allDrugIds = this.rowsData.getRawValue().map(row => Number(row.drug_item_id));

		if (selectedData.data?.formulary_system_obj?.name == this.nonFormularyName) {
			this.showNonFormularyForm[itemIndex] = true;
		}

		forkJoin([
			this.patientOrderWrapperService.getAlertConditionForChildSex(
				selectedData.id ?? selectedData.data.id,
				this.currentPatientVisit.idUlid,
				filters
			),
			this.patientOrderWrapperService.getAlertForDrugInteraction(
				this.currentPatientVisit.patientIdUlid,
				this.currentPatientVisit.idUlid,
				allDrugIds
			)
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.fetchingCheckAlerts[itemIndex] = false))
			)
			.subscribe({
				next: ([allAlerts, drugInteractionAlerts]) => {
					if (drugInteractionAlerts?.alert_list) {
						allAlerts.alert_list.push(...drugInteractionAlerts.alert_list);
					}

					const notifyItems = allAlerts.alert_list.filter(row => row.notify);

					const reasonRequiredItems: IPatientOrderCheckHistory[] = [];

					const blockItems = Boolean(notifyItems.find(row => row.notify_type === -1));
					this.blockingOrdersList[itemIndex] = blockItems;
					this.emitBlockingOrder();

					notifyItems.forEach((item, index) => {
						const alertContent: IFlag = {
							id: itemIndex + "-" + index,
							status: item.notify_type === 1 ? this.statusFlag.yellow : this.statusFlag.error,
							isClosable: true
						};

						//NOTE - for reason required items
						let titleString: string = "";
						let message: string = item.notify_message;
						let icon: string = "doctor";

						switch (item.alert_type) {
							case PatientOrderAlertsEnum.SEX: {
								const dynamicKeys: ISexNotifyValue = item.notify_values as ISexNotifyValue;
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_sex_alter_condition",
									dynamicKeys,
									"opd"
								);
								titleString = this.translocoService.translate("sex_gender", dynamicKeys, "opd");
								message = this.translocoService.translate(
									"medication_sex_alter_condition_no_title",
									dynamicKeys,
									"opd"
								);
								icon = "man";
								break;
							}
							case PatientOrderAlertsEnum.CHILD: {
								const dynamicKeys: IChildOrderAlert = item.notify_values as IChildOrderAlert;
								dynamicKeys["child_min_age_unit"] = selectedData.data.child_min_age_unit_obj.name;
								dynamicKeys["child_max_age_unit"] = selectedData.data.child_max_age_unit_obj.name;
								selectedData.data.child_max_age_unit_obj.name;
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_child_alert_condition",
									dynamicKeys,
									"opd"
								);

								titleString = this.translocoService.translate("child", {}, "opd");
								message = this.translocoService.translate(
									"medication_child_alert_condition_no_title",
									dynamicKeys,
									"opd"
								);
								icon = "patient";
								break;
							}
							case PatientOrderAlertsEnum.PREGNANCY_AND_LACTATION: {
								alertContent.title = item.notify_message;
								titleString = this.translocoService.translate("pregnancy_lactation", {}, "opd");
								icon = "human-pregnant";
								break;
							}
							case PatientOrderAlertsEnum.DUPLICATE_ORDER: {
								const dynamicKeys: IAcrossVisitsOrderAlert = item.notify_values as IAcrossVisitsOrderAlert;
								alertContent.title$ = this.translocoService.selectTranslate(
									"duplicate_order_same_visit",
									{
										item: dynamicKeys.item_name
									},
									"opd"
								);

								titleString = this.translocoService.translate("duplicate_order_tt", {}, "opd");
								message = this.translocoService.translate(
									"duplicate_order_same_visit",
									{
										item: dynamicKeys.item_name
									},
									"opd"
								);
								icon = "doctor";
								break;
							}
							case PatientOrderAlertsEnum.DRUG_FAMILY: {
								alertContent.title$ = this.translocoService.selectTranslate(
									"drug_family",
									{ item: item.notify_message },
									"opd"
								);
								titleString = this.translocoService.translate("drug_family", {}, "opd");
								message = this.translocoService.translate("drug_family", { item: item.notify_message }, "opd");
								break;
							}
							case PatientOrderAlertsEnum.DRUG_FAMILY_ACROSS_VISIT: {
								this.showingSameFamilyDrug[itemIndex] = true;
								const dynamicKeys: IAcrossVisitsOrderAlert = item.notify_values as IAcrossVisitsOrderAlert;
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_across_order_same_drug_family",
									{
										...dynamicKeys,
										new_drug_item: selectedData.data.item_name
									},
									"opd"
								);
								titleString = this.translocoService.translate("drug_family_across_visit", {}, "opd");
								message = this.translocoService.translate(
									"medication_across_order_same_drug_family",
									{
										...dynamicKeys,
										new_drug_item: selectedData.data.item_name
									},
									"opd"
								);
								break;
							}
							case PatientOrderAlertsEnum.HAD: {
								this.rowsData.at(itemIndex).controls.drug_consent.setValue("Y");
								this.showingHadForm[itemIndex] = true;
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_had_form_alert",
									{
										drug_item_name: selectedData.data.item_name
									},
									"opd"
								);
								titleString = this.translocoService.translate("had_dosage", {}, "opd");
								message = this.translocoService.translate(
									"medication_had_form_alert",
									{
										drug_item_name: selectedData.data.item_name
									},
									"opd"
								);
								break;
							}
							case PatientOrderAlertsEnum.DUE: {
								this.showDueForm[itemIndex] = true;
								this.rowsData.at(itemIndex).controls.due_medication_request.controls.due_consent.setValue("N");
								alertContent.title = item.notify_message;
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_due_form_alert",
									{
										drug_item_name: selectedData.data.item_name
									},
									"opd"
								);
								titleString = this.translocoService.translate("due_full_form", {}, "opd");
								message = this.translocoService.translate(
									"medication_due_form_alert",
									{
										drug_item_name: selectedData.data.item_name
									},
									"opd"
								);
								break;
							}
							case PatientOrderAlertsEnum.ORDER_CONFIRM: {
								alertContent.title = item.notify_message;
								break;
							}
							case PatientOrderAlertsEnum.AUTHORIZED_PATIENT: {
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_unauthorized_patient_alert",
									{},
									"opd"
								);
								titleString = this.translocoService.translate("unauthorized_patient", {}, "opd");
								message = this.translocoService.translate("medication_unauthorized_patient_alert_no_title", {}, "opd");
								break;
							}
							case PatientOrderAlertsEnum.AUTHORIZED_USER: {
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_unauthorized_user_alert",
									{},
									"opd"
								);
								titleString = this.translocoService.translate("unauthorized_user", {}, "opd");
								message = this.translocoService.translate("medication_unauthorized_user_alert_no_title", {}, "opd");
								break;
							}

							case PatientOrderAlertsEnum.DRUG_CONTROL_PSYCHOTROPIC: {
								this.rowsData.at(itemIndex).controls.psychotropic_consent.setValue("N");
								this.showDrugConsentForm[itemIndex] = true;
								alertContent.title$ = this.translocoService.selectTranslate("drug_pyschotropic_message", {}, "shared");
								message = this.translocoService.translate("drug_pyschotropic_message", {}, "shared");
								break;
							}

							case PatientOrderAlertsEnum.DRUG_CONTROL_NARCOTIC: {
								this.rowsData.at(itemIndex).controls.narcotic_consent.setValue("N");
								this.showDrugConsentForm[itemIndex] = true;
								alertContent.title$ = this.translocoService.selectTranslate("drug_naucrotic_message", {}, "shared");
								message = this.translocoService.translate("drug_naucrotic_message", {}, "shared");
								break;
							}

							case PatientOrderAlertsEnum.DRUG_INTERACTION: {
								const dynamicKeys: IDrugInteractionAlert = item.notify_values as IDrugInteractionAlert;
								alertContent.title$ = this.translocoService.selectTranslate(
									dynamicKeys?.note ? "drug_interaction_alert_with_note" : "drug_interaction_alert",
									dynamicKeys,
									"opd"
								);
								titleString = this.translocoService.translate("drug_interaction", {}, "opd");
								message = this.translocoService.translate("drug_interaction_alert_no_title", dynamicKeys, "opd");
								item.additional_message = dynamicKeys.note;
								item.severity = dynamicKeys.severity;
								icon = "drug-interaction";
								break;
							}

							case PatientOrderAlertsEnum.DRUG_ALLERGY: {
								const dynamicKeys: IDrugAllergyAlert = item.notify_values as IDrugAllergyAlert;
								dynamicKeys.severity = dynamicKeys?.severity ?? "Mild";
								dynamicKeys.generic_name =
									dynamicKeys?.generic_name ?? selectedData.data?.generic_name[0]?.generic_name;
								dynamicKeys.drug_item = dynamicKeys?.drug_item ?? selectedData.data?.item_name;
								dynamicKeys.order_date = dynamicKeys?.order_date ?? getCurrentDateTime("DD-MM-YYYY");
								alertContent.title$ = this.translocoService.selectTranslate("drug_allergy_alert", dynamicKeys, "opd");
								titleString = this.translocoService.translate("drug_allergy_alert_tt", {}, "opd");
								message = this.translocoService.translate("drug_allergy_alert", dynamicKeys, "opd");
								icon = "allergy";
								break;
							}

							default:
								alertContent.title = item.notify_message;
								break;
						}
						this.setFlagArray(itemIndex, alertContent);

						if (item.notify_type === 0)
							reasonRequiredItems.push({
								...item,
								title: titleString,
								notify_message: message,
								icon
							});
					});

					if (this.formValues.find((row, index) => row.drug_item_id === selectedData.id && index != itemIndex)) {
						const duplicateOrderAlert = {
							alert_type: PatientOrderAlertsEnum.DUPLICATE_ORDER,
							notify: true,
							notify_message: "",
							notify_values: {
								item_name: selectedData.value as string,
								drug_family: selectedData.data.drug_family_obj.drug_family_name,
								order_date: getCurrentDateTime("DD-MM-YYYY"),
								visit_uuid: this.currentPatientVisit.visitIdUlid,
								visit_id: this.currentPatientVisit.visitId
							},
							notify_type: 1,
							order_date: getCurrentDateTime("DD-MM-YYYY")
						};

						const alertContent: IFlag = {
							id: itemIndex + "-" + notifyItems.length,
							status: duplicateOrderAlert.notify_type === 1 ? this.statusFlag.yellow : this.statusFlag.error,
							isClosable: true
						};

						//NOTE - for reason required items
						const dynamicKeys: IAcrossVisitsOrderAlert = duplicateOrderAlert.notify_values as IAcrossVisitsOrderAlert;
						alertContent.title$ = this.translocoService.selectTranslate(
							"duplicate_order_same_visit",
							{
								item: dynamicKeys.item_name
							},
							"opd"
						);

						this.setFlagArray(itemIndex, alertContent);
					}

					if (reasonRequiredItems.length && !this.disableAlerts) this.openOrderConfirmationDialog(itemIndex, reasonRequiredItems);
				}
			});
	}

	public prescriptionChanged(
		selectedData: AutoCompleteOption<ICorpCatalogPrescriptionCode> | AutoCompleteOption<ICorpCatalogPrescriptionCode>[],
		index: number,
		templateIndex: number
	) {
		if (selectedData && !Array.isArray(selectedData)) {
			const opdTemplate = selectedData.data;

			if (opdTemplate?.prescription_template) {
				this.rowsData.at(index).controls.prescription_item.at(templateIndex).patchValue({
					prescription_template: opdTemplate.prescription_template,
					selected_prescription: opdTemplate.prescription_template
				});
			} else {
				this.rowsData
					.at(index)
					.controls.prescription_item.at(templateIndex)
					.patchValue({
						prescription_code_id: opdTemplate.id,
						prescription_code_name: opdTemplate.prescription_code,
						route_action_id: opdTemplate.route,
						route_action_name: opdTemplate.route_obj.action_name,
						prescription_quantity: opdTemplate.dispensing_qty,
						prescription_unit: opdTemplate.dispensing_unit,
						prescription_unit_name: opdTemplate.dispensing_unit_obj.unit_english,
						frequency_id: opdTemplate.frequency,
						frequency_name: opdTemplate.frequency_obj.frequency_name,
						frequency_quantity: opdTemplate.frequency_obj.quantity,
						intake_id: opdTemplate.intake_list.intake_id,
						intake_id_name: opdTemplate.intake_list_obj.intake_name,
						intake_options: opdTemplate.intake_list.intake_option_id,
						intake_options_name:
							opdTemplate?.intake_list_obj?.intake_option_value?.map((row: any) => row.intake_option_name) ?? [],
						prescription_template: null
					});
			}
		} else {
			this.rowsData.at(index).controls.prescription_item.at(templateIndex).reset();
		}
		if (this.mode === "edit") {
			this.valueUpdated(index);
		}
	}

	public getSelectedPrescriptionTag(prescriptionForm: FormGroup<MedicationPrescriptionForm>) {
		return prescriptionForm.controls.prescription_template.value
			? [
					{
						id: prescriptionForm.controls.prescription_template.value,
						value: prescriptionForm.controls.prescription_template.value,
						data: { prescription_template: prescriptionForm.controls.prescription_template.value }
					}
			  ]
			: [];
	}

	public prescriptionTemplateCleared(itemIndex: number, templateIndex: number) {
		this.rowsData.at(itemIndex).controls.prescription_item.controls.at(templateIndex)?.patchValue({
			selected_prescription: null,
			prescription_code_id: null,
			prescription_code_name: null,
			route_action_id: null,
			route_action_name: null,
			prescription_quantity: null,
			prescription_unit: null,
			prescription_unit_name: null,
			frequency_id: null,
			frequency_name: null,
			frequency_quantity: null,
			intake_id: null,
			intake_id_name: null,
			intake_options: [],
			intake_options_name: [],
			prescription_template: null
		});
	}

	get rowsData(): FormArray<FormGroup<PatientOrderMedicationForm>> {
		return this.medicationForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addRow(isAddPrescription: boolean = true) {
		this.rowsData.markAllAsTouched();

		const newMedicationFormGroup = this.fb.group(new PatientOrderMedicationForm());

		const newPrescriptionCOdeFormGroup = this.fb.group(new MedicationPrescriptionForm());
		if (isAddPrescription) {
			newMedicationFormGroup.controls.prescription_item.push(newPrescriptionCOdeFormGroup);
		}

		this.rowsData.push(newMedicationFormGroup);
		if (this.componentFrom === PatientOrderTpeEnum.PATIENT_ORDER) {
			this.rowsData.at(-1).controls.ipd_start_date.removeValidators(Validators.required);
			this.rowsData.at(-1).controls.ipd_start_date.setErrors(null);
			this.rowsData.at(-1).controls.ipd_start_time.removeValidators(Validators.required);
			this.rowsData.at(-1).controls.ipd_start_time.setErrors(null);
			this.rowsData.at(-1).updateValueAndValidity();
		}
		this.rowsData.at(-1).controls.ipd_order_type.setValue(this.orderTypeList.at(0));
		this.rowsData.at(-1).controls.ipd_is_on_behalf.setValue(this.rowsData.at(-2)?.value.ipd_is_on_behalf ?? null);
		this.rowsData.at(-1).controls.ipd_doctor_uuid.setValue(this.rowsData.at(-2)?.value.ipd_doctor_uuid ?? null);
	}

	public addMoreMedication(index: number) {
		const newPrescriptionCodeFormGroup = this.fb.group(new MedicationPrescriptionForm());

		this.rowsData.at(index).controls.prescription_item.push(newPrescriptionCodeFormGroup);
	}

	public deletePrescription(index: number, templateIndex: number) {
		if (this.mode === "add") {
			this.rowsData.at(index).controls.prescription_item.removeAt(templateIndex);
		} else {
			const templateId = this.rowsData.at(index).controls.prescription_item.at(templateIndex).controls.item_id.value;
			if (!templateId) {
				this.rowsData.at(index).controls.prescription_item.removeAt(templateIndex);
			} else {
				this.patientOrderWrapperService.deletePrescriptionTemplate(templateId).subscribe((res: any) => {
					this.translocoService.translate("item_deleted_successfully", {}, "opd");
					this.rowsData.at(index).controls.prescription_item.removeAt(templateIndex);
				});
			}
		}
	}

	public deleteRow(index: number, orderItemId: number | null = null) {
		if (orderItemId) {
			const rowIndex = this.rowsData.controls.findIndex(row => row.controls.order_item_id.value === orderItemId);

			if (rowIndex > -1) {
				this.rowsData.removeAt(index);
			}
		} else {
			if (this.isMasterPackage) {
				const rowsData = this.rowsData.at(index).controls;
				this.patientOrderWrapperService
					.deleteMasterMedicalPacakge(rowsData?.id?.value as number, "Medication")
					.pipe(this.pickUntil())
					.subscribe(response => {
						this.translocoService.translate("item_deleted_successfully", {}, "opd");
					});
			}
			this.rowsData.removeAt(index);
		}
		this.showingSameFamilyDrug.splice(index, 1);
		this.showingHadForm.splice(index, 1);
		this.showDrugConsentForm.splice(index, 1);
		this.showNonFormularyForm.splice(index, 1);
		this.showDueForm.splice(index, 1);
		this.blockingOrdersList.splice(index, 1);
		this.fetchingCheckAlerts.splice(index, 1);
		this.allMedicationAlertsList.splice(index, 1);
		this.emitBlockingOrder();
		this.rowDeleted.emit("deleted");
	}

	public deleteCatalog(catalogId: number | string) {
		this.rowsData.clear();
		this.deleteCatalogClicked.emit(catalogId);
	}

	public valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("medication_name", {}, "opd"),
				valueFieldPath: ["drug_item_id"],
				fieldId: "drug_item_id",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("prescription_template", {}, "opd"),
				valueFieldPath: null,
				fieldId: "prescription_item",
				width: "35rem",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("dur_days", {}, "opd"),
				valueFieldPath: ["duration"],
				fieldId: "duration",
				width: "8rem",
				class: "align-baseline",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "opd"),
				valueFieldPath: ["medication_quantity"],
				fieldId: "medication_quantity",
				width: "8rem",
				class: "align-baseline"
			},
			{
				columnLabel: this.translocoService.selectTranslate("outlet", {}, "opd"),
				valueFieldPath: ["outlet"],
				fieldId: "outlet",
				width: "8rem",
				hide: this.isMasterPackage
			},
      {
        columnLabel: this.translocoService.selectTranslate("batch_no", {}, "opd"),
        valueFieldPath: ["batch"],
        fieldId: "batch",
        width: "11rem",
        hide: this.isMasterPackage
      },
			{
				columnLabel: this.translocoService.selectTranslate("unit_price", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
				width: "10rem",
				hide: !this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "10rem"
			}
		];

		if (this.isFavoriteOrder) {
			this.columns = this.columns.filter(column => column.fieldId !== "price");
		}

		if (this.mode == "edit" && !this.medicalPackage) {
			this.columns.splice(this.columns.length - 1, 0, {
				columnLabel: this.translocoService.selectTranslate("ordered_by", {}, "opd"),
				valueFieldPath: ["created_by"],
				fieldId: "ordered_by",
				width: "8rem"
			});
		}

		if (this.componentFrom === PatientOrderTpeEnum.ORDER_SHEET) {
			this.columns.splice(2, 0, {
				columnLabel: this.translocoService.selectTranslate("order_type", {}, "opd"),
				valueFieldPath: ["order_type"],
				fieldId: "order_type",
				width: "8rem"
			});
			this.columns.splice(5, 0, {
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "opd"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "5rem",
				minWidth: "5rem"
			});
			this.columns.splice(6, 0, {
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "8rem"
			});
		}

		if (this.customColumns) {
			this.columns = this.customColumns;
		}
	}

	public openOrderConfirmationDialog(itemIndex: number, alertList: IPatientOrderCheckHistory[]) {
		const dialogForm = this.matDialog.open(ReasonRequiredAlertMultipleComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				title: "medication_order_alert",
				alertList: alertList
			}
		});

		dialogForm.afterOpened().subscribe(() => {
			dialogForm.componentInstance.mapFormArray();
		});

		dialogForm
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {
				if (res) {
					res.forEach((row: IPatientOrderCheckHistory) => {
						const reasonFormGroup = this.fb.group<AlertReasonForm>(new AlertReasonForm());

						reasonFormGroup.patchValue({
							alert_type: row.alert_type,
							order_reason: row.order_reason
						});

						const reasonIndex = this.rowsData
							.at(itemIndex)
							.controls.order_reason.controls.findIndex(
								reason => reason.controls.alert_type.value === (row?.alert_type ?? "")
							);

						if (reasonIndex > -1) {
							this.rowsData
								.at(itemIndex)
								.controls.order_reason.at(reasonIndex)
								.controls.order_reason.setValue(row.order_reason ?? "");
						} else {
							this.rowsData.at(itemIndex).controls.order_reason.push(reasonFormGroup);
						}
					});
				}
			});
	}

	public itemNameApi = (filters: ICommonFiltersV2 | any) => {
		const updatedFilters = {
			...this.itemNameFilter
		};

		updatedFilters.page_no = filters.page_no;
		updatedFilters.selected_id = filters.selected_id;
		updatedFilters.search_text = filters.search_text;

		return this.patientOrderWrapperService.getAutoCompleteMedication(updatedFilters);
	};

	public prescriptionCodeApi = (filters: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getAutoCompletePrescriptionCode(filters);
	};

	public usageTypeChanged(type: number) {
		this.usageType = type;

		this.rowsData.controls.forEach(row => {
			row?.controls?.medication_item_type?.setValue(type);
		});
	}

	public formatKeywordData(row: any) {
		if (!row?.prescription_template) {
			const chipArr = [
				row.route_obj.action_name,
				`${row.dispensing_qty} ${row.dispensing_unit_obj.unit_english ?? ""}`,
				row.frequency_obj.frequency_name,
				`${row.intake_list_obj.intake_name}: ${row.intake_list_obj.intake_option_value
					.map((row: any) => row.intake_option_name)
					.join(",")}`
			];
			return formatChipset(chipArr ?? []);
		} else {
			return formatChipset([]);
		}
	}

	public medicationDurationChange(index: number, templateIndex: number) {
		const rowsData = this.rowsData.at(index).controls;

		if (!rowsData.drug_item_id.value) return;

		const currentRowData = rowsData.prescription_item.at(templateIndex);

		currentRowData.controls.medication_item_quantity.setValue(
			(currentRowData.controls.medication_item_duration.value ?? 0) *
				(currentRowData.controls.prescription_quantity.value ?? 1) *
				(currentRowData.controls.frequency_quantity.value ?? 1)
		);

		this.quantityConfirmation(index, templateIndex);

		this.calculateTotalPrice(index);

		this.updateClicked.emit();
		if (this.mode === "add") {
			this.checkMaxAlert(index, templateIndex);
		}
	}

	public calculateTotalPrice(index: number) {
		const rowsData = this.rowsData.at(index).controls;
		if (!rowsData.drug_item_id.value) return;
		if (!this.isMasterPackage) {
			const totalQty = sumBy(rowsData.prescription_item.getRawValue(), item => item.medication_item_quantity ?? 0);
			rowsData.total_quantity.setValue(totalQty);
		} else {
			if (this.isMasterPackage && this.mode === "edit" || (this.isMasterPackage && rowsData?.medication_item_quantity)) {
				const rowsData = this.rowsData.at(index).controls;
				const totalQty = rowsData?.medication_item_quantity?.value;
				rowsData.total_quantity.setValue(totalQty);
			} else {
				const totalQty = rowsData.prescription_item.getRawValue()[0]?.medication_item_quantity ?? 0;
				rowsData.total_quantity.setValue(totalQty);
			}
		}
		// rowsData.price.setValue(Number(rowsData.medication_item_price.value) * totalQty);
    if(!this.isMasterPackage){
      this.getBatch(this.rowsData.at(index).get('outlet_Uuid')!.value!, index);
    } 
		this.updateClicked.emit(this.rowsData.at(index));
	}

	public quantityConfirmation(index: number, templateIndex: number = 0) {
		if (this.isMasterPackage) {
			this.calculateTotalPrice(index);
		}
		const rowsData = this.rowsData.at(index).controls;
		if (this.maxQuantityDialog) return;
		if (
			sumBy(rowsData.prescription_item.getRawValue(), item => item.medication_item_quantity ?? 0) >
			this.maximumOrderQuantity
		) {
			this.maxQuantityDialog = true;
			const quantityDialog = this.matDialog.open(QuantityConfirmDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					maximumQuantity: this.maximumOrderQuantity
				}
			});

			quantityDialog
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe(res => {
					this.maxQuantityDialog = false;
					if (typeof res == "number") {
						const previousQuantity =
							sumBy(rowsData.prescription_item.getRawValue(), item => item.medication_item_quantity ?? 0) -
							rowsData.prescription_item.at(templateIndex).controls.medication_item_quantity.value!;
						if (previousQuantity < this.maximumOrderQuantity) {
							rowsData.prescription_item
								.at(templateIndex)
								.controls.medication_item_quantity.setValue(this.maximumOrderQuantity - previousQuantity);
							this.calculateTotalPrice(index);
						} else {
							rowsData.prescription_item.removeAt(templateIndex);
						}
					} else if (res) {
						this.calculateTotalPrice(index);
					} else {
						if (templateIndex == 0) {
							this.rowsData.removeAt(index);
						} else {
							rowsData.prescription_item.removeAt(templateIndex);
						}
					}
				});
		} else {
			this.calculateTotalPrice(index);
		}

		if (this.mode === "add") {
			this.checkMaxAlert(index, templateIndex);
		}
		this.updateClicked.emit();
	}

	private checkMaxAlert(itemIndex: number, templateIndex: number) {
		if (this.isMasterPackage) return;
		if (!this.shouldCheckHistory) return;
		const currentTempRowData = this.rowsData.at(itemIndex).getRawValue();
		const payload = MedicationCheckMaxAlertPayload.mapFromFormModel(
			currentTempRowData as PatientOrderMedicationFormModel
		);

		this.fetchingCheckAlerts[itemIndex] = true;

		const regexPattern = /^maxAlert-/;

		let maxAlerts: IFlag[] = this.allMedicationAlertsList[itemIndex].filter(item =>
			regexPattern.test(item.id as string)
		);

		maxAlerts.forEach(row => this.closeIndividualAlerts(row));

		this.patientOrderWrapperService
			.checkMedicationMaxALert(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.fetchingCheckAlerts[itemIndex] = false))
			)
			.subscribe({
				next: res => {
					res.alert_list.forEach((item, index) => {
						if (item.notify) {
							const alertContent: IFlag = {
								id: `maxAlert-${itemIndex}-${item}`,
								status: item.notify_type === 1 ? this.statusFlag.yellow : this.statusFlag.error,
								isClosable: true
							};
							if (item.alert_type === "Maximum Dispensing Quantity") {
								const dynamicKeys: IDispensingQuantityALert = item.notify_values as IDispensingQuantityALert;
								alertContent.id = `maxAlert-${dynamicKeys.dispensing_quantity_actual}_dis`;
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_max_dispensing_quantity_alert",
									{
										dispensing_quantity_actual: dynamicKeys.dispensing_quantity_actual,
										dispensing_quantity_max: dynamicKeys.dispensing_quantity_max
									},
									"opd"
								);
							} else {
								const dynamicKeys: IDispensingDurationALert = item.notify_values as IDispensingDurationALert;
								alertContent.id = `maxAlert-${dynamicKeys.dispensing_duration_actual}_dur`;
								alertContent.title$ = this.translocoService.selectTranslate(
									"medication_max_dispensing_duration_alert",
									{
										dispensing_duration_actual: dynamicKeys.dispensing_duration_actual,
										dispensing_duration_max: dynamicKeys.dispensing_duration_max
									},
									"opd"
								);
							}
							const isExistsAlert = this.allMedicationAlertsList[itemIndex].find(item => item.id === alertContent.id);
							if (!isExistsAlert) {
								this.setFlagArray(itemIndex, alertContent);
								this.dispensingAlertListIds.push(alertContent.id);
							}
						}
					});
				}
			});
	}

	public closeAlerts() {
		this.showAlerts = false;
	}

	public closeIndividualAlerts(data: IFlag) {
		let flagArrIndex = -1;
		let rowIndex = -1;
		this.allMedicationAlertsList.forEach((flagArray, index) => {
			if (rowIndex === -1 && flagArray.length) {
				rowIndex = flagArray.findIndex(row => row.id === data.id);

				if (rowIndex > -1) flagArrIndex = index;
			}
		});

		if (rowIndex > -1) this.allMedicationAlertsList[flagArrIndex].splice(rowIndex, 1);

		if (this.medicationAlertsList.length == 0) this.showAlerts = false;
	}

	public openForms(index: number, rowData: any = {}) {
		if (this.showDrugConsentForm[index]) {
			this.openDrugControlType(index, rowData);
		}
		if (this.showingHadForm[index]) {
			this.openHadForm(rowData, index);
		}

		if (this.showDueForm[index]) {
			this.openDueDocument(index);
		}
		if (this.showNonFormularyForm[index]) {
			// this.openNonFormulatoryFormPDF(index, rowData);
			this.openNonFormularyForm(index, rowData);
		}
	}

	public openPlacedForms(index: number, rowData: any = {}) {
		const dueConsent =
			this.rowsData.at(index).controls.due_medication_request.controls.due_consent.getRawValue() ?? "A";

		const psychotropicConsent = this.rowsData.at(index).controls.psychotropic_consent.getRawValue() ?? "A";

		const narcoticConsent = this.rowsData.at(index).controls.narcotic_consent.getRawValue() ?? "A";

		if (dueConsent != "A") {
			this.openDueDocument(index);
		}

		const allowedConsents = ["Y", "N", true, false];

		if (allowedConsents.includes(psychotropicConsent) || allowedConsents.includes(narcoticConsent)) {
			this.openDrugControlType(index);
		}

		if (this.rowsData.at(index).controls.drug_consent.value === "Y") this.openHadForm(rowData, index);

		if (this.rowsData.at(index).controls.formulary_system_name.value == this.nonFormularyName) {
			// this.openNonFormulatoryFormPDF(index, rowData);
			this.openNonFormularyForm(index, rowData);
		}
	}

	public openDrugControlType(index: number, rowData: any = {}) {
		const validValues = ["Y", "N", true];

		const psychotropic_consent = this.rowsData.at(index).controls.psychotropic_consent.value ?? "A";
		const narcotic_consent = this.rowsData.at(index).controls.narcotic_consent.value ?? "A";

		const drugControlDialog = this.matDialog.open(DrugDueDailogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				title: "medication",
				mode: this.mode,
				isBothDrugControlType:
					validValues.includes(psychotropic_consent ?? "A") && validValues.includes(narcotic_consent ?? "A"),
				medicationFormData: this.currentPatientVisit,
				medicationRowData: [this.rowsData.at(index).getRawValue()],
				psychotropicAlert: psychotropic_consent !== "A",
				narcoticAlert: narcotic_consent !== "A",
				drugConsentTitle: {
					psychotropic: "psychotropic_substance_schedule",
					narcotic: "narcotic_drug_schedule"
				}
			}
		});

		drugControlDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => drugControlDialog.componentInstance.setConsentFormValue());

		drugControlDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {
				if (!res) return;

				if (res.psychotropicAlert) {
					this.medicationForm.controls.items.at(index).controls.psychotropic_consent.setValue(res.psychConsent);
					if (this.mode == "edit") this.valueUpdated(index);
				}

				if (res.narcoticAlert) {
					this.medicationForm.controls.items.at(index).controls.narcotic_consent.setValue(res.narcConsent);
					if (this.mode == "edit") this.valueUpdated(index);
				}
			});
	}

	public openDueDocument(index: number) {
		const dueDialog = this.matDialog.open(DueFormDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				visitData: this.currentPatientVisit,
				medicationRowData: [this.rowsData.at(index).getRawValue()],
				dueFormGroup: this.rowsData.at(index).controls.due_medication_request.getRawValue(),
				createdDateTime: this.mode == "edit" ? this.rowsData.at(index).controls.created_date.value : null,
				mode: this.mode
			}
		});

		dueDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => dueDialog.componentInstance.initializeForm());

		dueDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {
				if (res) {
					this.rowsData.at(index).controls.due_medication_request.patchValue(res);
					if (this.mode == "edit") this.valueUpdated(index);
				}
			});
	}

	private openHadForm(data: any, index: number) {
		this.matDialog.open(HadFormComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				drugItemName: data.medication_item_name,
				rowData: [{ ...this.medicationForm.controls.items.at(index).getRawValue() }],
				patientInfo: this.currentPatientVisit
			}
		});
	}

	emitBlockingOrder() {
		if (this.blockingOrdersList.includes(true)) {
			this.blockOrder.emit(true);
		} else {
			this.blockOrder.emit(false);
		}
	}

	public checkConsent(index: number): boolean {
		const rowValues = this.rowsData.at(index).getRawValue();

		const validValues = ["Y", "A", true];

		// Check if all values are valid (Y or A)
		const allValid = [
			rowValues.drug_consent,
			rowValues.psychotropic_consent,
			rowValues.narcotic_consent,
			rowValues.due_medication_request.due_consent
		].every(value => validValues.includes(value ?? "A"));

		return allValid;
	}

	public getFormVisibility(index: number): boolean {
		const rowValues = this.rowsData.at(index).getRawValue();

		const validValues = ["Y", "N", true, false];

		// Check if all values are valid (Y or A)
		const allValid =
			[
				rowValues.drug_consent,
				rowValues.psychotropic_consent,
				rowValues.narcotic_consent,
				rowValues?.due_medication_request?.due_consent
			].some(value => validValues.includes(value ?? "A")) || rowValues.formulary_system_name == this.nonFormularyName;

		return allValid;
	}

	public hasBlockedOrders(alerts: IFlag[]): boolean {
		return alerts.some(row => row.status === this.statusFlag.error);
	}

  private openNonFormularyForm(index: any, rowData: any) {
    const nonFormularyDialog = this.matDialog.open(NonFormularyDrugFormComponent, {
      autoFocus: false,
      width: MODAL_WIDTH,
      data: {
        rowData: rowData,
        currentPatientVisit: this.currentPatientVisit,
        patient_id: this.currentPatientVisit.patientId,
        patient_name: this.currentPatientVisit.patientFullName,
        prescription_number: "S3-178",
        medical_license_no: this.currentPatientVisit?.doctor?.licenseNo ?? "-",
      }
    });

    nonFormularyDialog
      .afterClosed()
      .pipe(this.pickFirstOrUntil())
      .subscribe(res => {
        if (res) {
        	this.rowsData.at(index).controls.non_formulary_item_id.patchValue(res)
          rowData.non_formulary_item_id = res;
          if (this.mode === "edit") {
            this.valueUpdated(index);
          }
        }
      });
  }


	openNonFormulatoryFormPDF(index: any, rowdata: any) {
		const formRowValue = this.rowsData.at(index).getRawValue();
		const drugDialog = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.getNonFormularityPrint,
				showPrintLang: true,
				filters: {
					patient_id: this.currentPatientVisit.patientId,
					patient_name: this.currentPatientVisit.patientFullName,
					prescription_number: "S3-178",
					medical_license_no: this.currentPatientVisit?.doctor?.licenseNo ?? "-",
					total_price: formRowValue.price,
					total_price_name: "Nine Hundred Only",
					order_no: rowdata.order_id,
					item_id: rowdata.medication_item_id
				}
			}
		});
		drugDialog
			.afterOpened()
			.pipe()
			.subscribe(res => drugDialog.componentInstance.previewSelectedPDF());

		drugDialog
			.afterClosed()
			.pipe()
			.subscribe(res => {});
	}

	public getNonFormularityPrint = (filters: {
		patient_id: number;
		patient_name: string;
		prescription_number: string;
		medical_license_no: string;
		total_price: number;
		total_price_name: string;
		order_no: number;
		item_id: string | [string];
	}) => {
		return this.patientOrderWrapperService.getNonFormularityPrint(filters);
	};

	public isEditMode(row: FormGroup<PatientOrderMedicationForm>) {
		if (this.isMasterPackage) {
			if (this.mode === "edit") {
				return true;
			}
		}
		return (
			!this.isViewOnly &&
			(this.mode === "add" ||
				row?.controls?.order_item_status?.value === this.patientOrderStatus?.PENDING ||
				!row?.controls?.order_item_status?.value) &&
			(row?.controls?.billing_status?.value === BillingStatusEnum.PENDING || !row?.controls?.billing_status?.value)
		);
	}

	public getPrescriptionText(row: FormGroup<PatientOrderMedicationForm>) {
		if (this.isMasterPackage) {
			return true;
		}
		return row.controls.prescription_item
			.getRawValue()
			.map(item => {
				const intakes = [
					item.route_action_name,
					`${item.prescription_quantity} ${item.prescription_unit_name}`,
					`${item.frequency_name}`,
					`${item.intake_id_name} ${item.intake_options_name?.join(",")}`
				];

				return intakes.join(" / ");
			})
			.join("\n");
	}

	public changeOrderType(selectedId: any, index: number) {
		let orderType = this.orderTypeList.find(row => row.id === selectedId);
		this.rowsData.at(index).patchValue({ ipd_order_type: orderType });
		this.valueUpdated(index);
	}

	getOrderTypeValue(data: any) {
		return this.orderTypeList.find(row => row.id === data?.value?.id)?.value as string;
	}

	// public getActiveOrderType(typeId: number): IChipSet {
	// 	return this.orderTypeList.find(row => row.id === typeId) ?? this.orderTypeList[0];
	// }
	setmedDisableRow() {
		this.medRowDisabler = {
			disabled: (rowData: any) => {
				return rowData?.controls?.order_item_status?.value === this.patientOrderStatus?.CANCELLED;
			}
		};
	}

	onRowSelectionChanged(data: any[]): void {
		for (const itemForm of this.medicationForm.controls.items.controls) {
			itemForm.controls.order_qty.clearValidators();
			itemForm.controls.order_qty.updateValueAndValidity();
			for (const prescriptionItemForm of itemForm.controls.prescription_item.controls) {
				prescriptionItemForm.controls.selected_prescription.clearValidators();
				prescriptionItemForm.controls.selected_prescription.updateValueAndValidity();
			}
		}
		for (const itemForm of data) {
			itemForm.controls.order_qty.addValidators(Validators.required);
			itemForm.controls.order_qty.updateValueAndValidity();
			for (const prescriptionItemForm of itemForm.controls.prescription_item.controls) {
				prescriptionItemForm.controls.selected_prescription.addValidators(Validators.required);
				prescriptionItemForm.controls.selected_prescription.updateValueAndValidity();
			}
		}
		this.selectedItems = data;
		this.rowSelectionChanged.emit(this.selectedItems);
	}

	printMedication() {
		this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.getMedicationPrint,
				showPrintLang: true,
				filters: {
					visit_id: this.currentPatientVisit.visitIdUlid
				}
			}
		});
	}

	public getMedicationPrint = (filters: { visit_id: string; th_lang: boolean }) => {
		return this.patientOrderWrapperService.getMedicationPrint(filters);
	};

	selectAll(): void {
		for (const form of this.medicationForm.controls.items.controls) {
			this._genericFormTableComponent.rowSelection.select(form);
		}
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}

	deselectAll(): void {
		this._genericFormTableComponent.rowSelection.clear();
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}
}
