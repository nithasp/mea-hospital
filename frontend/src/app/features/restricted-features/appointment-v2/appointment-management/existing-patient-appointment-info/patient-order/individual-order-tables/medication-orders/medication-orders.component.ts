import { finalize, forkJoin } from "rxjs";
import { compact, flatten, sumBy } from "lodash";

import {
	AfterViewInit,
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
import { formatChipset, removeDuplicate } from "@shared/functions/utility.functions";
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
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IFlag } from "@ui/shared-resources/interfaces/IFlag";

import { ReasonRequiredAlertMultipleComponent } from "../../reason-required-alert-multiple/reason-required-alert-multiple.component";

import { DrugDueDailogComponent } from "./drug-due-dailog/drug-due-dailog.component";
import { DueFormDialogComponent } from "./due-form-dialog/due-form-dialog.component";
import { HadFormComponent } from "./had-form/had-form.component";
import { getCurrentDateTime } from "@shared/functions";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-medication-orders",
	templateUrl: "./medication-orders.component.html",
	styleUrls: ["./medication-orders.component.scss"]
})
export class MedicationOrdersComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() medicationForm: FormGroup<PatientOrderMedicationOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: any = {};
	@Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	@Input() shouldCheckHistory: boolean = true;
	@Input() formalitySystemId: any;
	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderMedicationForm>>();
	@Output() blockOrder = new EventEmitter<boolean>();
	@Output() orderNotificationListAdding = new EventEmitter<Array<string>>();

	@ViewChild("fillDueDocumentTemplate") fillDueDocumentTemplate!: TemplateRef<any>;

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
	public showNonForulatoryForm: boolean[] = [];
	public blockingOrdersList: boolean[] = [];
	public fetchingCheckAlerts: boolean[] = [];
  protected nonFormulatoryName: string = "Nonformulary Drug";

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

	public supplyTypeOption: AutoCompleteOption<any>[] = [];
	public isBothDrugControlType: boolean = true;
	public isNarcoticAlert: boolean = false;
	public isPsychotropicAlert: boolean = false;
	public orderNotificationList: string[] = [];

	constructor(
		private opdWrapperService: OpdWrapperService,
    private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private authenticationService: AuthenticationService,
    private opdRequestStateService: OPDRequestStateService,
	) {
		super();
	}

	ngOnInit(): void {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if(res) {
        this.currentPatientVisit = res;
      }
    })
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
		}, TABLE_LOAD_DELAY);
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["previousOrders"]) {
			if (!this.currentPatientVisit?.patientIdUlid) {
				this.authenticationService.currentUser$.pipe(this.pickFirstOrUntil()).subscribe(res => {
					this.currentUserData = res;
				});
			}
			if (this.mode === "add" && this.rowsData.length === 0){
        this.previousOrders?.data ?  this.addRow(false) : this.addRow(true)
        
      }
			this.patchPreviousOrders(this.previousOrders, this.rowsData.length - 1);
		}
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
		} else  if (!selectedValue?.data?.id) {
        return;
    }
      let drugItemId;
      if (selectedValue && selectedValue.data) {
        drugItemId = selectedValue.data.drug_item_id;
      }
      const selectedId = selectedValue?.data?.id;
      if (drugItemId) {
        this.rowsData.at(index).patchValue({...selectedValue.data});
        this.patchReorderMedication(selectedValue.data, index);
        this.rowsData.at(index).controls.order_item_status.reset();
      } else {
        if (!selectedId) return;
        this.rowsData.at(index).patchValue({
          drug_item_id: selectedId
        });
        this.selectionChanged(selectedValue, index);
      }
}

  private patchReorderMedication(selectedData:any, index:number){
     selectedData.prescription_item.map((opdTemplate:any, index:number) => {
      const newPrescriptionCOdeFormGroup = this.fb.group(new MedicationPrescriptionForm());

      newPrescriptionCOdeFormGroup.patchValue({
        prescription_code_id: opdTemplate.item_id,
        route_action_id: opdTemplate.route_action_id,
        route_action_name: opdTemplate.route_action_name,
        prescription_quantity: opdTemplate.prescription_quantity,
        medication_item_quantity: opdTemplate.medication_item_quantity,
        medication_item_duration:opdTemplate.medication_item_duration,
        prescription_unit: opdTemplate.prescription_unit,
        prescription_unit_name: opdTemplate.prescription_unit_name,
        frequency_id: opdTemplate.frequency_id,
        frequency_name: opdTemplate.frequency_name,
        frequency_quantity: opdTemplate.quantity,
        intake_id: opdTemplate.intake_id,
        intake_id_name: opdTemplate.intake_id_name,
        intake_options: opdTemplate.intake_options,
        intake_options_name: opdTemplate.intake_options_name
      })
      opdTemplate.conditions.map((condition:any, index:number) =>{
        const newForm = this.fb.group<PrescriptionConditionForm>(new PrescriptionConditionForm());
        newForm.patchValue(condition);

        newPrescriptionCOdeFormGroup.controls.conditions.push(newForm);
      })
      this.rowsData.at(index).controls.prescription_item.push(newPrescriptionCOdeFormGroup);
    })
  }

	public selectionChanged(
		selectedData: AutoCompleteOption<ICorpPharmacyItem> | AutoCompleteOption<ICorpPharmacyItem>[],
		index: number
	) {
		this.allMedicationAlertsList[index] = [];
    this.showingHadForm[index] = false;
		this.showDrugConsentForm[index] = false;
		this.showNonForulatoryForm[index] = false;
		this.showDueForm[index] = false;
		this.showingSameFamilyDrug[index] = false;
		if (selectedData && !Array.isArray(selectedData)) {
			this.rowsData.at(index).patchValue({
				medication_item_id: selectedData.data.item_id,
				medication_item_name: selectedData.data.item_name,
				medication_item_indication: selectedData.data.indication,
				medication_item_special_note: selectedData.data.special_note,
				medication_item_type: this.usageType,
				medication_item_price: selectedData.data?.pricing?.opd_price ?? 0,
				notify_ordering_person: selectedData.data.notify_ordering_person,
				pharmacokinetics: selectedData.data.pharmacokinetics,
				had_dosage_description: selectedData.data.had_dosage_description,
        price: 0
			});

			const opdTemplate = selectedData.data.prescription_templates.opd_prescription;
			this.rowsData.at(index).controls.prescription_item.controls.forEach(row => {
        
        if(!opdTemplate.prescription_code_id) {
          row.patchValue({
            selected_prescription: opdTemplate.prescription_template,
            prescription_template: opdTemplate.prescription_template,
            medication_item_quantity: 0,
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
            prescription_template: null,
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
			this.rowsData.at(index).reset();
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
		this.fetchingCheckAlerts[itemIndex] = true;
		const filters = {
			visit_uuid: this.currentPatientVisit?.visitIdUlid,
			staff_uuid: this.currentUserData?.idUlid,
			patient_uuid: this.currentPatientVisit?.patientIdUlid
		};
		this.showingHadForm[itemIndex] = false;
		this.showDrugConsentForm[itemIndex] = false;
		this.showNonForulatoryForm[itemIndex] = false;
		this.showDueForm[itemIndex] = false;
		this.showingSameFamilyDrug[itemIndex] = false;

		const allDrugIds = this.rowsData.getRawValue().map(row => Number(row.drug_item_id));

    if(selectedData.data?.formulary_system_obj?.name == this.nonFormulatoryName) {
      this.showNonForulatoryForm[itemIndex] = true;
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
                dynamicKeys.generic_name = dynamicKeys?.generic_name ?? selectedData.data?.generic_name[0]?.generic_name;
                dynamicKeys.drug_item = dynamicKeys?.drug_item ?? selectedData.data?.item_name;
                dynamicKeys.order_date = dynamicKeys?.order_date ?? getCurrentDateTime("DD-MM-YYYY");
								alertContent.title$ = this.translocoService.selectTranslate(
									"drug_allergy_alert",
									dynamicKeys,
									"opd"
								);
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
							reasonRequiredItems.push({ ...item, title: titleString, notify_message: message, icon });
					});

          if(this.formValues.find((row, index) => row.drug_item_id === selectedData.id && index != itemIndex)) {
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
              order_date: getCurrentDateTime("DD-MM-YYYY"),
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

					if (reasonRequiredItems.length) this.openOrderConfirmationDialog(itemIndex, reasonRequiredItems);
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

      if(opdTemplate?.prescription_template) {
        this.rowsData
          .at(index)
          .controls.prescription_item.at(templateIndex)
          .patchValue({ 
            prescription_template: opdTemplate.prescription_template,
            selected_prescription: opdTemplate.prescription_template,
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
            intake_options_name: opdTemplate?.intake_list_obj?.intake_option_value?.map((row: any) => row.intake_option_name) ?? [],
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
    return prescriptionForm.controls.prescription_template.value ? [{ id: prescriptionForm.controls.prescription_template.value, value: prescriptionForm.controls.prescription_template.value, data: {prescription_template: prescriptionForm.controls.prescription_template.value} }] : []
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
    })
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
    if(isAddPrescription){
      newMedicationFormGroup.controls.prescription_item.push(newPrescriptionCOdeFormGroup);
    }

		this.rowsData.push(newMedicationFormGroup);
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
				this.patientOrderWrapperService.deletePrescriptionTemplate(templateId).pipe(this.pickFirstOrUntil()).subscribe((res: any) => {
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
			this.rowsData.removeAt(index);
		}
		this.showingSameFamilyDrug.splice(index, 1);
		this.showingHadForm.splice(index, 1);
		this.showDrugConsentForm.splice(index, 1);
		this.showNonForulatoryForm.splice(index, 1);
		this.showDueForm.splice(index, 1);
		this.blockingOrdersList.splice(index, 1);
		this.fetchingCheckAlerts.splice(index, 1);
		this.allMedicationAlertsList.splice(index, 1);
		this.emitBlockingOrder();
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

  public ordered_by = {
    columnLabel: this.translocoService.selectTranslate("ordered_by", {}, "opd"),
    valueFieldPath: ["created_by"],
    fieldId: "ordered_by",
    width: "8rem"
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
				width: "35rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dur_days", {}, "opd"),
				valueFieldPath: ["duration"],
				fieldId: "duration",
				width: "8rem",
				class: "align-baseline"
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
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "10rem"
			}
		];

    if(this.mode == "edit"){
      this.columns.splice(this.columns.length - 1, 0, this.ordered_by);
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

		dialogForm.afterOpened().pipe(this.pickFirstOrUntil()).subscribe(() => {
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
			row.controls.medication_item_type.setValue(type);
		});
	}

	public formatKeywordData(row: any) {
    if(!row?.prescription_template) {
      const chipArr = [
        row.route_obj.action_name,
        `${row.dispensing_qty} ${row.dispensing_unit_obj.unit_english ?? ""}`,
        row.frequency_obj.frequency_name,
        row?.intake_list_obj?.intake_name ?
        `${row?.intake_list_obj?.intake_name}: ${row?.intake_list_obj?.intake_option_value
          ?.map((row: any) => row.intake_option_name)
          ?.join(",") ?? ''} `
        : ""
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

    this.calculateTotalPrice(index);

		this.updateClicked.emit();
		if (this.mode === "add") {
			this.checkMaxAlert(index, templateIndex);
		}
	}

  public calculateTotalPrice(index: number) {
    const rowsData = this.rowsData.at(index).controls;

		if (!rowsData.drug_item_id.value) return;

    const totalQty = sumBy(rowsData.prescription_item.getRawValue(), item => item.medication_item_quantity ?? 0);

    rowsData.price.setValue(
      Number(rowsData.medication_item_price.value) * totalQty
    );

    this.updateClicked.emit();
  }

	private checkMaxAlert(itemIndex: number, templateIndex: number) {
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
		if (this.rowsData.at(index).controls.formulary_system_name.value == this.nonFormulatoryName) {
			this.openNonFormulatoryFormPDF(index, rowData);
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

		if (this.rowsData.at(index).controls.formulary_system_name.value == this.nonFormulatoryName) {
		  this.openNonFormulatoryFormPDF(index, rowData);
    }
	}

	public openDrugControlType(index: number, rowData: any = {}) {
		const validValues = ["Y", "N", true];

		const psychotropic_consent = this.rowsData.at(index).controls.psychotropic_consent.value;
		const narcotic_consent = this.rowsData.at(index).controls.narcotic_consent.value;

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
				psychotropicAlert: (this.rowsData.at(index).controls.psychotropic_consent.value as string) !== "A",
				narcoticAlert: (this.rowsData.at(index).controls.narcotic_consent.value as string) !== "A",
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
		const allValid = [
			rowValues.drug_consent,
			rowValues.psychotropic_consent,
			rowValues.narcotic_consent,
			rowValues.due_medication_request.due_consent
		].some(value => validValues.includes(value ?? "A")) || (rowValues.formulary_system_name == this.nonFormulatoryName);

		return allValid;
	}

	public hasBlockedOrders(alerts: IFlag[]): boolean {
		return alerts.some(row => row.status === this.statusFlag.error);
	}
	openNonFormulatoryFormPDF(index: any, rowdata: any) {
    const formRowValue = this.rowsData.at(index).getRawValue();
		const drugDialog = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.getNonFormularityPrint,
				filters: {
					patient_id: this.currentPatientVisit.patientId,
					patient_name: this.currentPatientVisit.patientFullName,
					prescription_number: "S3-178",
					medical_license_no: this.currentPatientVisit.doctor.licenseNo,
					total_price: formRowValue.price,
					total_price_name: "Nine Hundred Only",
					order_no: rowdata.order_id,
					item_id: rowdata.medication_item_id
				}
			}
		});
		drugDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => drugDialog.componentInstance.previewSelectedPDF());

		drugDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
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
}
